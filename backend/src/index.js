const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const PDFDocument = require('pdfkit');
require('dotenv').config();
const dbProvider = require('./dbProvider');
// Use the provider abstraction layer that handles both JSON and PostgreSQL
const db = dbProvider.applicationProvider;
const studentsDb = dbProvider.studentProvider;
const academicDb = dbProvider.gradeProvider;
const feesDb = dbProvider.feeProvider;
const classesDb = dbProvider.classProvider;
const attendanceDb = dbProvider.attendanceProvider;
const invoicesDb = dbProvider.invoiceProvider;
const paymentsDb = dbProvider.paymentProvider;
const usersDb = dbProvider.userProvider;
const emailService = require('./emailService');
const messagesDb = require('./messagesDb');
const documentsDb = require('./documentsDb');
const schoolPostsDb = require('./schoolPostsDb');
const siteContentDb = require('./siteContentDb');

const app = express();
const PORT = process.env.PORT || 5000;

const JWT_SECRET = process.env.JWT_SECRET || 'fourier-school-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || `${JWT_SECRET}-refresh`;
const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || '7d';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '30d';
const AUTH_SESSION_FILE = path.join(__dirname, '../data/auth-sessions.json');
const ACCOUNT_REQUESTS_FILE = path.join(__dirname, '../data/teacher-account-requests.json');
const ACCOUNT_PASSWORD_SETUP_FILE = path.join(__dirname, '../data/teacher-password-setup.json');
const PASSWORD_RESET_TOKENS_FILE = path.join(__dirname, '../data/password-reset-tokens.json');
const PARENT_STUDENT_LINK_AUDIT_FILE = path.join(__dirname, '../data/parent-student-link-audit.json');
const EMAIL_SETTINGS_FILE = path.join(__dirname, '../data/email-settings.json');
const CONTACT_INQUIRIES_FILE = path.join(__dirname, '../data/contact-inquiries.json');
const ADMIN_AUDIT_LOG_FILE = path.join(__dirname, '../data/admin-audit-log.json');
const ASSIGNMENT_UPLOAD_DIR = path.join(__dirname, '../uploads/assignments');
const ASSIGNMENT_SUBMISSION_UPLOAD_DIR = path.join(__dirname, '../uploads/assignment-submissions');
const CONTENT_IMAGE_UPLOAD_DIR = path.join(__dirname, '../uploads/content');
const REQUESTABLE_ACCOUNT_ROLES = new Set(['TEACHER', 'PARENT', 'STUDENT']);
const ADMIN_ROLES = new Set(['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL']);
const PASSWORD_SETUP_ELIGIBLE_ROLES = new Set([...REQUESTABLE_ACCOUNT_ROLES, ...ADMIN_ROLES]);
const OFFICIAL_CLIENT_EMAIL = String(process.env.CLIENT_OFFICIAL_EMAIL || process.env.CLIENT_OFFICIAL_GMAIL || '').trim().toLowerCase();

let authSessions = [];

function readPersistedEmailSettings() {
  try {
    if (!fs.existsSync(EMAIL_SETTINGS_FILE)) {
      return null;
    }

    const raw = fs.readFileSync(EMAIL_SETTINGS_FILE, 'utf8');
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error('Failed to read email settings:', error.message);
    return null;
  }
}

function savePersistedEmailSettings(settings) {
  try {
    const directory = path.dirname(EMAIL_SETTINGS_FILE);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(EMAIL_SETTINGS_FILE, JSON.stringify(settings, null, 2));
    return true;
  } catch (error) {
    console.error('Failed to save email settings:', error.message);
    return false;
  }
}

function readJsonArrayFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Failed to read JSON array file (${filePath}):`, error.message);
    return [];
  }
}

function writeJsonArrayFile(filePath, records) {
  try {
    const directory = path.dirname(filePath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(records, null, 2));
    return true;
  } catch (error) {
    console.error(`Failed to write JSON array file (${filePath}):`, error.message);
    return false;
  }
}

function appendAdminAuditLog(action, req, details = {}) {
  try {
    const records = readJsonArrayFile(ADMIN_AUDIT_LOG_FILE);
    const actorRole = normalizeRole(req?.user?.role, 'SYSTEM');
    const actorEmail = req?.user?.email || null;
    const actorId = req?.user?.userId || null;

    const entry = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      action: String(action || 'UNKNOWN_ACTION').trim().toUpperCase(),
      actorRole,
      actorEmail,
      actorId,
      ipAddress: req?.ip || null,
      userAgent: req?.headers?.['user-agent'] || null,
      details: details && typeof details === 'object' ? details : {},
      createdAt: new Date().toISOString()
    };

    records.unshift(entry);
    writeJsonArrayFile(ADMIN_AUDIT_LOG_FILE, records.slice(0, 5000));
    return entry;
  } catch (error) {
    console.error('Failed to append admin audit log:', error.message);
    return null;
  }
}

function readAdminAuditLogs() {
  const records = readJsonArrayFile(ADMIN_AUDIT_LOG_FILE);
  return records
    .filter((entry) => entry && typeof entry === 'object')
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

function readTeacherAccountRequests() {
  try {
    if (!fs.existsSync(ACCOUNT_REQUESTS_FILE)) {
      return [];
    }

    const raw = fs.readFileSync(ACCOUNT_REQUESTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map((item) => ({
      ...item,
      role: REQUESTABLE_ACCOUNT_ROLES.has(normalizeRole(item.role, 'TEACHER'))
        ? normalizeRole(item.role, 'TEACHER')
        : 'TEACHER'
    }));
  } catch (error) {
    console.error('Failed to read account requests:', error.message);
    return [];
  }
}

function saveTeacherAccountRequests(requests) {
  try {
    const directory = path.dirname(ACCOUNT_REQUESTS_FILE);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(ACCOUNT_REQUESTS_FILE, JSON.stringify(requests, null, 2));
  } catch (error) {
    console.error('Failed to save account requests:', error.message);
  }
}

function readTeacherPasswordSetupState() {
  try {
    if (!fs.existsSync(ACCOUNT_PASSWORD_SETUP_FILE)) {
      return {};
    }

    const raw = fs.readFileSync(ACCOUNT_PASSWORD_SETUP_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.error('Failed to read account password setup state:', error.message);
    return {};
  }
}

function saveTeacherPasswordSetupState(state) {
  try {
    const directory = path.dirname(ACCOUNT_PASSWORD_SETUP_FILE);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(ACCOUNT_PASSWORD_SETUP_FILE, JSON.stringify(state, null, 2));
  } catch (error) {
    console.error('Failed to save account password setup state:', error.message);
  }
}

function markTeacherPasswordSetupRequired(userId, isRequired) {
  if (!userId) return;
  const state = readTeacherPasswordSetupState();

  if (isRequired) {
    state[userId] = {
      required: true,
      updatedAt: new Date().toISOString()
    };
  } else if (state[userId]) {
    delete state[userId];
  }

  saveTeacherPasswordSetupState(state);
}

function isTeacherPasswordSetupRequired(user) {
  if (!user || !PASSWORD_SETUP_ELIGIBLE_ROLES.has(normalizeRole(user.role, ''))) {
    return false;
  }

  const state = readTeacherPasswordSetupState();
  return Boolean(state[user.id]?.required);
}

function readPasswordResetTokens() {
  try {
    if (!fs.existsSync(PASSWORD_RESET_TOKENS_FILE)) {
      return {};
    }

    const raw = fs.readFileSync(PASSWORD_RESET_TOKENS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.error('Failed to read password reset tokens:', error.message);
    return {};
  }
}

function savePasswordResetTokens(state) {
  try {
    const directory = path.dirname(PASSWORD_RESET_TOKENS_FILE);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(PASSWORD_RESET_TOKENS_FILE, JSON.stringify(state, null, 2));
  } catch (error) {
    console.error('Failed to save password reset tokens:', error.message);
  }
}

function cleanupPasswordResetTokens(state = readPasswordResetTokens()) {
  const now = Date.now();
  const nextState = {};

  Object.entries(state).forEach(([tokenHash, entry]) => {
    if (!entry || typeof entry !== 'object') return;

    const expiresAt = Number(new Date(entry.expiresAt || 0));
    if (!Number.isFinite(expiresAt) || expiresAt <= now) {
      return;
    }

    if (entry.usedAt) {
      return;
    }

    nextState[tokenHash] = entry;
  });

  return nextState;
}

function createPasswordResetToken(user) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const state = cleanupPasswordResetTokens();

  Object.keys(state).forEach((existingHash) => {
    if (String(state[existingHash]?.userId || '') === String(user.id || '')) {
      delete state[existingHash];
    }
  });

  state[tokenHash] = {
    userId: user.id,
    email: user.email,
    role: normalizeRole(user.role, 'APPLICANT'),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    usedAt: null
  };

  savePasswordResetTokens(state);
  return rawToken;
}

function generateTemporaryPassword(length = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const bytes = crypto.randomBytes(length);
  let password = '';

  for (let i = 0; i < length; i += 1) {
    password += chars[bytes[i] % chars.length];
  }

  return password;
}

async function sendProvisioningEmail({ firstName, email, temporaryPassword, role }) {
  const normalizedRole = normalizeRole(role, 'TEACHER');
  const portalName = `${normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()}`;
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/${normalizedRole.toLowerCase()}/login`;
  const subject = `Your Fourier School ${portalName} Account Is Ready`;
  const passwordSection = temporaryPassword
    ? `<p><strong>Temporary password:</strong> ${temporaryPassword}</p><p>Please sign in and change your password immediately.</p>`
    : '<p>Your account has been approved. Use the password you created during registration to sign in.</p>';
  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; color: #111827; line-height: 1.5;">
      <h2>${portalName} account approved</h2>
      <p>Hello ${firstName},</p>
      <p>Your request for ${portalName.toLowerCase()} portal access has been approved.</p>
      <p><strong>Login email:</strong> ${email}</p>
      ${passwordSection}
      <p><a href="${loginUrl}">Open ${portalName} Login</a></p>
      <p>Regards,<br/>Fourier School Admin</p>
    </body>
    </html>
  `;

  return emailService.sendEmail(email, subject, html);
}

function parseDurationToMs(value) {
  const normalized = String(value || '').trim().toLowerCase();
  const match = normalized.match(/^(\d+)([smhd])$/);
  if (!match) return 30 * 24 * 60 * 60 * 1000;

  const amount = Number(match[1]);
  const unit = match[2];
  if (unit === 's') return amount * 1000;
  if (unit === 'm') return amount * 60 * 1000;
  if (unit === 'h') return amount * 60 * 60 * 1000;
  return amount * 24 * 60 * 60 * 1000;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex');
}

function loadAuthSessions() {
  try {
    if (!fs.existsSync(AUTH_SESSION_FILE)) {
      authSessions = [];
      return;
    }
    const raw = fs.readFileSync(AUTH_SESSION_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    authSessions = Array.isArray(parsed)
      ? parsed.filter((session) => session && session.sessionId && session.userId)
      : [];
  } catch (error) {
    console.error('Failed to load auth sessions:', error.message);
    authSessions = [];
  }
}

function saveAuthSessions() {
  try {
    const directory = path.dirname(AUTH_SESSION_FILE);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
    fs.writeFileSync(AUTH_SESSION_FILE, JSON.stringify(authSessions, null, 2));
  } catch (error) {
    console.error('Failed to save auth sessions:', error.message);
  }
}

function cleanupExpiredSessions() {
  const now = Date.now();
  const before = authSessions.length;
  authSessions = authSessions.filter((session) => {
    if (session.revokedAt) return false;
    return new Date(session.expiresAt).getTime() > now;
  });
  if (authSessions.length !== before) {
    saveAuthSessions();
  }
}

function createRefreshSession(user, refreshToken, req) {
  const now = Date.now();
  const sessionId = `sess_${crypto.randomUUID()}`;
  const expiresAt = new Date(now + parseDurationToMs(REFRESH_TOKEN_EXPIRES_IN)).toISOString();
  const session = {
    sessionId,
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt,
    createdAt: new Date(now).toISOString(),
    lastUsedAt: new Date(now).toISOString(),
    revokedAt: null,
    userAgent: req?.headers['user-agent'] || null,
    ipAddress: req?.ip || null
  };

  authSessions.push(session);
  saveAuthSessions();
  return session;
}

function revokeSession(sessionId) {
  const session = authSessions.find((item) => item.sessionId === sessionId);
  if (!session || session.revokedAt) return false;
  session.revokedAt = new Date().toISOString();
  saveAuthSessions();
  return true;
}

function revokeUserSessions(userId) {
  let changed = false;
  authSessions.forEach((session) => {
    if (session.userId === userId && !session.revokedAt) {
      session.revokedAt = new Date().toISOString();
      changed = true;
    }
  });
  if (changed) {
    saveAuthSessions();
  }
  return changed;
}

// Middleware
app.set('trust proxy', 1);

const defaultCorsOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'https://fourierschool.com',
  'https://www.fourierschool.com'
];

const configuredCorsOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS || '').split(',')
]
  .map((origin) => String(origin || '').trim())
  .filter(Boolean);

const allowedCorsOrigins = Array.from(new Set([
  ...defaultCorsOrigins,
  ...configuredCorsOrigins
]));

app.use(helmet());
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (allowedCorsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(compression());
app.use(morgan('combined'));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads/documents', express.static(documentsDb.UPLOAD_DIR));
app.use('/uploads/assignments', express.static(ASSIGNMENT_UPLOAD_DIR));
app.use('/uploads/assignment-submissions', express.static(ASSIGNMENT_SUBMISSION_UPLOAD_DIR));
app.use('/uploads/content', express.static(CONTENT_IMAGE_UPLOAD_DIR));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  skip: (req) => {
    if (req.path.startsWith('/uploads/documents')) return true;
    if (req.path.startsWith('/uploads/assignments')) return true;
    if (req.path.startsWith('/uploads/assignment-submissions')) return true;
    if (req.path.startsWith('/uploads/content')) return true;
    if (req.path === '/health') return true;
    return Boolean(req.headers['authorization']);
  },
  message: { success: false, error: 'Too many requests, please try again later.' }
});
app.use(limiter);

const parentLinkRequestLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 12,
  message: { success: false, error: 'Too many parent link requests. Please try again later.' }
});

const studentLinkDecisionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: { success: false, error: 'Too many link approval attempts. Please try again later.' }
});

// Helper functions
function buildTokenUser(user) {
  return {
    userId: user.id,
    email: user.email,
    role: user.role
  };
}

function generateAccessToken(user) {
  return jwt.sign(
    buildTokenUser(user),
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  );
}

function generateRefreshToken(user, sessionId) {
  return jwt.sign(
    { ...buildTokenUser(user), sessionId, tokenType: 'refresh' },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
}

function generatePasswordSetupToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      tokenType: 'password_setup'
    },
    JWT_SECRET,
    { expiresIn: '10m' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

function successResponse(data, message, pagination) {
  return { success: true, data, message, pagination };
}

function errorResponse(error, errors) {
  return { success: false, error, errors };
}

function normalizeRole(value, fallback = 'APPLICANT') {
  const normalized = String(value || fallback).trim().toUpperCase();
  return normalized || fallback;
}

function isPrivilegedRole(role) {
  return ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(String(role || '').toUpperCase());
}

function isOfficialAdminEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) {
    return { valid: false, error: 'Admin account requires a valid email address.' };
  }

  if (OFFICIAL_CLIENT_EMAIL && normalizedEmail !== OFFICIAL_CLIENT_EMAIL) {
    return { valid: false, error: 'Only the official client email can create an admin account.' };
  }

  return { valid: true, email: normalizedEmail };
}

const persistedEmailSettings = readPersistedEmailSettings() || {};
const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
const startupEmailSettings = isProduction
  ? {
      smtpHost: process.env.SMTP_HOST || '',
      smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
      smtpUser: process.env.SMTP_USER || '',
      smtpPass: process.env.SMTP_PASS || '',
      fromEmail: process.env.FROM_EMAIL || ''
    }
  : {
      smtpHost: process.env.SMTP_HOST || persistedEmailSettings.smtpHost,
      smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : persistedEmailSettings.smtpPort,
      smtpUser: process.env.SMTP_USER || persistedEmailSettings.smtpUser,
      smtpPass: process.env.SMTP_PASS || persistedEmailSettings.smtpPass,
      fromEmail: process.env.FROM_EMAIL || persistedEmailSettings.fromEmail
    };

emailService.loadEmailSettings(startupEmailSettings);

async function canBootstrapAdminRole(requestedRole) {
  const targetRole = normalizeRole(requestedRole);
  if (!['ADMIN', 'SUPER_ADMIN'].includes(targetRole)) {
    return false;
  }

  const allUsers = await dbProvider.userProvider.getAll();
  const hasExistingAdmin = allUsers.some((user) => isPrivilegedRole(user.role));
  if (hasExistingAdmin) {
    return false;
  }

  const configuredBootstrapKey = String(process.env.ADMIN_BOOTSTRAP_KEY || '').trim();
  if (!configuredBootstrapKey) {
    return false;
  }

  return true;
}

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;
const MAX_ASSIGNMENT_FILE_SIZE = 10 * 1024 * 1024;
const MAX_CONTENT_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
]);
const ALLOWED_ASSIGNMENT_FILE_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'image/jpeg',
  'image/png'
]);
const ALLOWED_CONTENT_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, documentsDb.UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `doc-${Date.now()}-${Math.floor(Math.random() * 100000)}${ext}`);
  }
});

const documentsUpload = multer({
  storage: documentStorage,
  limits: { fileSize: MAX_DOCUMENT_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_DOCUMENT_TYPES.has(file.mimetype)) {
      return cb(new Error('Invalid file type. Only PDF, DOC, DOCX, JPG, PNG are allowed.'));
    }
    cb(null, true);
  }
});

const assignmentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(ASSIGNMENT_UPLOAD_DIR, { recursive: true });
    cb(null, ASSIGNMENT_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `assignment-${Date.now()}-${Math.floor(Math.random() * 100000)}${ext}`);
  }
});

const assignmentSubmissionStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(ASSIGNMENT_SUBMISSION_UPLOAD_DIR, { recursive: true });
    cb(null, ASSIGNMENT_SUBMISSION_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `submission-${Date.now()}-${Math.floor(Math.random() * 100000)}${ext}`);
  }
});

const assignmentUpload = multer({
  storage: assignmentStorage,
  limits: { fileSize: MAX_ASSIGNMENT_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!file?.mimetype || !ALLOWED_ASSIGNMENT_FILE_TYPES.has(file.mimetype)) {
      return cb(new Error('Unsupported assignment file type. Allowed: PDF, Office docs, ZIP, TXT, JPG, PNG'));
    }

    cb(null, true);
  }
});

const assignmentSubmissionUpload = multer({
  storage: assignmentSubmissionStorage,
  limits: { fileSize: MAX_ASSIGNMENT_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!file?.mimetype || !ALLOWED_ASSIGNMENT_FILE_TYPES.has(file.mimetype)) {
      return cb(new Error('Unsupported assignment submission file type. Allowed: PDF, Office docs, ZIP, TXT, JPG, PNG'));
    }

    cb(null, true);
  }
});

const contentImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(CONTENT_IMAGE_UPLOAD_DIR, { recursive: true });
    cb(null, CONTENT_IMAGE_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `content-${Date.now()}-${Math.floor(Math.random() * 100000)}${ext}`);
  }
});

const contentImageUpload = multer({
  storage: contentImageStorage,
  limits: { fileSize: MAX_CONTENT_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!file?.mimetype || !ALLOWED_CONTENT_IMAGE_TYPES.has(file.mimetype)) {
      return cb(new Error('Unsupported image type. Allowed: JPG, PNG, WEBP'));
    }

    cb(null, true);
  }
});

function calculateAttendanceStats(records = []) {
  const present = records.filter(record => record.status === 'PRESENT').length;
  const absent = records.filter(record => record.status === 'ABSENT').length;
  const late = records.filter(record => record.status === 'LATE').length;
  const excused = records.filter(record => record.status === 'EXCUSED').length;
  const total = records.length;
  return {
    present,
    absent,
    late,
    excused,
    rate: total > 0 ? Math.round((present / total) * 100) : 0
  };
}

async function getStudentFromAuth(req) {
  if (!req.user || req.user.role !== 'STUDENT') {
    return null;
  }
  return studentsDb.findByUserId(req.user.userId);
}

function normalizeStudentRecord(student) {
  if (!student) return null;
  const classes = Array.isArray(student.classes) ? student.classes : [];
  return {
    ...student,
    classes,
    classRoom: student.classRoom || student.section || classes[0]?.name || `${student.currentGrade || ''}`.trim()
  };
}

async function generateStudentNumber() {
  const year = new Date().getFullYear();
  const yearPrefix = `FIS${year}`;
  const allStudents = await studentsDb.getAll();
  const existingNumbers = allStudents
    .map((student) => String(student.studentNumber || ''))
    .filter((value) => value.startsWith(yearPrefix))
    .map((value) => parseInt(value.replace(yearPrefix, ''), 10))
    .filter((value) => Number.isFinite(value));

  const next = existingNumbers.length ? Math.max(...existingNumbers) + 1 : 1;
  return `${yearPrefix}${String(next).padStart(5, '0')}`;
}

async function ensureStudentRecordForUser(user, requestPayload = null) {
  if (!user || normalizeRole(user.role, '') !== 'STUDENT') {
    return null;
  }

  const existing = await studentsDb.findByUserId(user.id);
  if (existing) {
    return normalizeStudentRecord(existing);
  }

  const studentNumber = await generateStudentNumber();
  const requestFirstName = String(requestPayload?.firstName || '').trim();
  const requestLastName = String(requestPayload?.lastName || '').trim();
  const fullName = `${requestFirstName || user.firstName || 'Student'} ${requestLastName || user.lastName || ''}`.trim();

  const created = await studentsDb.create({
    userId: user.id,
    studentNumber,
    firstName: requestFirstName || user.firstName || 'Student',
    lastName: requestLastName || user.lastName || 'User',
    dateOfBirth: '2008-01-01',
    gender: 'Not Specified',
    address: 'Not Provided',
    currentGrade: 'UNASSIGNED',
    guardianName: fullName,
    guardianEmail: String(requestPayload?.email || user.email || '').trim().toLowerCase(),
    guardianPhone: String(requestPayload?.phone || user.phone || '').trim(),
    fatherName: null,
    motherName: null,
    fatherOccupation: '',
    motherOccupation: '',
    emergencyContact: String(requestPayload?.phone || user.phone || '').trim(),
    medicalInfo: 'None',
    previousSchool: '',
    status: 'ACTIVE',
    enrollmentDate: new Date().toISOString()
  });

  return normalizeStudentRecord(created);
}

function normalizePhone(value) {
  return String(value || '').replace(/[^\d+]/g, '').trim();
}

async function getParentLinkContext(req) {
  const parentUser = await dbProvider.userProvider.findById(req.user.userId);
  const firstName = String(parentUser?.firstName || '').trim().toLowerCase();
  const lastName = String(parentUser?.lastName || '').trim().toLowerCase();
  const fullName = `${firstName} ${lastName}`.trim();

  return {
    email: String(req.user.email || '').trim().toLowerCase(),
    phone: normalizePhone(parentUser?.phone),
    firstName,
    lastName,
    fullName
  };
}

function isStudentLinkedToParent(student, parentContext) {
  const guardianEmail = String(student?.guardianEmail || '').trim().toLowerCase();
  const guardianPhone = normalizePhone(student?.guardianPhone);
  const guardianName = String(student?.guardianName || '').trim().toLowerCase();

  if (parentContext.email && guardianEmail === parentContext.email) {
    return true;
  }

  if (parentContext.phone && guardianPhone && guardianPhone === parentContext.phone) {
    return true;
  }

  if (parentContext.fullName && guardianName === parentContext.fullName) {
    return true;
  }

  if (parentContext.firstName && parentContext.lastName && guardianName.includes(parentContext.firstName) && guardianName.includes(parentContext.lastName)) {
    return true;
  }

  return false;
}

function normalizeIdentifier(value) {
  return String(value || '').trim();
}

async function appendParentStudentLinkAudit(action, req, details = {}) {
  try {
    const now = new Date().toISOString();
    let records = [];
    if (fs.existsSync(PARENT_STUDENT_LINK_AUDIT_FILE)) {
      const raw = fs.readFileSync(PARENT_STUDENT_LINK_AUDIT_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        records = parsed;
      }
    }

    records.unshift({
      id: `ps-audit-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      action,
      actorUserId: req?.user?.userId || null,
      actorEmail: req?.user?.email || null,
      actorRole: req?.user?.role || null,
      ipAddress: req?.ip || null,
      userAgent: req?.headers?.['user-agent'] || null,
      details,
      createdAt: now
    });

    fs.writeFileSync(PARENT_STUDENT_LINK_AUDIT_FILE, JSON.stringify(records.slice(0, 1000), null, 2));
  } catch (error) {
    console.error('Failed to write parent-student audit log:', error.message);
  }
}

async function getParentUserFromAuth(req) {
  if (!req?.user?.userId || req.user.role !== 'PARENT') {
    return null;
  }

  const parentUser = await usersDb.findById(req.user.userId);
  if (!parentUser || normalizeRole(parentUser.role, '') !== 'PARENT') {
    return null;
  }

  return parentUser;
}

async function getParentActiveRelationships(parentId) {
  if (!parentId) return [];
  const all = await dbProvider.parentStudentRelationshipProvider.getAll({ parentId, active: true });

  const valid = [];
  for (const rel of all) {
    const student = rel.student || await studentsDb.findById(rel.studentId);
    const parent = rel.parent || await usersDb.findById(rel.parentId);
    if (!student || !parent) {
      continue;
    }
    valid.push({ ...rel, student, parent });
  }
  return valid;
}

async function isParentLinkedToStudent(parentId, studentId) {
  if (!parentId || !studentId) return false;
  const relationship = await dbProvider.parentStudentRelationshipProvider.findByPair(parentId, studentId);
  if (!relationship || !relationship.active) {
    return false;
  }

  const student = await studentsDb.findById(studentId);
  const parent = await usersDb.findById(parentId);
  return Boolean(student && parent);
}

async function findStudentByLinkIdentifier(identifier) {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) {
    return null;
  }

  let student = await studentsDb.findById(normalized);
  if (student) return student;

  student = await studentsDb.findByNumber(normalized);
  if (student) return student;

  if (normalized.includes('@')) {
    const studentUser = await usersDb.findByEmail(normalized.toLowerCase());
    if (studentUser) {
      student = await studentsDb.findByUserId(studentUser.id);
      if (student) return student;
    }
  }

  return null;
}

function isParentEligibleForStudent(parentContext, student) {
  return isStudentLinkedToParent(student, parentContext);
}

async function buildParentChildrenOverview(parentId) {
  const relationships = await getParentActiveRelationships(parentId);

  const overview = [];
  for (const rel of relationships) {
    const student = normalizeStudentRecord(rel.student || await studentsDb.findById(rel.studentId));
    if (!student) {
      continue;
    }

    const attendanceRecords = await attendanceDb.findByStudent(student.id);
    const attendanceStats = calculateAttendanceStats(attendanceRecords);

    const gradeSummary = await buildReportCard(student.id, null, null);
    const invoices = await invoicesDb.findByStudent(student.id);
    const outstandingFees = invoices.reduce((sum, item) => sum + Number(item.balanceDue || 0), 0);

    overview.push({
      id: student.id,
      studentName: `${student.firstName} ${student.lastName}`.trim(),
      studentNumber: student.studentNumber,
      class: `${student.currentGrade || ''}${student.section ? `-${student.section}` : ''}`.trim() || 'N/A',
      attendance: attendanceStats,
      grades: {
        gpa: Number(gradeSummary?.gpa || 0),
        subjects: Array.isArray(gradeSummary?.grades) ? gradeSummary.grades.length : 0
      },
      fees: {
        outstanding: outstandingFees,
        status: outstandingFees > 0 ? 'OUTSTANDING' : 'CLEAR'
      }
    });
  }

  return overview;
}

async function enrichParentStudentRequest(request) {
  if (!request) return null;
  const parent = request.parent || await usersDb.findById(request.parentId);
  const student = request.student || await studentsDb.findById(request.studentId);

  return {
    ...request,
    parentName: parent ? `${parent.firstName} ${parent.lastName}`.trim() : 'Unknown Parent',
    parentEmail: parent?.email || null,
    studentName: student ? `${student.firstName} ${student.lastName}`.trim() : 'Unknown Student',
    studentNumber: student?.studentNumber || null,
    studentClass: student ? `${student.currentGrade || ''}${student.section ? `-${student.section}` : ''}`.trim() : null
  };
}

async function buildReportCard(studentId, term, year) {
  const selectedTerm = term || 'TERM1';
  const selectedYear = parseInt(year || new Date().getFullYear(), 10);

  const student = await studentsDb.findById(studentId);
  if (!student) {
    return null;
  }

  const normalizedStudent = normalizeStudentRecord(student);
  const grades = await dbProvider.gradeProvider.findByStudent(studentId, selectedTerm, selectedYear);
  const totalGpaPoints = grades.reduce((sum, grade) => sum + Number(grade.gpa || 0), 0);
  const gpa = grades.length > 0 ? Number((totalGpaPoints / grades.length).toFixed(2)) : 0;

  const attendanceRecords = await attendanceDb.findByStudent(studentId);
  const attendanceStats = calculateAttendanceStats(attendanceRecords);

  let position = null;
  let totalStudents = 0;
  const classId = grades[0]?.classId || normalizedStudent.classes[0]?.id || null;

  if (classId) {
    const classData = await dbProvider.classProvider.findById(classId);
    const classStudentIds = Array.isArray(classData?.students)
      ? classData.students.map((studentItem) => studentItem.id)
      : [];

    let classTermGrades = [];
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      classTermGrades = await dbProvider.prisma.grade.findMany({
        where: {
          classId,
          term: selectedTerm,
          year: selectedYear
        },
        select: {
          studentId: true,
          gpa: true
        }
      });
    } else {
      const allGrades = await dbProvider.gradeProvider.getAll();
      classTermGrades = allGrades.filter((grade) => (
        grade.classId === classId &&
        grade.term === selectedTerm &&
        Number(grade.year) === selectedYear
      ));
    }

    const grouped = classTermGrades.reduce((acc, grade) => {
      const sid = grade.studentId;
      if (!acc[sid]) {
        acc[sid] = { total: 0, count: 0 };
      }
      acc[sid].total += Number(grade.gpa || 0);
      acc[sid].count += 1;
      return acc;
    }, {});

    if (classStudentIds.length > 0) {
      classStudentIds.forEach((sid) => {
        if (!grouped[sid]) {
          grouped[sid] = { total: 0, count: 0 };
        }
      });
    }

    const ranking = Object.entries(grouped)
      .map(([sid, value]) => ({
        studentId: sid,
        avgGpa: value.count > 0 ? value.total / value.count : 0
      }))
      .sort((a, b) => b.avgGpa - a.avgGpa);

    totalStudents = classStudentIds.length > 0 ? classStudentIds.length : ranking.length;
    const index = ranking.findIndex((entry) => entry.studentId === studentId);
    position = index >= 0 ? index + 1 : null;
  }

  return {
    student: normalizedStudent,
    term: selectedTerm,
    year: selectedYear,
    grades,
    gpa,
    totalGPA: gpa,
    position,
    totalStudents,
    attendancePercentage: attendanceStats.rate,
    attendanceStats,
    generatedAt: new Date().toISOString()
  };
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    version: '1.0.0'
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Fourier School Management System API',
    version: 'v1',
    documentation: '/api',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

// API base route
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Fourier School Management System API',
    version: 'v1',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      applications: '/api/applications',
      health: '/health'
    }
  });
});

// Authentication Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(errorResponse('Email and password are required'));
    }

    // Find user using database provider
    const user = await dbProvider.userProvider.findByEmail(email);
    if (!user) {
      return res.status(401).json(errorResponse('Invalid credentials'));
    }

    if (!user.isActive) {
      return res.status(403).json(errorResponse('Account is deactivated. Please contact support.'));
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('Invalid credentials'));
    }

    const normalizedUserRole = normalizeRole(user.role, '');
    const requiresPasswordSetup = isTeacherPasswordSetupRequired(user);
    if (requiresPasswordSetup) {
      const passwordSetupToken = generatePasswordSetupToken(user);
      return res.status(403).json({
        success: false,
        error: `Password setup required before accessing ${normalizedUserRole.toLowerCase()} portal`,
        code: 'PASSWORD_SETUP_REQUIRED',
        data: {
          email: user.email,
          role: normalizedUserRole,
          passwordSetupToken,
          expiresIn: '10m'
        }
      });
    }

    cleanupExpiredSessions();

    const accessToken = generateAccessToken(user);
    const provisionalRefreshToken = generateRefreshToken(user, `pending-${Date.now()}`);
    const session = createRefreshSession(user, provisionalRefreshToken, req);
    const refreshToken = generateRefreshToken(user, session.sessionId);
    session.tokenHash = hashToken(refreshToken);
    saveAuthSessions();
    
    // Remove password from response
    const { password: _, ...safeUser } = user;

    res.json(successResponse({
      user: safeUser,
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    }, 'Login successful'));

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      role = 'APPLICANT',
      bootstrapKey
    } = req.body;

    const requestedRole = normalizeRole(role);

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json(errorResponse('All fields are required'));
    }

    if (String(password).length < 8) {
      return res.status(400).json(errorResponse('Password must be at least 8 characters long'));
    }

    const authHeader = req.headers['authorization'];
    const accessToken = authHeader && authHeader.split(' ')[1];
    let requester = null;

    if (accessToken) {
      try {
        requester = jwt.verify(accessToken, JWT_SECRET);
      } catch (error) {
        requester = null;
      }
    }

    const selfServiceRoles = new Set(['APPLICANT', 'PARENT']);
    const requiresPrivilegedCreator = !selfServiceRoles.has(requestedRole);

    if (requiresPrivilegedCreator) {
      const bootstrapAllowed = await canBootstrapAdminRole(requestedRole);
      const matchesBootstrap = bootstrapAllowed && String(bootstrapKey || '').trim() === String(process.env.ADMIN_BOOTSTRAP_KEY || '').trim();

      if (!matchesBootstrap) {
        if (!requester || !isPrivilegedRole(requester.role)) {
          return res.status(403).json(errorResponse(`Role ${requestedRole} must be created by an administrator`));
        }
      }
    }

    // Check if user exists
    const existingUser = await dbProvider.userProvider.findByEmail(email);
    if (existingUser) {
      return res.status(400).json(errorResponse('User with this email already exists'));
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = {
      id: `user-${Date.now()}`,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      role: requestedRole,
      isActive: true,
      isVerified: true,
      createdAt: new Date().toISOString()
    };

    const createdUser = await dbProvider.userProvider.create(user);
    cleanupExpiredSessions();

    const accessTokenValue = generateAccessToken(createdUser);
    const provisionalRefreshToken = generateRefreshToken(createdUser, `pending-${Date.now()}`);
    const session = createRefreshSession(createdUser, provisionalRefreshToken, req);
    const refreshToken = generateRefreshToken(createdUser, session.sessionId);
    session.tokenHash = hashToken(refreshToken);
    saveAuthSessions();
    
    // Remove password from response
    const { password: _, ...safeUser } = createdUser;

    res.status(201).json(successResponse({
      user: safeUser,
      accessToken: accessTokenValue,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    }, 'Account created successfully'));

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/complete-password-setup', async (req, res) => {
  try {
    const {
      passwordSetupToken,
      newPassword,
      confirmPassword
    } = req.body || {};

    if (!passwordSetupToken || !newPassword || !confirmPassword) {
      return res.status(400).json(errorResponse('Password setup token, new password, and confirmation are required'));
    }

    if (String(newPassword) !== String(confirmPassword)) {
      return res.status(400).json(errorResponse('Passwords do not match'));
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json(errorResponse('Password must be at least 8 characters long'));
    }

    let setupPayload;
    try {
      setupPayload = jwt.verify(passwordSetupToken, JWT_SECRET);
    } catch (error) {
      return res.status(401).json(errorResponse('Invalid or expired password setup token'));
    }

    if (setupPayload.tokenType !== 'password_setup') {
      return res.status(401).json(errorResponse('Invalid password setup token type'));
    }

    const user = await dbProvider.userProvider.findById(setupPayload.userId);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const normalizedUserRole = normalizeRole(user.role, '');
    if (!PASSWORD_SETUP_ELIGIBLE_ROLES.has(normalizedUserRole)) {
      return res.status(403).json(errorResponse('Password setup flow is only available for approved portal accounts'));
    }

    if (!isTeacherPasswordSetupRequired(user)) {
      return res.status(400).json(errorResponse('Password setup has already been completed for this account'));
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), 12);
    const updatedUser = await dbProvider.userProvider.update(user.id, { password: hashedPassword });
    if (!updatedUser) {
      return res.status(404).json(errorResponse('User not found'));
    }

    markTeacherPasswordSetupRequired(user.id, false);

    cleanupExpiredSessions();
    revokeUserSessions(user.id);

    const accessToken = generateAccessToken(updatedUser);
    const provisionalRefreshToken = generateRefreshToken(updatedUser, `pending-${Date.now()}`);
    const session = createRefreshSession(updatedUser, provisionalRefreshToken, req);
    const refreshToken = generateRefreshToken(updatedUser, session.sessionId);
    session.tokenHash = hashToken(refreshToken);
    saveAuthSessions();

    const { password: _, ...safeUser } = updatedUser;

    res.json(successResponse({
      user: safeUser,
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    }, 'Password setup completed successfully'));
  } catch (error) {
    console.error('Complete password setup error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const requestedRole = normalizeRole(req.body?.role, '');

    if (!email) {
      return res.status(400).json(errorResponse('Email is required'));
    }

    const genericMessage = 'If an account exists for this email, a password reset link has been sent.';
    const user = await dbProvider.userProvider.findByEmail(email);

    if (!user || !user.isActive) {
      return res.json(successResponse({ delivered: false }, genericMessage));
    }

    const normalizedUserRole = normalizeRole(user.role, 'APPLICANT');
    if (requestedRole && requestedRole !== normalizedUserRole) {
      return res.json(successResponse({ delivered: false }, genericMessage));
    }

    const resetToken = createPasswordResetToken(user);
    const rolePath = normalizedUserRole.toLowerCase();
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/${rolePath}/reset-password?token=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(user.email)}`;

    const emailResult = await emailService.sendEmail(
      user.email,
      'Reset your Fourier School portal password',
      `
      <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.5;">
        <h2>Password reset request</h2>
        <p>Hello ${user.firstName || 'there'},</p>
        <p>We received a request to reset your ${rolePath} portal password.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires in 30 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
        <p>Regards,<br/>Fourier School Admin</p>
      </div>
      `
    );

    const responsePayload = { delivered: Boolean(emailResult?.success) };
    if (process.env.NODE_ENV !== 'production') {
      responsePayload.resetToken = resetToken;
      responsePayload.resetUrl = resetUrl;
    }

    return res.json(successResponse(responsePayload, genericMessage));
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const token = String(req.body?.token || '').trim();
    const newPassword = String(req.body?.newPassword || '').trim();
    const confirmPassword = String(req.body?.confirmPassword || '').trim();

    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json(errorResponse('Token, new password, and confirmation are required'));
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json(errorResponse('Passwords do not match'));
    }

    if (newPassword.length < 8) {
      return res.status(400).json(errorResponse('Password must be at least 8 characters long'));
    }

    const tokenHash = hashToken(token);
    const state = cleanupPasswordResetTokens();
    const resetEntry = state[tokenHash];

    if (!resetEntry) {
      savePasswordResetTokens(state);
      return res.status(400).json(errorResponse('Invalid or expired reset token'));
    }

    const user = await dbProvider.userProvider.findById(resetEntry.userId);
    if (!user) {
      delete state[tokenHash];
      savePasswordResetTokens(state);
      return res.status(404).json(errorResponse('User not found'));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const updatedUser = await dbProvider.userProvider.update(user.id, { password: hashedPassword });
    if (!updatedUser) {
      return res.status(404).json(errorResponse('User not found'));
    }

    delete state[tokenHash];
    savePasswordResetTokens(state);

    markTeacherPasswordSetupRequired(updatedUser.id, false);
    cleanupExpiredSessions();
    revokeUserSessions(updatedUser.id);

    return res.json(successResponse({
      email: updatedUser.email,
      role: normalizeRole(updatedUser.role, 'APPLICANT')
    }, 'Password reset successful. Please sign in with your new password.'));
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/admin/create-account', async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body || {};

    if (!email) {
      return res.status(400).json(errorResponse('Email is required'));
    }

    const officialEmailCheck = isOfficialAdminEmail(email);
    if (!officialEmailCheck.valid) {
      return res.status(400).json(errorResponse(officialEmailCheck.error));
    }

    const normalizedEmail = officialEmailCheck.email;
    const existingUser = await dbProvider.userProvider.findByEmail(normalizedEmail);

    if (existingUser && !['ADMIN', 'SUPER_ADMIN'].includes(normalizeRole(existingUser.role, ''))) {
      return res.status(409).json(errorResponse('This email is already used by another non-admin account.'));
    }

    let targetUser = existingUser;
    if (!targetUser) {
      const temporaryPassword = generateTemporaryPassword();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

      targetUser = await usersDb.create({
        firstName: firstName ? String(firstName).trim() : 'Official',
        lastName: lastName ? String(lastName).trim() : 'Admin',
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isActive: true,
        isVerified: true
      });
    } else {
      const normalizedRole = normalizeRole(targetUser.role, '');
      if (!['ADMIN', 'SUPER_ADMIN'].includes(normalizedRole)) {
        return res.status(409).json(errorResponse('This email is already used by another non-admin account.'));
      }

      targetUser = await usersDb.update(targetUser.id, {
        role: normalizedRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'ADMIN',
        isActive: true,
        isVerified: true,
        firstName: firstName ? String(firstName).trim() : targetUser.firstName,
        lastName: lastName ? String(lastName).trim() : targetUser.lastName,
        phone: phone ? String(phone).trim() : targetUser.phone
      });
    }

    markTeacherPasswordSetupRequired(targetUser.id, true);
    const passwordSetupToken = generatePasswordSetupToken(targetUser);
    const setupUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/first-login?token=${encodeURIComponent(passwordSetupToken)}&email=${encodeURIComponent(targetUser.email)}`;

    const emailResult = await emailService.sendEmail(
      targetUser.email,
      'Complete your admin account activation',
      `
      <p>Hello ${targetUser.firstName || 'Admin'},</p>
      <p>Your admin account request has been received and your account is ready for activation.</p>
      <p>Complete setup using this link:</p>
      <p><a href="${setupUrl}">Activate Admin Account</a></p>
      <p>This link expires in 10 minutes.</p>
      `
    );

    const emailDeliveryStatus = emailResult?.success
      ? (emailResult.simulated ? 'SIMULATED' : 'SENT')
      : 'FAILED';

    if (emailDeliveryStatus !== 'SENT') {
      const rawEmailError = String(emailResult?.error || '');
      return res.status(503).json(errorResponse(
        emailDeliveryStatus === 'SIMULATED'
          ? 'Admin activation email is in simulated mode. Configure SMTP settings in Admin Settings for real delivery.'
          : `Admin activation email failed to send.${rawEmailError ? ` ${rawEmailError}` : ''} Verify SMTP host, user, password, port, and sender email.`
      ));
    }

    return res.status(201).json(successResponse({
      email: targetUser.email,
      role: normalizeRole(targetUser.role, 'ADMIN'),
      setupUrl,
      emailDelivery: {
        status: emailDeliveryStatus,
        simulated: Boolean(emailResult?.simulated)
      }
    }, 'Admin verification email sent successfully. Check your inbox for the password setup link.'));
  } catch (error) {
    console.error('Admin create account error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/auth/admin/create-account', (req, res) => {
  return res.status(405).json(errorResponse('Method not allowed. Use POST for admin account creation.'));
});

app.post('/api/admin/invite-admin', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { firstName, lastName, email, phone } = req.body || {};

    if (!firstName || !lastName || !email) {
      return res.status(400).json(errorResponse('First name, last name, and email are required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail.includes('@')) {
      return res.status(400).json(errorResponse('A valid email address is required'));
    }

    const existingUser = await dbProvider.userProvider.findByEmail(normalizedEmail);

    if (existingUser && !['ADMIN', 'SUPER_ADMIN', 'PRINCIPAL'].includes(normalizeRole(existingUser.role, ''))) {
      return res.status(409).json(errorResponse('This email is already used by another non-admin account.'));
    }

    if (existingUser && !isTeacherPasswordSetupRequired(existingUser)) {
      return res.status(409).json(errorResponse('Admin account already exists and is active. Please login.'));
    }

    let targetUser = existingUser;
    if (!targetUser) {
      const temporaryPassword = generateTemporaryPassword();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

      targetUser = await usersDb.create({
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
        isVerified: true
      });
    }

    markTeacherPasswordSetupRequired(targetUser.id, true);
    const passwordSetupToken = generatePasswordSetupToken(targetUser);
    const setupUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/first-login?token=${encodeURIComponent(passwordSetupToken)}&email=${encodeURIComponent(targetUser.email)}`;

    const emailResult = await emailService.sendEmail(
      targetUser.email,
      'Complete your admin account activation',
      `
      <p>Hello ${targetUser.firstName || 'Admin'},</p>
      <p>You have been invited to the admin portal.</p>
      <p>Complete setup using this link:</p>
      <p><a href="${setupUrl}">Activate Admin Account</a></p>
      <p>This link expires in 10 minutes.</p>
      `
    );

    const emailDeliveryStatus = emailResult?.success
      ? (emailResult.simulated ? 'SIMULATED' : 'SENT')
      : 'FAILED';

    if (emailDeliveryStatus !== 'SENT') {
      const rawEmailError = String(emailResult?.error || '');
      return res.status(503).json(errorResponse(
        emailDeliveryStatus === 'SIMULATED'
          ? 'Admin invite email is in simulated mode. Configure SMTP settings in Admin Settings for real delivery.'
          : `Admin invite email failed to send.${rawEmailError ? ` ${rawEmailError}` : ''} Verify SMTP host, user, password, port, and sender email.`
      ));
    }

    return res.status(201).json(successResponse({
      email: targetUser.email,
      role: 'ADMIN',
      setupUrl,
      invitedBy: req.user.email || req.user.userId,
      emailDelivery: {
        status: emailDeliveryStatus,
        simulated: Boolean(emailResult?.simulated)
      }
    }, 'Admin invite sent successfully.'));
  } catch (error) {
    console.error('Admin invite error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/password-setup/start', async (req, res) => {
  try {
    const { email, role = 'TEACHER' } = req.body || {};

    if (!email) {
      return res.status(400).json(errorResponse('Email is required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedRole = normalizeRole(role, 'TEACHER');
    if (!REQUESTABLE_ACCOUNT_ROLES.has(normalizedRole) && normalizedRole !== 'ADMIN') {
      return res.status(400).json(errorResponse('Invalid role for password setup start'));
    }

    const user = await dbProvider.userProvider.findByEmail(normalizedEmail);
    if (!user || normalizeRole(user.role, '') !== normalizedRole) {
      return res.status(404).json(errorResponse(`${normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()} account not found`));
    }

    if (!isTeacherPasswordSetupRequired(user)) {
      return res.status(400).json(errorResponse('Password setup is not required for this account'));
    }

    const passwordSetupToken = generatePasswordSetupToken(user);
    const setupUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/${normalizedRole.toLowerCase()}/first-login?token=${encodeURIComponent(passwordSetupToken)}&email=${encodeURIComponent(user.email)}`;

    const emailResult = await emailService.sendEmail(
      user.email,
      `Complete your ${normalizedRole.toLowerCase()} password setup`,
      `
      <p>Hello ${user.firstName || normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()},</p>
      <p>Your account has been approved. Complete your password setup here:</p>
      <p><a href="${setupUrl}">Set My Password</a></p>
      <p>If you did not request this, please contact admin.</p>
      `
    );

    const message = emailResult?.simulated
      ? 'Setup email simulated. Use returned setup URL to continue.'
      : 'Password setup email sent successfully.';

    res.json(successResponse({
      email: user.email,
      role: normalizedRole,
      passwordSetupToken,
      setupUrl,
      emailDelivery: {
        status: emailResult?.success ? (emailResult.simulated ? 'SIMULATED' : 'SENT') : 'FAILED',
        simulated: Boolean(emailResult?.simulated)
      }
    }, message));
  } catch (error) {
    console.error('Start password setup error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/request-password-setup', async (req, res) => {
  try {
    const { email, role = 'TEACHER' } = req.body || {};

    if (!email) {
      return res.status(400).json(errorResponse('Email is required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedRole = normalizeRole(role, 'TEACHER');
    if (!REQUESTABLE_ACCOUNT_ROLES.has(normalizedRole) && normalizedRole !== 'ADMIN') {
      return res.status(400).json(errorResponse('Invalid role for password setup start'));
    }

    const user = await dbProvider.userProvider.findByEmail(normalizedEmail);
    if (!user || normalizeRole(user.role, '') !== normalizedRole) {
      return res.status(404).json(errorResponse(`${normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()} account not found`));
    }

    if (!isTeacherPasswordSetupRequired(user)) {
      return res.status(400).json(errorResponse('Password setup is not required for this account'));
    }

    const passwordSetupToken = generatePasswordSetupToken(user);
    const setupUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/${normalizedRole.toLowerCase()}/first-login?token=${encodeURIComponent(passwordSetupToken)}&email=${encodeURIComponent(user.email)}`;

    const emailResult = await emailService.sendEmail(
      user.email,
      `Complete your ${normalizedRole.toLowerCase()} password setup`,
      `
      <p>Hello ${user.firstName || normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()},</p>
      <p>Your account has been approved. Complete your password setup here:</p>
      <p><a href="${setupUrl}">Set My Password</a></p>
      <p>This link expires in 10 minutes.</p>
      `
    );

    return res.json(successResponse({
      email: user.email,
      role: normalizedRole,
      passwordSetupToken,
      setupUrl,
      deliveryStatus: emailResult?.success ? (emailResult?.simulated ? 'SIMULATED' : 'SENT') : 'FAILED',
      deliveryMessage: emailResult?.success
        ? (emailResult?.simulated
          ? 'Email transport not configured. Setup link was logged to server console.'
          : 'Password setup email sent successfully.')
        : (emailResult?.error || 'Failed to send password setup email.')
    }, 'Password setup initiated successfully'));
  } catch (error) {
    console.error('Password setup start alias error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body || {};

    if (!refreshToken) {
      return res.status(400).json(errorResponse('Refresh token is required'));
    }

    cleanupExpiredSessions();

    let payload;
    try {
      payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    } catch (error) {
      return res.status(401).json(errorResponse('Invalid refresh token'));
    }

    if (payload.tokenType !== 'refresh' || !payload.sessionId) {
      return res.status(401).json(errorResponse('Invalid refresh token payload'));
    }

    const session = authSessions.find((item) => item.sessionId === payload.sessionId);
    if (!session || session.revokedAt) {
      return res.status(401).json(errorResponse('Refresh session is no longer valid'));
    }

    if (session.tokenHash !== hashToken(refreshToken)) {
      return res.status(401).json(errorResponse('Refresh token mismatch'));
    }

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      revokeSession(session.sessionId);
      return res.status(401).json(errorResponse('Refresh token has expired'));
    }

    const user = await dbProvider.userProvider.findById(payload.userId);
    if (!user || !user.isActive) {
      revokeSession(session.sessionId);
      return res.status(401).json(errorResponse('Account is no longer available'));
    }

    revokeSession(session.sessionId);

    const nextAccessToken = generateAccessToken(user);
    const provisionalRefreshToken = generateRefreshToken(user, `pending-${Date.now()}`);
    const nextSession = createRefreshSession(user, provisionalRefreshToken, req);
    const nextRefreshToken = generateRefreshToken(user, nextSession.sessionId);
    nextSession.tokenHash = hashToken(nextRefreshToken);
    nextSession.lastUsedAt = new Date().toISOString();
    saveAuthSessions();

    res.json(successResponse({
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    }, 'Token refreshed successfully'));
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  try {
    const { refreshToken, allDevices } = req.body || {};

    if (allDevices) {
      revokeUserSessions(req.user.userId);
      appendAdminAuditLog('AUTH_LOGOUT_ALL_DEVICES', req, {
        userId: req.user.userId,
        role: normalizeRole(req.user.role, 'UNKNOWN')
      });
      return res.json(successResponse({ loggedOut: true }, 'Logged out from all devices successfully'));
    }

    if (refreshToken) {
      try {
        const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        if (payload.sessionId) {
          revokeSession(payload.sessionId);
        }
      } catch (error) {
      }
    }

    appendAdminAuditLog('AUTH_LOGOUT', req, {
      userId: req.user.userId,
      role: normalizeRole(req.user.role, 'UNKNOWN')
    });

    res.json(successResponse({ loggedOut: true }, 'Logged out successfully'));
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    // Find full user data
    const user = await dbProvider.userProvider.findById(req.user.userId);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    // Remove password from response
    const { password: _, ...safeUser } = user;
    
    res.json(successResponse(safeUser, 'User profile retrieved successfully'));
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/admin/email-settings', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const status = emailService.getEmailSettingsStatus();
    return res.json(successResponse(status, 'Email delivery settings retrieved successfully'));
  } catch (error) {
    console.error('Get email settings error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/admin/email-settings', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const {
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      fromEmail
    } = req.body || {};

    const persisted = readPersistedEmailSettings() || {};
    const nextHost = String(smtpHost ?? persisted.smtpHost ?? '').trim();
    const nextUser = String(smtpUser ?? persisted.smtpUser ?? '').trim();
    const nextFromEmail = String(fromEmail ?? persisted.fromEmail ?? '').trim();
    const nextPortCandidate = Number(smtpPort ?? persisted.smtpPort ?? 587);
    const nextPort = Number.isFinite(nextPortCandidate) && nextPortCandidate > 0 ? nextPortCandidate : 587;
    const providedPass = typeof smtpPass === 'string' ? smtpPass.trim() : '';
    const nextPass = providedPass || String(persisted.smtpPass || '').trim();

    if (!nextHost || !nextUser || !nextFromEmail || !nextPass) {
      return res.status(400).json(errorResponse('SMTP host, SMTP user, SMTP password, and sender email are required'));
    }

    const nextSettings = {
      smtpHost: nextHost,
      smtpPort: nextPort,
      smtpUser: nextUser,
      smtpPass: nextPass,
      fromEmail: nextFromEmail,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.email || req.user.userId
    };

    const saved = savePersistedEmailSettings(nextSettings);
    if (!saved) {
      return res.status(500).json(errorResponse('Failed to persist email settings'));
    }

    const status = emailService.loadEmailSettings(nextSettings);
    appendAdminAuditLog('ADMIN_EMAIL_SETTINGS_UPDATED', req, {
      smtpHost: nextHost,
      smtpPort: nextPort,
      smtpUser: nextUser,
      fromEmail: nextFromEmail
    });
    return res.json(successResponse(status, 'Email delivery settings saved successfully'));
  } catch (error) {
    console.error('Update email settings error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/account-requests', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      message,
      role = 'TEACHER'
    } = req.body || {};
    const normalizedRole = normalizeRole(role, 'TEACHER');

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json(errorResponse('First name, last name, email, and password are required'));
    }

    if (String(password).length < 8) {
      return res.status(400).json(errorResponse('Password must be at least 8 characters long'));
    }

    if (!REQUESTABLE_ACCOUNT_ROLES.has(normalizedRole)) {
      return res.status(400).json(errorResponse('Role must be TEACHER, PARENT, or STUDENT'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await dbProvider.userProvider.findByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json(errorResponse('An account with this email already exists. Please use login instead.'));
    }

    const requests = readTeacherAccountRequests();
    const duplicatePending = requests.find((item) => (
      String(item.email || '').trim().toLowerCase() === normalizedEmail &&
      normalizeRole(item.role, 'TEACHER') === normalizedRole &&
      String(item.status || '').toUpperCase() === 'PENDING'
    ));

    if (duplicatePending) {
      return res.status(409).json(errorResponse(`A pending ${normalizedRole.toLowerCase()} request already exists for this email.`));
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const requestEntry = {
      id: `account-req-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : null,
      passwordHash,
      message: message ? String(message).trim() : '',
      role: normalizedRole,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      reviewNote: '',
      credentialDeliveryStatus: null,
      credentialDeliveryAt: null,
      credentialDeliveryMessage: ''
    };

    requests.unshift(requestEntry);
    saveTeacherAccountRequests(requests);

    res.status(201).json(successResponse(requestEntry, `${normalizedRole.charAt(0)}${normalizedRole.slice(1).toLowerCase()} account request submitted successfully`));
  } catch (error) {
    console.error('Account request create error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/account-requests', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const roleQuery = req.query?.role ? normalizeRole(req.query.role, '') : '';
    const requests = readTeacherAccountRequests();
    const filtered = REQUESTABLE_ACCOUNT_ROLES.has(roleQuery)
      ? requests.filter((request) => normalizeRole(request.role, 'TEACHER') === roleQuery)
      : requests;

    res.json(successResponse(filtered, 'Account requests retrieved successfully'));
  } catch (error) {
    console.error('Account request list error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/account-requests/:id', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { id } = req.params;
    const { status, reviewNote = '' } = req.body || {};
    const normalizedStatus = String(status || '').trim().toUpperCase();

    if (!['PENDING', 'APPROVED', 'REJECTED'].includes(normalizedStatus)) {
      return res.status(400).json(errorResponse('Invalid status. Use PENDING, APPROVED, or REJECTED.'));
    }

    const requests = readTeacherAccountRequests();
    const index = requests.findIndex((item) => item.id === id);
    if (index === -1) {
      return res.status(404).json(errorResponse('Account request not found'));
    }

    const currentRequest = requests[index];
    const requestRole = normalizeRole(currentRequest.role, 'TEACHER');
    if (!REQUESTABLE_ACCOUNT_ROLES.has(requestRole)) {
      return res.status(400).json(errorResponse('Invalid request role'));
    }

    let provisionedTeacherId = currentRequest.provisionedTeacherId || null;
    let provisionedAt = currentRequest.provisionedAt || null;
    let credentialDeliveryStatus = currentRequest.credentialDeliveryStatus || null;
    let credentialDeliveryAt = currentRequest.credentialDeliveryAt || null;
    let credentialDeliveryMessage = currentRequest.credentialDeliveryMessage || '';

    if (normalizedStatus === 'APPROVED') {
      const requestEmail = String(currentRequest.email || '').trim().toLowerCase();
      const existingUser = await usersDb.findByEmail(requestEmail);

      if (existingUser && normalizeRole(existingUser.role, '') !== requestRole) {
        return res.status(409).json(errorResponse(`Cannot approve request because this email belongs to a non-${requestRole.toLowerCase()} account.`));
      }

      if (existingUser && normalizeRole(existingUser.role, '') === requestRole) {
        provisionedTeacherId = existingUser.id;
        provisionedAt = provisionedAt || new Date().toISOString();
        credentialDeliveryStatus = credentialDeliveryStatus || 'NOT_REQUIRED';
        credentialDeliveryMessage = credentialDeliveryMessage || 'Account already existed. No new credentials sent.';

        if (requestRole === 'STUDENT') {
          await ensureStudentRecordForUser(existingUser, currentRequest);
        }
      }

      if (!existingUser) {
        const requestPasswordHash = String(currentRequest.passwordHash || '').trim();
        const shouldUseRequestedPassword = Boolean(requestPasswordHash);
        const temporaryPassword = shouldUseRequestedPassword ? null : generateTemporaryPassword();
        const hashedPassword = shouldUseRequestedPassword
          ? requestPasswordHash
          : await bcrypt.hash(temporaryPassword, 10);

        const createdTeacher = await usersDb.create({
          firstName: currentRequest.firstName,
          lastName: currentRequest.lastName,
          email: requestEmail,
          phone: currentRequest.phone || null,
          password: hashedPassword,
          role: requestRole,
          isActive: true,
          isVerified: true
        });

        provisionedTeacherId = createdTeacher.id;
        provisionedAt = new Date().toISOString();
  markTeacherPasswordSetupRequired(createdTeacher.id, false);

        if (requestRole === 'STUDENT') {
          await ensureStudentRecordForUser(createdTeacher, currentRequest);
        }

        try {
          const deliveryResult = await sendProvisioningEmail({
            firstName: currentRequest.firstName,
            email: requestEmail,
            temporaryPassword,
            role: requestRole
          });

          if (deliveryResult?.success) {
            credentialDeliveryStatus = deliveryResult.simulated ? 'SIMULATED' : 'SENT';
            credentialDeliveryMessage = deliveryResult.simulated
              ? 'Email transport is not configured. Credentials were logged to server console.'
              : 'Credentials email sent successfully.';
          } else {
            credentialDeliveryStatus = 'FAILED';
            credentialDeliveryMessage = deliveryResult?.error || 'Credential email failed to send.';
          }
          credentialDeliveryAt = new Date().toISOString();
        } catch (mailError) {
          console.warn('Account provisioning email warning:', mailError?.message || mailError);
          credentialDeliveryStatus = 'FAILED';
          credentialDeliveryMessage = mailError?.message || 'Credential email failed to send.';
          credentialDeliveryAt = new Date().toISOString();
        }
      }
    }

    if (normalizedStatus !== 'APPROVED') {
      credentialDeliveryStatus = null;
      credentialDeliveryAt = null;
      credentialDeliveryMessage = '';
    }

    const updatedRequest = {
      ...currentRequest,
      status: normalizedStatus,
      reviewedAt: new Date().toISOString(),
      reviewedBy: req.user.email || req.user.userId,
      reviewNote: String(reviewNote || '').trim(),
      provisionedTeacherId,
      provisionedAt,
      credentialDeliveryStatus,
      credentialDeliveryAt,
      credentialDeliveryMessage
    };

    requests[index] = updatedRequest;
    saveTeacherAccountRequests(requests);

    appendAdminAuditLog('ACCOUNT_REQUEST_STATUS_UPDATED', req, {
      requestId: id,
      targetRole: requestRole,
      targetEmail: String(currentRequest.email || '').trim().toLowerCase(),
      status: normalizedStatus,
      reviewNote: String(reviewNote || '').trim(),
      credentialDeliveryStatus: updatedRequest.credentialDeliveryStatus || null
    });

    res.json(successResponse(updatedRequest, 'Account request updated successfully'));
  } catch (error) {
    console.error('Account request update error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Profile Routes
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = await dbProvider.userProvider.findById(req.user.userId);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const { password: _, ...safeUser } = user;
    let student = null;

    if (safeUser.role === 'STUDENT') {
      student = await ensureStudentRecordForUser(safeUser);
    }

    res.json(successResponse({ user: safeUser, student }, 'Profile retrieved successfully'));
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    const updates = {};

    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (phone) updates.phone = phone;

    if (Object.keys(updates).length === 0 && !address) {
      return res.status(400).json(errorResponse('No profile fields provided'));
    }

    const user = await dbProvider.userProvider.update(req.user.userId, updates);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    let student = null;
    if (user.role === 'STUDENT') {
      student = await dbProvider.studentProvider.findByUserId(req.user.userId);
      if (student && address) {
        student = await dbProvider.studentProvider.update(student.id, { address });
      }
    }

    const { password: _, ...safeUser } = user;
    res.json(successResponse({ user: safeUser, student }, 'Profile updated successfully'));
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword, revokeOtherSessions = true } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json(errorResponse('Current password and new password are required'));
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json(errorResponse('New password must be at least 8 characters long'));
    }

    if (typeof confirmPassword !== 'undefined' && String(newPassword) !== String(confirmPassword)) {
      return res.status(400).json(errorResponse('New password and confirm password do not match'));
    }

    const user = await usersDb.findById(req.user.userId);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const isCurrentPasswordValid = await bcrypt.compare(String(currentPassword), String(user.password || ''));
    if (!isCurrentPasswordValid) {
      return res.status(400).json(errorResponse('Current password is incorrect'));
    }

    const newPasswordHash = await bcrypt.hash(String(newPassword), 10);
    await usersDb.update(user.id, { password: newPasswordHash });

    if (Boolean(revokeOtherSessions)) {
      revokeUserSessions(user.id);
    }

    appendAdminAuditLog('PASSWORD_CHANGED', req, {
      userId: user.id,
      userRole: normalizeRole(user.role, 'UNKNOWN'),
      revokeOtherSessions: Boolean(revokeOtherSessions)
    });

    return res.json(successResponse({ changed: true }, 'Password changed successfully'));
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/admin/audit-log', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const actionQuery = String(req.query?.action || '').trim().toUpperCase();
    const actorQuery = String(req.query?.actor || '').trim().toLowerCase();
    const fromQuery = String(req.query?.from || '').trim();
    const toQuery = String(req.query?.to || '').trim();
    const limitCandidate = Number(req.query?.limit || 200);
    const limit = Number.isFinite(limitCandidate) ? Math.min(Math.max(limitCandidate, 1), 1000) : 200;

    let logs = readAdminAuditLogs();

    if (actionQuery) {
      logs = logs.filter((entry) => String(entry.action || '').toUpperCase() === actionQuery);
    }

    if (actorQuery) {
      logs = logs.filter((entry) => {
        const actorEmail = String(entry.actorEmail || '').toLowerCase();
        const actorId = String(entry.actorId || '').toLowerCase();
        return actorEmail.includes(actorQuery) || actorId.includes(actorQuery);
      });
    }

    if (fromQuery) {
      const fromTime = new Date(fromQuery).getTime();
      if (Number.isFinite(fromTime)) {
        logs = logs.filter((entry) => new Date(entry.createdAt || 0).getTime() >= fromTime);
      }
    }

    if (toQuery) {
      const toTime = new Date(toQuery).getTime();
      if (Number.isFinite(toTime)) {
        logs = logs.filter((entry) => new Date(entry.createdAt || 0).getTime() <= toTime);
      }
    }

    return res.json(successResponse(logs.slice(0, limit), 'Audit logs retrieved successfully'));
  } catch (error) {
    console.error('Get admin audit log error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/contact-inquiries', async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      relationship,
      inquiryType,
      childName,
      childAge,
      gradeInterest,
      message,
      preferredContactMethod,
      bestTimeToContact
    } = req.body || {};

    if (!fullName || !email || !phone || !inquiryType || !message) {
      return res.status(400).json(errorResponse('Full name, email, phone, inquiry type, and message are required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const inquiries = readJsonArrayFile(CONTACT_INQUIRIES_FILE);

    const inquiry = {
      id: `contact-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      relationship: relationship ? String(relationship).trim() : null,
      inquiryType: String(inquiryType).trim(),
      childName: childName ? String(childName).trim() : null,
      childAge: childAge ? String(childAge).trim() : null,
      gradeInterest: gradeInterest ? String(gradeInterest).trim() : null,
      message: String(message).trim(),
      preferredContactMethod: preferredContactMethod ? String(preferredContactMethod).trim() : null,
      bestTimeToContact: bestTimeToContact ? String(bestTimeToContact).trim() : null,
      status: 'NEW',
      source: 'WEBSITE_CONTACT_FORM',
      createdAt: new Date().toISOString(),
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null
    };

    inquiries.unshift(inquiry);
    const saved = writeJsonArrayFile(CONTACT_INQUIRIES_FILE, inquiries.slice(0, 5000));
    if (!saved) {
      return res.status(500).json(errorResponse('Failed to save contact inquiry'));
    }

    appendAdminAuditLog('CONTACT_INQUIRY_RECEIVED', req, {
      inquiryId: inquiry.id,
      inquiryType: inquiry.inquiryType,
      email: inquiry.email
    });

    return res.status(201).json(successResponse({ id: inquiry.id }, 'Inquiry submitted successfully'));
  } catch (error) {
    console.error('Create contact inquiry error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/admin/contact-inquiries', authenticateToken, async (req, res) => {
  try {
    if (!isPrivilegedRole(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const statusQuery = String(req.query?.status || '').trim().toUpperCase();
    const searchQuery = String(req.query?.search || '').trim().toLowerCase();
    const limitCandidate = Number(req.query?.limit || 500);
    const limit = Number.isFinite(limitCandidate) ? Math.min(Math.max(limitCandidate, 1), 1000) : 500;

    let inquiries = readJsonArrayFile(CONTACT_INQUIRIES_FILE)
      .filter((entry) => entry && typeof entry === 'object')
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (statusQuery) {
      inquiries = inquiries.filter((entry) => String(entry.status || '').toUpperCase() === statusQuery);
    }

    if (searchQuery) {
      inquiries = inquiries.filter((entry) => {
        const fullName = String(entry.fullName || '').toLowerCase();
        const email = String(entry.email || '').toLowerCase();
        const message = String(entry.message || '').toLowerCase();
        return fullName.includes(searchQuery) || email.includes(searchQuery) || message.includes(searchQuery);
      });
    }

    return res.json(successResponse(inquiries.slice(0, limit), 'Contact inquiries retrieved successfully'));
  } catch (error) {
    console.error('Get contact inquiries error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// Application Routes (Public - no authentication required for submission)
app.post('/api/applications', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      grade,
      address,
      guardianName,
      guardianPhone,
      guardianEmail,
      phone,
      email,
      previousSchool,
      emergencyContact,
      medicalInfo,
      // Optional fields
      fatherName,
      motherName,
      fatherOccupation,
      motherOccupation,
      currentGrade,
      academicStrengths,
      hearAboutUs,
      educationalGoals,
      preferredStartDate
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !dateOfBirth || !gender || !grade || !address) {
      return res.status(400).json(errorResponse('Student information is incomplete'));
    }

    if (!guardianName || !guardianPhone || !guardianEmail || !email || !phone) {
      return res.status(400).json(errorResponse('Guardian contact information is required'));
    }

    // Check for duplicate submission (same email within last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const existingApp = await dbProvider.applicationProvider.findByEmail(email);
    const recentApplication = existingApp && new Date(existingApp.submittedAt) > oneHourAgo ? existingApp : null;

    if (recentApplication) {
      return res.status(400).json(errorResponse('An application with this email was already submitted recently. Please check your inbox for confirmation.'));
    }

    // Create application
    const appNumber = await dbProvider.applicationProvider.getNextApplicationNumber();
    const application = {
      id: `app-${Date.now()}`,
      applicationNumber: `FIS${new Date().getFullYear()}${String(appNumber).padStart(4, '0')}`,  
      
      // Student Information
      firstName,
      lastName,
      dateOfBirth,
      gender,
      grade,
      address,
      
      // Guardian Information
      guardianName,
      guardianPhone,
      guardianEmail,
      fatherName: fatherName || guardianName,
      motherName: motherName || '',
      fatherOccupation: fatherOccupation || '',
      motherOccupation: motherOccupation || '',
      
      // Contact Information
      phone,
      email,
      emergencyContact: emergencyContact || phone,
      
      // Educational Background
      previousSchool: previousSchool || 'Not specified',
      currentGrade: currentGrade || '',
      academicStrengths: academicStrengths || '',
      
      // Additional Information
      medicalInfo: medicalInfo || 'None',
      hearAboutUs: hearAboutUs || '',
      educationalGoals: educationalGoals || '',
      preferredStartDate: preferredStartDate || 'Not specified',
      
      // Status and timestamps
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await dbProvider.applicationProvider.create(application);

    console.log(`New application submitted: ${application.applicationNumber} - ${firstName} ${lastName}`);

    // Send confirmation email to parent
    emailService.sendApplicationConfirmation(application).catch(err => 
      console.error('Failed to send confirmation email:', err.message)
    );

    // Send notification email to admin
    emailService.sendAdminNotification(application).catch(err => 
      console.error('Failed to send admin notification:', err.message)
    );

    res.status(201).json(successResponse(application, 'Application submitted successfully! You will be contacted within 48 hours.'));

  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/applications', authenticateToken, async (req, res) => {
  try {
    let userApplications = await dbProvider.applicationProvider.getAll();

    // Regular users only see their own applications
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      userApplications = userApplications.filter(app => app.userId === req.user.userId);
    }

    res.json(successResponse(userApplications, 'Applications retrieved successfully'));

  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Track application status (public - no auth required)
app.get('/api/applications/track', async (req, res) => {
  try {
    const { number, email } = req.query;

    if (!number || !email) {
      return res.status(400).json(errorResponse('Application number and email are required'));
    }

    const normalizedNumber = String(number).trim().toUpperCase();
    const normalizedEmail = String(email).trim().toLowerCase();

    const applications = await dbProvider.applicationProvider.getAll();
    let application = applications.find((app) => (
      String(app.applicationNumber || '').trim().toUpperCase() === normalizedNumber &&
      String(app.guardianEmail || '').trim().toLowerCase() === normalizedEmail
    ));

    if (!application) {
      const students = await studentsDb.getAll();
      const matchedStudent = students.find((student) => (
        String(student.studentNumber || '').trim().toUpperCase() === normalizedNumber &&
        String(student.guardianEmail || '').trim().toLowerCase() === normalizedEmail
      ));

      if (matchedStudent?.applicationNumber) {
        application = applications.find((app) => (
          String(app.applicationNumber || '').trim().toUpperCase() === String(matchedStudent.applicationNumber).trim().toUpperCase() &&
          String(app.guardianEmail || '').trim().toLowerCase() === normalizedEmail
        ));
      }

      if (!application && matchedStudent) {
        application = {
          applicationNumber: matchedStudent.applicationNumber || matchedStudent.studentNumber,
          firstName: matchedStudent.firstName,
          lastName: matchedStudent.lastName,
          grade: matchedStudent.currentGrade,
          status: 'APPROVED',
          submittedAt: matchedStudent.enrollmentDate || matchedStudent.createdAt || new Date().toISOString(),
          reviewedAt: matchedStudent.enrollmentDate || matchedStudent.updatedAt || null
        };
      }
    }

    if (!application) {
      return res.status(404).json(errorResponse('Application not found. Please check your application/student number and guardian email.'));
    }

    // Return limited information for public tracking
    const publicData = {
      applicationNumber: application.applicationNumber,
      firstName: application.firstName,
      lastName: application.lastName,
      grade: application.grade,
      status: application.status,
      submittedAt: application.submittedAt,
      reviewedAt: application.reviewedAt
    };

    res.json(successResponse(publicData, 'Application found'));

  } catch (error) {
    console.error('Track application error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await dbProvider.applicationProvider.findById(id);
    if (!application) {
      return res.status(404).json(errorResponse('Application not found'));
    }

    // Check authorization
    const isOwner = application.userId === req.user.userId;
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    res.json(successResponse(application, 'Application retrieved successfully'));

  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const application = await dbProvider.applicationProvider.findById(id);
    
    if (!application) {
      return res.status(404).json(errorResponse('Application not found'));
    }

    // Check authorization
    const isOwner = application.userId === req.user.userId;
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    // Update application
    const updatedApplication = await dbProvider.applicationProvider.update(id, {
      ...updates,
      updatedAt: new Date().toISOString()
    });

    res.json(successResponse(updatedApplication, 'Application updated successfully'));

  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Update application status (admin only)
app.patch('/api/applications/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Only admins can update status
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Only administrators can update application status'));
    }

    const application = await dbProvider.applicationProvider.findById(id);
    if (!application) {
      return res.status(404).json(errorResponse('Application not found'));
    }

    // Validate status
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json(errorResponse('Invalid status'));
    }

    // Store old status for email notification
    const oldStatus = application.status;

    // Update status
    const updatedApplication = await dbProvider.applicationProvider.update(id, {
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: req.user.email,
      updatedAt: new Date().toISOString()
    });

    // Send status update email to parent if status changed
    if (oldStatus !== status) {
      emailService.sendStatusUpdateNotification(updatedApplication, oldStatus).catch(err => 
        console.error('Failed to send status update email:', err.message)
      );
    }

    res.json(successResponse(updatedApplication, 'Application status updated successfully'));

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Update application notes (admin only)
app.patch('/api/applications/:id/notes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    // Only admins can update notes
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Only administrators can update notes'));
    }

    const application = await dbProvider.applicationProvider.findById(id);
    if (!application) {
      return res.status(404).json(errorResponse('Application not found'));
    }

    // Update notes
    const updatedApplication = await dbProvider.applicationProvider.update(id, {
      notes,
      updatedAt: new Date().toISOString()
    });

    res.json(successResponse(updatedApplication, 'Notes updated successfully'));

  } catch (error) {
    console.error('Update notes error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// STUDENT MANAGEMENT ROUTES
// =====================================================

// Get all students (admin only)
app.get('/api/students', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { grade, status } = req.query;
    
    let students = await studentsDb.getAll();
    
    // Apply filters
    if (grade) {
      students = students.filter(s => s.currentGrade === grade);
    }
    if (status) {
      students = students.filter(s => s.status === status);
    }

    res.json(successResponse(students, 'Students retrieved successfully'));

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student's own record (student portal)
app.get('/api/students/me', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const authUser = await usersDb.findById(req.user.userId);
    if (!authUser) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const student = await ensureStudentRecordForUser(authUser);

    if (!student) {
      return res.status(404).json(errorResponse('Student record not found'));
    }

    res.json(successResponse(normalizeStudentRecord(student), 'Student record retrieved successfully'));

  } catch (error) {
    console.error('Get student record error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student by ID (admin only)
app.get('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { id } = req.params;
    const student = await studentsDb.findById(id);

    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    res.json(successResponse(student, 'Student retrieved successfully'));

  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Enroll student from application (admin only)
app.post('/api/students/enroll/:applicationId', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Only administrators can enroll students'));
    }

    const { applicationId } = req.params;
    const application = await db.findById(applicationId);

    if (!application) {
      return res.status(404).json(errorResponse('Application not found'));
    }

    if (application.status !== 'APPROVED') {
      return res.status(400).json(errorResponse('Only approved applications can be enrolled'));
    }

    if (application.enrolledStudentId) {
      return res.status(400).json(errorResponse('Student is already enrolled.'));
    }

    // Check if already enrolled (defensive checks)
    const existingStudent = dbProvider.DATABASE_TYPE === 'postgresql'
      ? await dbProvider.prisma.student.findFirst({
          where: {
            OR: [
              { applicationNumber: application.applicationNumber },
              { id: application.enrolledStudentId || undefined }
            ]
          }
        })
      : await studentsDb.findByNumber(application.applicationNumber);
    if (existingStudent) {
      return res.status(400).json(errorResponse('Student is already enrolled.'));
    }

    // Generate student number
    const year = new Date().getFullYear();
    const allStudents = await studentsDb.getAll();
    const yearPrefix = `FIS${year}`;
    const studentNumbers = allStudents
      .map(s => s.studentNumber)
      .filter(num => num && num.startsWith(yearPrefix))
      .map(num => parseInt(num.replace(yearPrefix, '')))
      .filter(num => !isNaN(num));
    const maxNumber = studentNumbers.length > 0 ? Math.max(...studentNumbers) : 0;
    const studentNumber = `${yearPrefix}${String(maxNumber + 1).padStart(5, '0')}`;

    let student;
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      student = await dbProvider.prisma.$transaction(async (tx) => {
        const createdStudent = await tx.student.create({
          data: {
            studentNumber,
            firstName: application.firstName,
            lastName: application.lastName,
            dateOfBirth: application.dateOfBirth,
            gender: application.gender,
            address: application.address,
            currentGrade: application.grade,
            guardianName: application.guardianName,
            guardianEmail: application.guardianEmail,
            guardianPhone: application.guardianPhone,
            fatherName: application.fatherName || null,
            motherName: application.motherName || null,
            fatherOccupation: application.fatherOccupation || null,
            motherOccupation: application.motherOccupation || null,
            emergencyContact: application.emergencyContact || null,
            medicalInfo: application.medicalInfo || null,
            previousSchool: application.previousSchool || null,
            applicationNumber: application.applicationNumber,
            enrollmentDate: new Date(),
            status: 'ACTIVE'
          }
        });

        await tx.application.update({
          where: { id: applicationId },
          data: { enrolledStudentId: createdStudent.id }
        });

        return createdStudent;
      });
    } else {
      student = await studentsDb.create({
        studentNumber,
        firstName: application.firstName,
        lastName: application.lastName,
        dateOfBirth: application.dateOfBirth,
        gender: application.gender,
        address: application.address,
        currentGrade: application.grade,
        guardianName: application.guardianName,
        guardianEmail: application.guardianEmail,
        guardianPhone: application.guardianPhone,
        fatherName: application.fatherName || null,
        motherName: application.motherName || null,
        fatherOccupation: application.fatherOccupation || null,
        motherOccupation: application.motherOccupation || null,
        emergencyContact: application.emergencyContact || null,
        medicalInfo: application.medicalInfo || null,
        previousSchool: application.previousSchool || null,
        applicationNumber: application.applicationNumber,
        enrollmentDate: new Date(),
        status: 'ACTIVE'
      });
    }

    console.log(`Student enrolled: ${student.studentNumber} - ${student.firstName} ${student.lastName}`);

    res.status(201).json(successResponse(student, 'Student enrolled successfully'));

  } catch (error) {
    console.error('Enroll student error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Update student (admin only)
app.put('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { id } = req.params;
    const updates = req.body;

    const updatedStudent = await studentsDb.update(id, updates);

    res.json(successResponse(updatedStudent, 'Student updated successfully'));

  } catch (error) {
    console.error('Update student error:', error);
    if (error.message === 'Student not found') {
      return res.status(404).json(errorResponse(error.message));
    }
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/students/:id/assign-class', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can assign student classes'));
    }

    const studentId = String(req.params?.id || '').trim();
    const classId = req.body?.classId ? String(req.body.classId).trim() : null;

    const student = await studentsDb.findById(studentId);
    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    let targetClass = null;
    if (classId) {
      targetClass = await classesDb.findById(classId);
      if (!targetClass) {
        return res.status(404).json(errorResponse('Class not found'));
      }
    }

    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      const existingClasses = await dbProvider.prisma.academicClass.findMany({
        where: { students: { some: { id: studentId } } },
        select: { id: true }
      });

      const existingClassIds = existingClasses.map((entry) => entry.id);
      if (existingClassIds.length > 0) {
        for (const existingClassId of existingClassIds) {
          await dbProvider.prisma.academicClass.update({
            where: { id: existingClassId },
            data: {
              students: {
                disconnect: [{ id: studentId }]
              }
            }
          });
        }
      }

      if (classId) {
        await dbProvider.prisma.academicClass.update({
          where: { id: classId },
          data: {
            students: {
              connect: [{ id: studentId }]
            }
          }
        });
      }

      await studentsDb.update(studentId, {
        currentGrade: targetClass?.grade || student.currentGrade,
        section: targetClass?.section || null
      });

      const updatedStudent = await studentsDb.findById(studentId);
      return res.json(successResponse(updatedStudent, classId ? 'Student assigned to class successfully' : 'Student unassigned from class successfully'));
    }

    const allClasses = await classesDb.getAll();
    for (const classItem of allClasses) {
      const classStudentEntries = Array.isArray(classItem.students) ? classItem.students : [];
      const nextStudents = classStudentEntries.filter((entry) => {
        if (entry && typeof entry === 'object') {
          return String(entry.id || '') !== studentId;
        }
        return String(entry || '') !== studentId;
      });

      if (nextStudents.length !== classStudentEntries.length) {
        await dbProvider.jsonAcademicDb.updateClass(classItem.id, {
          students: nextStudents,
          studentCount: nextStudents.length
        });
      }
    }

    if (classId) {
      const destinationClass = await classesDb.findById(classId);
      const destinationStudents = Array.isArray(destinationClass?.students) ? destinationClass.students : [];
      if (!destinationStudents.some((entry) => String((entry && typeof entry === 'object') ? entry.id : entry || '') === studentId)) {
        await dbProvider.jsonAcademicDb.updateClass(classId, {
          students: [...destinationStudents.map((entry) => (entry && typeof entry === 'object') ? entry.id : entry), studentId],
          studentCount: destinationStudents.length + 1
        });
      }
    }

    const updatedStudent = await studentsDb.update(studentId, {
      currentGrade: targetClass?.grade || student.currentGrade,
      section: targetClass?.section || null,
      classRoom: targetClass ? `${targetClass.grade}-${targetClass.section}` : null
    });

    return res.json(successResponse(updatedStudent, classId ? 'Student assigned to class successfully' : 'Student unassigned from class successfully'));
  } catch (error) {
    console.error('Assign student class error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// Delete student (super admin only)
app.delete('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Only super admins can delete students'));
    }

    const { id } = req.params;
    
    // Check if student exists
    const student = await studentsDb.findById(id);
    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }
    
    // For Prisma, use delete method
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      await dbProvider.prisma.student.delete({ where: { id } });
    } else {
      await dbProvider.jsonStudentsDb.deleteStudent(id);
    }

    res.json(successResponse(null, 'Student deleted successfully'));

  } catch (error) {
    console.error('Delete student error:', error);
    if (error.message === 'Student not found') {
      return res.status(404).json(errorResponse(error.message));
    }
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// ACADEMIC MANAGEMENT ROUTES
// =====================================================

// ===== TEACHERS =====

app.get('/api/teachers', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const users = await usersDb.getAll();
    const teachers = users.filter((user) => user.role === 'TEACHER');
    res.json(successResponse(teachers, 'Teachers retrieved successfully'));
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/teachers', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { firstName, lastName, email, phone, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json(errorResponse('First name, last name, email and password are required'));
    }

    const existing = await usersDb.findByEmail(email.toLowerCase());
    if (existing) {
      return res.status(400).json(errorResponse('A user with this email already exists'));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const teacher = await usersDb.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone: phone || null,
      password: hashedPassword,
      role: 'TEACHER',
      isActive: true,
      isVerified: true
    });

    const { password: _password, ...teacherWithoutPassword } = teacher;
    res.status(201).json(successResponse(teacherWithoutPassword, 'Teacher created successfully'));
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// ===== CLASSES =====

// Get all classes
app.get('/api/classes', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classes = await classesDb.getAll();
    const normalized = classes.map((classItem) => ({
      ...classItem,
      classCode: classItem.name || `${classItem.grade}-${classItem.section}`,
      studentCount: Array.isArray(classItem.students) ? classItem.students.length : 0
    }));
    res.json(successResponse(normalized, 'Classes retrieved successfully'));

  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Create class (admin only)
app.post('/api/classes', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can create classes'));
    }

    const { grade, section, classTeacher, teacherId, capacity } = req.body;

    if (!grade || !section) {
      return res.status(400).json(errorResponse('Grade and section are required'));
    }

    // Create the class name
    const name = `${grade}-${section}`;

    let resolvedTeacherName = classTeacher || null;
    let resolvedTeacherId = teacherId || null;

    if (resolvedTeacherId) {
      const teacherUser = await usersDb.findById(resolvedTeacherId);
      if (!teacherUser || teacherUser.role !== 'TEACHER') {
        return res.status(400).json(errorResponse('Invalid teacherId'));
      }
      resolvedTeacherName = `${teacherUser.firstName} ${teacherUser.lastName}`.trim();
    }

    const newClass = await classesDb.create({
      name,
      grade,
      section,
      classTeacher: resolvedTeacherName,
      teacherId: resolvedTeacherId,
      capacity: capacity || 50
    });

    res.status(201).json(successResponse(newClass, 'Class created successfully'));

  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/classes/:id/assign-teacher', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can assign teachers'));
    }

    const { teacherId } = req.body;
    const classId = req.params.id;

    const classData = await classesDb.findById(classId);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found'));
    }

    let resolvedTeacherName = null;
    let resolvedTeacherId = null;

    if (teacherId) {
      const teacherUser = await usersDb.findById(teacherId);
      if (!teacherUser || teacherUser.role !== 'TEACHER') {
        return res.status(400).json(errorResponse('Invalid teacherId'));
      }
      resolvedTeacherId = teacherUser.id;
      resolvedTeacherName = `${teacherUser.firstName} ${teacherUser.lastName}`.trim();
    }

    let updatedClass;
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      updatedClass = await dbProvider.prisma.academicClass.update({
        where: { id: classId },
        data: {
          teacherId: resolvedTeacherId,
          classTeacher: resolvedTeacherName
        },
        include: {
          students: true,
          teacher: true
        }
      });
    } else {
      updatedClass = await dbProvider.jsonAcademicDb.updateClass(classId, {
        teacherId: resolvedTeacherId,
        classTeacher: resolvedTeacherName
      });
    }

    res.json(successResponse(updatedClass, 'Class teacher assignment updated successfully'));
  } catch (error) {
    console.error('Assign class teacher error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/classes/:id/assign-students', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can assign students'));
    }

    const classId = req.params.id;
    const studentIdsInput = Array.isArray(req.body?.studentIds) ? req.body.studentIds : null;
    if (!studentIdsInput) {
      return res.status(400).json(errorResponse('studentIds must be an array'));
    }

    const classData = await classesDb.findById(classId);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found'));
    }

    const uniqueStudentIds = [...new Set(studentIdsInput.map((value) => String(value || '').trim()).filter(Boolean))];
    const allStudents = await studentsDb.getAll();
    const studentMap = new Map(allStudents.map((student) => [String(student.id), student]));

    const invalidIds = uniqueStudentIds.filter((id) => !studentMap.has(id));
    if (invalidIds.length > 0) {
      return res.status(400).json(errorResponse('One or more studentIds are invalid'));
    }

    let updatedClass;
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      updatedClass = await dbProvider.prisma.academicClass.update({
        where: { id: classId },
        data: {
          students: {
            set: uniqueStudentIds.map((id) => ({ id }))
          }
        },
        include: {
          students: true,
          teacher: true
        }
      });

      if (uniqueStudentIds.length > 0) {
        await dbProvider.prisma.student.updateMany({
          where: { id: { in: uniqueStudentIds } },
          data: {
            currentGrade: classData.grade,
            section: classData.section
          }
        });

        updatedClass = await dbProvider.prisma.academicClass.findUnique({
          where: { id: classId },
          include: {
            students: true,
            teacher: true
          }
        });
      }
    } else {
      await dbProvider.jsonAcademicDb.updateClass(classId, {
        students: uniqueStudentIds,
        studentCount: uniqueStudentIds.length
      });

      for (const studentId of uniqueStudentIds) {
        await studentsDb.update(studentId, {
          currentGrade: classData.grade,
          section: classData.section,
          classRoom: `${classData.grade}-${classData.section}`
        });
      }

      const refreshedClass = await classesDb.findById(classId);
      const classStudentIds = Array.isArray(refreshedClass?.students) ? refreshedClass.students : [];
      const classStudents = classStudentIds
        .map((entry) => {
          if (entry && typeof entry === 'object' && entry.id) {
            return entry;
          }
          return studentMap.get(String(entry || '')) || null;
        })
        .filter(Boolean);

      updatedClass = {
        ...refreshedClass,
        students: classStudents,
        studentCount: classStudents.length
      };
    }

    return res.json(successResponse({
      ...updatedClass,
      classCode: updatedClass.name || `${updatedClass.grade}-${updatedClass.section}`,
      studentCount: Array.isArray(updatedClass.students) ? updatedClass.students.length : uniqueStudentIds.length
    }, 'Class student assignment updated successfully'));
  } catch (error) {
    console.error('Assign class students error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/classes/backfill-teacher-ids', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can run class backfill'));
    }

    const normalizeName = (value) => String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const teachers = (await usersDb.getAll()).filter((user) => user.role === 'TEACHER');
    const classes = await classesDb.getAll();

    const teacherLookups = teachers.map((teacher) => {
      const firstName = normalizeName(teacher.firstName);
      const lastName = normalizeName(teacher.lastName);
      const fullName = normalizeName(`${teacher.firstName || ''} ${teacher.lastName || ''}`);
      return {
        id: teacher.id,
        firstName,
        lastName,
        fullName
      };
    });

    const updated = [];
    const skipped = [];

    for (const classItem of classes) {
      if (classItem.teacherId) {
        skipped.push({ classId: classItem.id, reason: 'already-assigned' });
        continue;
      }

      const classTeacherName = normalizeName(classItem.classTeacher);
      if (!classTeacherName) {
        skipped.push({ classId: classItem.id, reason: 'no-classTeacher-name' });
        continue;
      }

      const matches = teacherLookups.filter((teacher) => {
        if (!teacher.fullName) return false;
        if (classTeacherName === teacher.fullName) return true;
        if (classTeacherName === teacher.firstName) return true;
        if (classTeacherName === teacher.lastName) return true;
        if (classTeacherName.includes(teacher.fullName) || teacher.fullName.includes(classTeacherName)) return true;
        return false;
      });

      if (matches.length !== 1) {
        skipped.push({
          classId: classItem.id,
          reason: matches.length === 0 ? 'no-teacher-match' : 'ambiguous-teacher-match',
          classTeacher: classItem.classTeacher
        });
        continue;
      }

      const targetTeacher = matches[0];
      if (dbProvider.DATABASE_TYPE === 'postgresql') {
        await dbProvider.prisma.academicClass.update({
          where: { id: classItem.id },
          data: { teacherId: targetTeacher.id }
        });
      } else {
        await dbProvider.jsonAcademicDb.updateClass(classItem.id, { teacherId: targetTeacher.id });
      }

      updated.push({
        classId: classItem.id,
        classCode: classItem.name || `${classItem.grade}-${classItem.section}`,
        teacherId: targetTeacher.id,
        classTeacher: classItem.classTeacher
      });
    }

    res.json(successResponse({
      totalClasses: classes.length,
      updatedCount: updated.length,
      skippedCount: skipped.length,
      updated,
      skipped
    }, 'Class teacherId backfill completed'));
  } catch (error) {
    console.error('Backfill class teacherIds error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classData = await classesDb.findById(req.params.id);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found'));
    }

    res.json(successResponse({
      ...classData,
      classCode: classData.name || `${classData.grade}-${classData.section}`,
      studentCount: Array.isArray(classData.students) ? classData.students.length : 0
    }, 'Class retrieved successfully'));
  } catch (error) {
    console.error('Get class by id error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/classes/:id/students', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classData = await classesDb.findById(req.params.id);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found'));
    }

    let students = classData.students || [];
    if (students.length > 0 && typeof students[0] !== 'object') {
      const allStudents = await studentsDb.getAll();
      const studentMap = new Map(allStudents.map((student) => [String(student.id), student]));
      students = students
        .map((studentId) => studentMap.get(String(studentId || '')) || null)
        .filter(Boolean);
    }

    res.json(successResponse(students, 'Class students retrieved successfully'));
  } catch (error) {
    console.error('Get class students error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// ===== ATTENDANCE =====

// Record attendance
app.post('/api/attendance', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, studentId, date, status, remarks } = req.body;

    if (!classId || !studentId || !date || !status) {
      return res.status(400).json(errorResponse('Required fields missing'));
    }

    const validStatuses = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json(errorResponse('Invalid attendance status'));
    }

    const record = await dbProvider.attendanceProvider.upsert({
      classId,
      studentId,
      date,
      status,
      remarks: remarks || null,
      recordedBy: req.user.email
    });

    res.status(201).json(successResponse(record, 'Attendance recorded successfully'));

  } catch (error) {
    console.error('Record attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student attendance
app.get('/api/attendance/student/:studentId/:classId', authenticateToken, async (req, res) => {
  try {
    const { studentId, classId } = req.params;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }
    
    const records = await dbProvider.attendanceProvider.findByStudent(studentId, classId);

    const stats = calculateAttendanceStats(records);

    res.json(successResponse({ stats, records }, 'Attendance retrieved successfully'));

  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student attendance (class optional)
app.get('/api/attendance/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { classId } = req.query;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    const records = await dbProvider.attendanceProvider.findByStudent(studentId, classId || null);
    const stats = calculateAttendanceStats(records);

    res.json(successResponse({ stats, records }, 'Attendance retrieved successfully'));

  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get class attendance by date
app.get('/api/attendance/class/:classId/date/:date', authenticateToken, async (req, res) => {
  try {
    const { classId, date } = req.params;
    
    const records = await attendanceDb.findByClassAndDate(classId, date);

    res.json(successResponse(records, 'Class attendance retrieved successfully'));

  } catch (error) {
    console.error('Get class attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// ===== GRADES =====

// Record grade
app.post('/api/grades', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { studentId, classId, subject, term, year, firstAssessment, secondAssessment, exam } = req.body;

    if (!studentId || !classId || !subject || !term || !year) {
      return res.status(400).json(errorResponse('Required fields missing'));
    }

    const first = parseFloat(firstAssessment) || 0;
    const second = parseFloat(secondAssessment) || 0;
    const examScore = parseFloat(exam) || 0;
    const totalScore = first + second + examScore;
    
    let grade, gpa;
    if (totalScore >= 70) { grade = 'A'; gpa = 4.0; }
    else if (totalScore >= 60) { grade = 'B'; gpa = 3.0; }
    else if (totalScore >= 50) { grade = 'C'; gpa = 2.0; }
    else if (totalScore >= 40) { grade = 'D'; gpa = 1.0; }
    else { grade = 'F'; gpa = 0.0; }

    const gradeRecord = await dbProvider.gradeProvider.create({
      studentId,
      classId,
      subject,
      term,
      year: parseInt(year),
      firstAssessment: first,
      secondAssessment: second,
      exam: examScore,
      totalScore,
      grade,
      gpa,
      recordedBy: req.user.email
    });

    res.status(201).json(successResponse(gradeRecord, 'Grade recorded successfully'));

  } catch (error) {
    console.error('Record grade error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student grades
app.get('/api/grades/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { term, year } = req.query;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    // Make term and year optional
    const grades = await dbProvider.gradeProvider.findByStudent(studentId, term || null, year || null);
    
    // Calculate GPA
    let gpa = 0;
    if (grades.length > 0) {
      const totalGPA = grades.reduce((sum, g) => sum + g.gpa, 0);
      gpa = parseFloat((totalGPA / grades.length).toFixed(2));
    }

    const normalizedGrades = grades.map((grade) => ({
      ...grade,
      total: Number(grade.totalScore || 0),
      gradePoint: Number(grade.gpa || 0)
    }));

    res.json(successResponse({ grades: normalizedGrades, gpa }, 'Student grades retrieved successfully'));

  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get class grades for subject
app.get('/api/grades/class/:classId/:subject', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, subject } = req.params;
    const { term, year } = req.query;

    if (!term || !year) {
      return res.status(400).json(errorResponse('Term and year are required'));
    }

    const allGrades = await dbProvider.gradeProvider.getAll();
    const grades = allGrades.filter((grade) =>
      grade.classId === classId &&
      grade.subject === subject &&
      grade.term === term &&
      grade.year === parseInt(year)
    );

    res.json(successResponse(grades, 'Class grades retrieved successfully'));

  } catch (error) {
    console.error('Get class grades error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Generate report card
app.get('/api/reportcard/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { term, year } = req.query;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    const reportCard = await buildReportCard(studentId, term, year);
    if (!reportCard) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    res.json(successResponse(reportCard, 'Report card generated successfully'));

  } catch (error) {
    console.error('Generate report card error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/reportcard/:studentId/pdf', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { term, year } = req.query;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    const reportCard = await buildReportCard(studentId, term, year);
    if (!reportCard) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    const filename = `report-card-${reportCard.student.studentNumber}-${reportCard.term}-${reportCard.year}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);

    doc.fontSize(18).text('Fourier International School', { align: 'center' });
    doc.moveDown(0.2);
    doc.fontSize(14).text('Student Report Card', { align: 'center' });
    doc.moveDown();

    doc.fontSize(11).text(`Student: ${reportCard.student.firstName} ${reportCard.student.lastName}`);
    doc.text(`Student Number: ${reportCard.student.studentNumber}`);
    doc.text(`Term/Year: ${reportCard.term} ${reportCard.year}`);
    doc.text(`GPA: ${reportCard.gpa.toFixed(2)}`);
    doc.text(`Position: ${reportCard.position || 'N/A'} / ${reportCard.totalStudents || 'N/A'}`);
    doc.text(`Attendance: ${reportCard.attendancePercentage}%`);
    doc.moveDown();

    doc.fontSize(12).text('Subject Performance', { underline: true });
    doc.moveDown(0.5);

    if (reportCard.grades.length === 0) {
      doc.fontSize(10).text('No grades available for selected term/year.');
    } else {
      reportCard.grades.forEach((grade) => {
        doc.fontSize(10).text(
          `${grade.subject}: ${grade.firstAssessment}/${grade.secondAssessment}/${grade.exam} | ` +
          `Total ${grade.totalScore} | Grade ${grade.grade} | GPA ${grade.gpa.toFixed(2)}`
        );
      });
    }

    doc.moveDown();
    doc.fontSize(9).text(`Generated: ${new Date(reportCard.generatedAt).toLocaleString()}`);
    doc.end();

  } catch (error) {
    console.error('Generate report card PDF error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// FEES & PAYMENT MANAGEMENT ROUTES
// =====================================================

// Get all fees
app.get('/api/fees', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { term, year } = req.query;
    
    const fees = await feesDb.findByTerm(term || null, year || null);

    res.json(successResponse(fees, 'Fees retrieved successfully'));

  } catch (error) {
    console.error('Get fees error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Create fee (admin only)
app.post('/api/fees', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can create fees'));
    }

    const { name, amount, category, term, year } = req.body;

    if (!name || !amount || !category) {
      return res.status(400).json(errorResponse('Name, amount, and category are required'));
    }

    const newFee = await feesDb.create({
      name,
      amount: parseFloat(amount),
      category,
      term: term || 'TERM1',
      year: year || new Date().getFullYear()
    });

    res.status(201).json(successResponse(newFee, 'Fee created successfully'));

  } catch (error) {
    console.error('Create fee error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get all invoices (admin only)
app.get('/api/invoices', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const invoices = await invoicesDb.getAll();
    res.json(successResponse(invoices, 'Invoices retrieved successfully'));

  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Create invoice for student (admin only)
app.post('/api/invoices', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can create invoices'));
    }

    const { studentId, feeIds, term, year, dueDate, notes } = req.body;

    if (!studentId || !Array.isArray(feeIds) || feeIds.length === 0) {
      return res.status(400).json(errorResponse('Please select student and at least one fee'));
    }

    const student = await studentsDb.findById(studentId);
    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    const selectedTerm = term || 'TERM1';
    const selectedYear = parseInt(year || new Date().getFullYear());

    let selectedFees;
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      selectedFees = await dbProvider.prisma.fee.findMany({
        where: {
          id: { in: feeIds },
          term: selectedTerm,
          year: selectedYear
        }
      });
    } else {
      const allFees = await feesDb.getAll();
      selectedFees = allFees.filter((fee) => feeIds.includes(fee.id));
    }

    if (!selectedFees || selectedFees.length === 0) {
      return res.status(400).json(errorResponse('No fees available for this period'));
    }

    const totalAmount = selectedFees.reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

    const invoiceCount = dbProvider.DATABASE_TYPE === 'postgresql'
      ? await dbProvider.prisma.invoice.count()
      : (await invoicesDb.getAll()).length;

    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(invoiceCount + 1).padStart(5, '0')}`;

    let invoice;
    if (dbProvider.DATABASE_TYPE === 'postgresql') {
      invoice = await dbProvider.prisma.invoice.create({
        data: {
          invoiceNumber,
          studentId,
          studentName: `${student.firstName} ${student.lastName}`,
          studentNumber: student.studentNumber,
          class: student.currentGrade,
          totalAmount,
          amountPaid: 0,
          balanceDue: totalAmount,
          status: 'PENDING',
          term: selectedTerm,
          year: selectedYear,
          dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          createdBy: req.user.email,
          notes: notes || null,
          fees: {
            create: selectedFees.map((fee) => ({ feeId: fee.id }))
          }
        },
        include: {
          fees: {
            include: { fee: true }
          }
        }
      });
    } else {
      invoice = await invoicesDb.create({
        invoiceNumber,
        studentId,
        studentName: `${student.firstName} ${student.lastName}`,
        studentNumber: student.studentNumber,
        class: student.currentGrade,
        totalAmount,
        amountPaid: 0,
        balanceDue: totalAmount,
        status: 'PENDING',
        term: selectedTerm,
        year: selectedYear,
        dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdBy: req.user.email,
        notes: notes || null,
        feeIds
      });
    }

    res.status(201).json(successResponse(invoice, 'Invoice created successfully'));

  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student invoices
app.get('/api/invoices/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }
    
    const invoices = await dbProvider.invoiceProvider.findByStudent(studentId);
    res.json(successResponse(invoices, 'Student invoices retrieved successfully'));

  } catch (error) {
    console.error('Get student invoices error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Update invoice status (admin only)
app.patch('/api/invoices/:invoiceId/status', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { invoiceId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json(errorResponse('Status is required'));
    }

    const invoice = await invoicesDb.update(invoiceId, { status });
    res.json(successResponse(invoice, 'Invoice status updated successfully'));

  } catch (error) {
    console.error('Update invoice status error:', error);
    if (error.message === 'Invoice not found') {
      return res.status(404).json(errorResponse(error.message));
    }
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Record payment (admin only)
app.post('/api/payments', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Only administrators can record payments'));
    }

    const { invoiceId, studentId, studentName, amount, paymentMethod, referenceNumber, paymentDate, notes } = req.body;

    if (!invoiceId || !amount || !paymentMethod) {
      return res.status(400).json(errorResponse('Required fields missing'));
    }

    const invoice = await invoicesDb.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json(errorResponse('Invoice not found'));
    }

    const paymentAmount = parseFloat(amount);
    if (paymentAmount <= 0) {
      return res.status(400).json(errorResponse('Amount must be greater than zero'));
    }

    if (paymentAmount > Number(invoice.balanceDue || 0)) {
      return res.status(400).json(errorResponse('Payment amount cannot exceed invoice balance'));
    }

    const receiptCount = dbProvider.DATABASE_TYPE === 'postgresql'
      ? await dbProvider.prisma.payment.count()
      : (await paymentsDb.getAll()).length;
    const receiptNumber = `RCP-${new Date().getFullYear()}-${String(receiptCount + 1).padStart(6, '0')}`;

    const payment = await paymentsDb.create({
      receiptNumber,
      invoiceId,
      studentId: studentId || invoice.studentId,
      studentName: studentName || invoice.studentName,
      amount: paymentAmount,
      paymentMethod,
      referenceNumber: referenceNumber || null,
      paymentDate: paymentDate || new Date().toISOString().split('T')[0],
      status: 'COMPLETED',
      recordedBy: req.user.email,
      notes: notes || null
    });

    const newAmountPaid = Number(invoice.amountPaid || 0) + paymentAmount;
    const newBalance = Number(invoice.totalAmount || 0) - newAmountPaid;
    const newStatus = newBalance <= 0 ? 'PAID' : (newAmountPaid > 0 ? 'PARTIAL' : 'PENDING');

    await invoicesDb.update(invoiceId, {
      amountPaid: newAmountPaid,
      balanceDue: newBalance,
      status: newStatus
    });

    res.status(201).json(successResponse(payment, 'Payment recorded successfully'));

  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student payments
app.get('/api/payments/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }
    
    const payments = await dbProvider.paymentProvider.findByStudent(studentId);
    res.json(successResponse(payments, 'Student payments retrieved successfully'));

  } catch (error) {
    console.error('Get student payments error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get invoice payments
app.get('/api/payments/invoice/:invoiceId', authenticateToken, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    
    const payments = await paymentsDb.findByInvoice(invoiceId);
    res.json(successResponse(payments, 'Invoice payments retrieved successfully'));

  } catch (error) {
    console.error('Get invoice payments error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Generate receipt
app.get('/api/receipts/:paymentId', authenticateToken, async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await paymentsDb.findById(paymentId);
    if (!payment) {
      return res.status(404).json(errorResponse('Payment not found'));
    }

    const invoice = await invoicesDb.findById(payment.invoiceId);
    const receipt = {
      payment,
      invoice,
      generatedAt: new Date().toISOString()
    };
    res.json(successResponse(receipt, 'Receipt generated successfully'));

  } catch (error) {
    console.error('Generate receipt error:', error);
    if (error.message === 'Payment not found') {
      return res.status(404).json(errorResponse(error.message));
    }
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get student statement
app.get('/api/statement/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const [invoices, payments] = await Promise.all([
      invoicesDb.findByStudent(studentId),
      paymentsDb.findByStudent(studentId)
    ]);

    const totalInvoiced = invoices.reduce((sum, invoice) => sum + Number(invoice.totalAmount || 0), 0);
    const totalPaid = invoices.reduce((sum, invoice) => sum + Number(invoice.amountPaid || 0), 0);
    const rawBalance = totalInvoiced - totalPaid;
    const totalBalance = rawBalance > 0 ? rawBalance : 0;

    let paymentStatus = 'UNPAID';
    if (totalInvoiced <= 0) {
      paymentStatus = 'NOT_BILLED';
    } else if (totalBalance <= 0) {
      paymentStatus = 'FULLY_PAID';
    } else if (totalPaid > 0) {
      paymentStatus = 'PARTIALLY_PAID';
    }

    const statement = {
      studentId,
      totalInvoiced,
      totalPaid,
      totalBalance,
      paymentStatus,
      invoiceCount: invoices.length,
      paymentCount: payments.length,
      invoices,
      payments,
      statement: invoices.map((invoice) => ({
        description: `${invoice.term} ${invoice.year} Invoice (${invoice.invoiceNumber})`,
        date: invoice.createdAt,
        amount: Number(invoice.totalAmount || 0),
        paid: Number(invoice.amountPaid || 0),
        balance: Number(invoice.balanceDue || 0),
        status: invoice.status
      }))
    };
    res.json(successResponse(statement, 'Student statement retrieved successfully'));

  } catch (error) {
    console.error('Get student statement error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get fee analytics (admin only)
app.get('/api/analytics/fees', authenticateToken, async (req, res) => {
  try {
    if (!['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const [fees, invoices, payments] = await Promise.all([
      feesDb.getAll(),
      invoicesDb.getAll(),
      paymentsDb.getAll()
    ]);

    const analytics = {
      totalFees: fees.length,
      totalInvoices: invoices.length,
      totalPayments: payments.length,
      totalInvoiced: invoices.reduce((sum, invoice) => sum + Number(invoice.totalAmount || 0), 0),
      totalCollected: payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
    };
    res.json(successResponse(analytics, 'Fee analytics retrieved successfully'));

  } catch (error) {
    console.error('Get fee analytics error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// STUDENT PORTAL ROUTES
// =====================================================

// Update student's own profile (limited fields)
app.patch('/api/students/profile', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { phone, address } = req.body;
    
    const student = await studentsDb.findByUserId(req.user.userId);

    if (!student) {
      return res.status(404).json(errorResponse('Student record not found'));
    }

    const updates = {};
    if (phone) updates.guardianPhone = phone;
    if (address) updates.address = address;

    const updatedStudent = await studentsDb.update(student.id, updates);
    res.json(successResponse(updatedStudent, 'Profile updated successfully'));

  } catch (error) {
    console.error('Update student profile error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Student documents
app.get('/api/documents/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);

    if (!isAdmin && req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    const documents = await documentsDb.listByStudent(studentId);
    const payload = documents.map((doc) => ({
      id: doc.id,
      studentId: doc.studentId,
      title: doc.title,
      type: doc.type,
      originalName: doc.originalName,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      size: doc.size,
      createdAt: doc.createdAt,
      uploadedBy: doc.uploadedBy,
      downloadUrl: `/api/documents/${doc.id}/download`
    }));

    res.json(successResponse(payload, 'Documents retrieved successfully'));
  } catch (error) {
    console.error('Get student documents error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/documents/upload', authenticateToken, (req, res, next) => {
  documentsUpload.single('file')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json(errorResponse('File too large. Max size is 5MB.'));
      }
      return res.status(400).json(errorResponse(error.message));
    }

    if (error) {
      return res.status(400).json(errorResponse(error.message || 'Invalid document upload request'));
    }

    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(errorResponse('Document file is required'));
    }

    let { studentId, title, type } = req.body;

    if (req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent) {
        return res.status(404).json(errorResponse('Student record not found'));
      }
      studentId = ownStudent.id;
    } else if (!studentId) {
      return res.status(400).json(errorResponse('studentId is required'));
    }

    const student = await studentsDb.findById(studentId);
    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    const metadata = await documentsDb.create({
      studentId,
      title: title || req.file.originalname,
      type: type || req.file.mimetype,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      uploadedBy: req.user.email
    });

    res.status(201).json(successResponse({
      ...metadata,
      downloadUrl: `/api/documents/${metadata.id}/download`
    }, 'Document uploaded successfully'));
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/documents/:documentId/download', authenticateToken, async (req, res) => {
  try {
    const { documentId } = req.params;
    const document = await documentsDb.findById(documentId);

    if (!document) {
      return res.status(404).json(errorResponse('Document not found'));
    }

    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'TEACHER'].includes(req.user.role);
    if (!isAdmin && req.user.role === 'STUDENT') {
      const ownStudent = await getStudentFromAuth(req);
      if (!ownStudent || ownStudent.id !== document.studentId) {
        return res.status(403).json(errorResponse('Access denied'));
      }
    }

    if (!fs.existsSync(document.path)) {
      return res.status(404).json(errorResponse('Document file not found'));
    }

    res.download(document.path, document.originalName);
  } catch (error) {
    console.error('Download document error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Assignments & announcements
function canReadSchoolPosts(role) {
  const normalizedRole = normalizeRole(role, '');
  return normalizedRole === 'TEACHER' || normalizedRole === 'STUDENT' || normalizedRole === 'PARENT' || ADMIN_ROLES.has(normalizedRole);
}

function sanitizeAssignmentForRole(assignment, role, options = {}) {
  const normalizedRole = normalizeRole(role, '');
  const allSubmissions = Array.isArray(assignment?.submissions) ? assignment.submissions : [];

  if (normalizedRole === 'TEACHER' || ADMIN_ROLES.has(normalizedRole)) {
    return {
      ...assignment,
      submissions: allSubmissions
    };
  }

  if (normalizedRole === 'STUDENT') {
    return {
      ...assignment,
      submissions: allSubmissions.filter((item) => String(item.studentId || '') === String(options.studentId || ''))
    };
  }

  if (normalizedRole === 'PARENT') {
    const linkedStudentIds = new Set(options.linkedStudentIds || []);
    return {
      ...assignment,
      submissions: allSubmissions.filter((item) => linkedStudentIds.has(String(item.studentId || '')))
    };
  }

  return {
    ...assignment,
    submissions: []
  };
}

app.get('/api/assignments', authenticateToken, async (req, res) => {
  try {
    if (!canReadSchoolPosts(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const assignments = await schoolPostsDb.listAssignments();
    const normalizedRole = normalizeRole(req.user.role, '');

    if (normalizedRole === 'STUDENT') {
      const student = await getStudentFromAuth(req);
      const payload = assignments.map((item) => sanitizeAssignmentForRole(item, normalizedRole, { studentId: student?.id }));
      return res.json(successResponse(payload, 'Assignments retrieved successfully'));
    }

    if (normalizedRole === 'PARENT') {
      const parent = await getParentUserFromAuth(req);
      if (!parent) {
        return res.status(404).json(errorResponse('Parent account not found'));
      }

      const relationships = await getParentActiveRelationships(parent.id);
      const linkedStudentIds = relationships.map((rel) => String(rel.studentId || rel.student?.id || ''));
      const payload = assignments.map((item) => sanitizeAssignmentForRole(item, normalizedRole, { linkedStudentIds }));
      return res.json(successResponse(payload, 'Assignments retrieved successfully'));
    }

    const payload = assignments.map((item) => sanitizeAssignmentForRole(item, normalizedRole));
    return res.json(successResponse(payload, 'Assignments retrieved successfully'));
  } catch (error) {
    console.error('Get assignments error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/assignments', authenticateToken, (req, res, next) => {
  assignmentUpload.single('file')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json(errorResponse('File too large. Max size is 10MB.'));
      }

      return res.status(400).json(errorResponse(error.message));
    }

    if (error) {
      return res.status(400).json(errorResponse(error.message || 'Invalid assignment upload request'));
    }

    return next();
  });
}, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can create assignments'));
    }

    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const className = String(req.body?.className || '').trim();
    const dueDateInput = String(req.body?.dueDate || '').trim();

    if (!title) {
      return res.status(400).json(errorResponse('Assignment title is required'));
    }

    const dueDate = dueDateInput ? new Date(dueDateInput) : null;
    if (dueDateInput && Number.isNaN(dueDate?.getTime?.())) {
      return res.status(400).json(errorResponse('Invalid due date'));
    }

    const created = await schoolPostsDb.createAssignment({
      title,
      description,
      subject,
      className,
      dueDate: dueDate ? dueDate.toISOString() : null,
      attachmentUrl: req.file ? `/uploads/assignments/${req.file.filename}` : null,
      attachmentName: req.file?.originalname || null,
      attachmentMimeType: req.file?.mimetype || null,
      attachmentSize: req.file?.size || null,
      createdById: req.user.userId,
      createdByName: req.user.email,
      createdByEmail: req.user.email
    });

    return res.status(201).json(successResponse(created, 'Assignment created successfully'));
  } catch (error) {
    console.error('Create assignment error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/assignments/:id', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can edit assignments'));
    }

    const { id } = req.params;
    const existing = await schoolPostsDb.findAssignmentById(id);
    if (!existing) {
      return res.status(404).json(errorResponse('Assignment not found'));
    }

    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const className = String(req.body?.className || '').trim();
    const dueDateInput = String(req.body?.dueDate || '').trim();

    if (!title) {
      return res.status(400).json(errorResponse('Assignment title is required'));
    }

    let dueDate = null;
    if (dueDateInput) {
      const parsedDueDate = new Date(dueDateInput);
      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json(errorResponse('Invalid due date'));
      }
      dueDate = parsedDueDate.toISOString();
    }

    const updated = await schoolPostsDb.updateAssignment(id, {
      title,
      description,
      subject,
      className,
      dueDate
    });

    return res.json(successResponse(updated, 'Assignment updated successfully'));
  } catch (error) {
    console.error('Update assignment error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.delete('/api/assignments/:id', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can delete assignments'));
    }

    const { id } = req.params;
    const removed = await schoolPostsDb.deleteAssignment(id);
    if (!removed) {
      return res.status(404).json(errorResponse('Assignment not found'));
    }

    const attachmentUrl = String(removed.attachmentUrl || '').trim();
    if (attachmentUrl && attachmentUrl.startsWith('/uploads/assignments/')) {
      const fileName = attachmentUrl.split('/').pop();
      if (fileName) {
        const filePath = path.join(ASSIGNMENT_UPLOAD_DIR, fileName);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    const submissions = Array.isArray(removed.submissions) ? removed.submissions : [];
    submissions.forEach((submission) => {
      const submissionAttachmentUrl = String(submission?.attachmentUrl || '').trim();
      if (!submissionAttachmentUrl.startsWith('/uploads/assignment-submissions/')) {
        return;
      }

      const fileName = submissionAttachmentUrl.split('/').pop();
      if (!fileName) {
        return;
      }

      const filePath = path.join(ASSIGNMENT_SUBMISSION_UPLOAD_DIR, fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    return res.json(successResponse({ id }, 'Assignment deleted successfully'));
  } catch (error) {
    console.error('Delete assignment error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/assignments/:id/submissions', authenticateToken, (req, res, next) => {
  assignmentSubmissionUpload.single('file')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json(errorResponse('File too large. Max size is 10MB.'));
      }

      return res.status(400).json(errorResponse(error.message));
    }

    if (error) {
      return res.status(400).json(errorResponse(error.message || 'Invalid submission upload request'));
    }

    return next();
  });
}, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'STUDENT') {
      return res.status(403).json(errorResponse('Only students can submit assignments'));
    }

    const assignmentId = String(req.params?.id || '').trim();
    const assignment = await schoolPostsDb.findAssignmentById(assignmentId);
    if (!assignment) {
      return res.status(404).json(errorResponse('Assignment not found'));
    }

    const student = await getStudentFromAuth(req);
    if (!student) {
      return res.status(404).json(errorResponse('Student profile not found'));
    }

    const submissionText = String(req.body?.submissionText || '').trim();
    if (!submissionText && !req.file) {
      return res.status(400).json(errorResponse('Submission text or file is required'));
    }

    const updatedAssignment = await schoolPostsDb.upsertAssignmentSubmission(assignmentId, student.id, {
      studentId: student.id,
      studentName: `${student.firstName || ''} ${student.lastName || ''}`.trim(),
      studentNumber: student.studentNumber || null,
      submissionText,
      attachmentUrl: req.file ? `/uploads/assignment-submissions/${req.file.filename}` : undefined,
      attachmentName: req.file?.originalname || undefined,
      attachmentMimeType: req.file?.mimetype || undefined,
      attachmentSize: req.file?.size || undefined,
      status: 'SUBMITTED',
      score: null,
      feedback: null,
      reviewedById: null,
      reviewedByName: null,
      reviewedAt: null
    });

    const payload = sanitizeAssignmentForRole(updatedAssignment, 'STUDENT', { studentId: student.id });
    return res.status(201).json(successResponse(payload, 'Assignment submitted successfully'));
  } catch (error) {
    console.error('Create assignment submission error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/assignments/:assignmentId/submissions/:submissionId', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can review submissions'));
    }

    const assignmentId = String(req.params?.assignmentId || '').trim();
    const submissionId = String(req.params?.submissionId || '').trim();
    const status = String(req.body?.status || '').trim().toUpperCase();
    const feedback = String(req.body?.feedback || '').trim();
    const scoreRaw = req.body?.score;

    const allowedStatuses = new Set(['SUBMITTED', 'REVIEWED', 'APPROVED', 'REJECTED']);
    if (status && !allowedStatuses.has(status)) {
      return res.status(400).json(errorResponse('Invalid submission status'));
    }

    let score = null;
    if (scoreRaw !== undefined && scoreRaw !== null && String(scoreRaw).trim() !== '') {
      score = Number(scoreRaw);
      if (!Number.isFinite(score) || score < 0 || score > 100) {
        return res.status(400).json(errorResponse('Score must be between 0 and 100'));
      }
    }

    const updated = await schoolPostsDb.updateAssignmentSubmission(assignmentId, submissionId, {
      status: status || 'REVIEWED',
      feedback,
      score,
      reviewedById: req.user.userId,
      reviewedByName: req.user.email,
      reviewedAt: new Date().toISOString()
    });

    if (!updated) {
      return res.status(404).json(errorResponse('Submission not found'));
    }

    return res.json(successResponse(updated.submission, 'Submission reviewed successfully'));
  } catch (error) {
    console.error('Review assignment submission error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/announcements', authenticateToken, async (req, res) => {
  try {
    if (!canReadSchoolPosts(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const announcements = await schoolPostsDb.listAnnouncements();
    return res.json(successResponse(announcements, 'Announcements retrieved successfully'));
  } catch (error) {
    console.error('Get announcements error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/announcements', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can create announcements'));
    }

    const title = String(req.body?.title || '').trim();
    const message = String(req.body?.message || req.body?.body || '').trim();

    if (!title || !message) {
      return res.status(400).json(errorResponse('Announcement title and message are required'));
    }

    const created = await schoolPostsDb.createAnnouncement({
      title,
      message,
      createdById: req.user.userId,
      createdByName: req.user.email,
      createdByEmail: req.user.email
    });

    return res.status(201).json(successResponse(created, 'Announcement created successfully'));
  } catch (error) {
    console.error('Create announcement error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/announcements/:id', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can edit announcements'));
    }

    const { id } = req.params;
    const existing = await schoolPostsDb.findAnnouncementById(id);
    if (!existing) {
      return res.status(404).json(errorResponse('Announcement not found'));
    }

    const title = String(req.body?.title || '').trim();
    const message = String(req.body?.message || req.body?.body || '').trim();

    if (!title || !message) {
      return res.status(400).json(errorResponse('Announcement title and message are required'));
    }

    const updated = await schoolPostsDb.updateAnnouncement(id, {
      title,
      message
    });

    return res.json(successResponse(updated, 'Announcement updated successfully'));
  } catch (error) {
    console.error('Update announcement error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.delete('/api/announcements/:id', authenticateToken, async (req, res) => {
  try {
    if (normalizeRole(req.user.role, '') !== 'TEACHER') {
      return res.status(403).json(errorResponse('Only teachers can delete announcements'));
    }

    const { id } = req.params;
    const removed = await schoolPostsDb.deleteAnnouncement(id);
    if (!removed) {
      return res.status(404).json(errorResponse('Announcement not found'));
    }

    return res.json(successResponse({ id }, 'Announcement deleted successfully'));
  } catch (error) {
    console.error('Delete announcement error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// Public website content CMS
function canManagePublicContent(role) {
  return ADMIN_ROLES.has(normalizeRole(role, ''));
}

function normalizePublicContentPayload(body = {}, file = null) {
  const payload = {
    title: String(body?.title || '').trim(),
    description: String(body?.description || body?.body || '').trim(),
    date: String(body?.date || '').trim() || null,
    tag: String(body?.tag || '').trim() || null,
    linkUrl: String(body?.linkUrl || '').trim() || null
  };

  if (file) {
    payload.imageUrl = `/uploads/content/${file.filename}`;
  } else if (Object.prototype.hasOwnProperty.call(body, 'imageUrl')) {
    payload.imageUrl = String(body?.imageUrl || '').trim() || null;
  }

  return payload;
}

function removeUploadedContentImage(imageUrl) {
  const normalized = String(imageUrl || '').trim();
  if (!normalized || !normalized.startsWith('/uploads/content/')) {
    return;
  }

  const fileName = normalized.split('/').pop();
  if (!fileName) {
    return;
  }

  const filePath = path.join(CONTENT_IMAGE_UPLOAD_DIR, fileName);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

app.get('/api/public-content/:section', async (req, res) => {
  try {
    const section = String(req.params?.section || '').trim().toLowerCase();
    if (!siteContentDb.isSupportedSection(section)) {
      return res.status(400).json(errorResponse('Invalid content section'));
    }

    const items = await siteContentDb.listBySection(section);
    return res.json(successResponse(items, 'Public content retrieved successfully'));
  } catch (error) {
    console.error('Get public content error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/admin/public-content/:section', authenticateToken, async (req, res) => {
  try {
    if (!canManagePublicContent(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const section = String(req.params?.section || '').trim().toLowerCase();
    if (!siteContentDb.isSupportedSection(section)) {
      return res.status(400).json(errorResponse('Invalid content section'));
    }

    const items = await siteContentDb.listBySection(section);
    return res.json(successResponse(items, 'Content items retrieved successfully'));
  } catch (error) {
    console.error('Get admin public content error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/admin/public-content/:section', authenticateToken, (req, res, next) => {
  contentImageUpload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json(errorResponse('Image too large. Max size is 5MB.'));
      }

      return res.status(400).json(errorResponse(error.message));
    }

    if (error) {
      return res.status(400).json(errorResponse(error.message || 'Invalid image upload request'));
    }

    return next();
  });
}, async (req, res) => {
  try {
    if (!canManagePublicContent(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const section = String(req.params?.section || '').trim().toLowerCase();
    if (!siteContentDb.isSupportedSection(section)) {
      return res.status(400).json(errorResponse('Invalid content section'));
    }

    const payload = normalizePublicContentPayload(req.body, req.file || null);
    if (!payload.title || !payload.description) {
      return res.status(400).json(errorResponse('Title and description are required'));
    }

    const created = await siteContentDb.create(section, payload, {
      createdById: req.user.userId,
      createdByName: req.user.email,
      createdByEmail: req.user.email
    });

    return res.status(201).json(successResponse(created, 'Content item created successfully'));
  } catch (error) {
    console.error('Create public content error:', error);
    if (req.file) {
      removeUploadedContentImage(`/uploads/content/${req.file.filename}`);
    }
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.put('/api/admin/public-content/:section/:id', authenticateToken, (req, res, next) => {
  contentImageUpload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json(errorResponse('Image too large. Max size is 5MB.'));
      }

      return res.status(400).json(errorResponse(error.message));
    }

    if (error) {
      return res.status(400).json(errorResponse(error.message || 'Invalid image upload request'));
    }

    return next();
  });
}, async (req, res) => {
  try {
    if (!canManagePublicContent(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const section = String(req.params?.section || '').trim().toLowerCase();
    const id = String(req.params?.id || '').trim();
    if (!siteContentDb.isSupportedSection(section)) {
      return res.status(400).json(errorResponse('Invalid content section'));
    }

    const existing = await siteContentDb.findById(section, id);
    if (!existing) {
      return res.status(404).json(errorResponse('Content item not found'));
    }

    const payload = normalizePublicContentPayload(req.body, req.file || null);
    if (!payload.title || !payload.description) {
      return res.status(400).json(errorResponse('Title and description are required'));
    }

    const updated = await siteContentDb.update(section, id, payload);

    if (req.file && existing.imageUrl && existing.imageUrl !== updated.imageUrl) {
      removeUploadedContentImage(existing.imageUrl);
    }

    return res.json(successResponse(updated, 'Content item updated successfully'));
  } catch (error) {
    console.error('Update public content error:', error);
    if (req.file) {
      removeUploadedContentImage(`/uploads/content/${req.file.filename}`);
    }
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.delete('/api/admin/public-content/:section/:id', authenticateToken, async (req, res) => {
  try {
    if (!canManagePublicContent(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const section = String(req.params?.section || '').trim().toLowerCase();
    const id = String(req.params?.id || '').trim();
    if (!siteContentDb.isSupportedSection(section)) {
      return res.status(400).json(errorResponse('Invalid content section'));
    }

    const removed = await siteContentDb.remove(section, id);
    if (!removed) {
      return res.status(404).json(errorResponse('Content item not found'));
    }

    removeUploadedContentImage(removed.imageUrl);

    return res.json(successResponse({ id }, 'Content item deleted successfully'));
  } catch (error) {
    console.error('Delete public content error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// PARENT PORTAL ROUTES
// =====================================================

app.post('/api/parent/link-requests', authenticateToken, parentLinkRequestLimiter, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    const identifier = normalizeIdentifier(req.body?.identifier);
    if (!identifier) {
      return res.status(400).json(errorResponse('Student email, ID, or registration number is required'));
    }

    const student = await findStudentByLinkIdentifier(identifier);
    if (!student) {
      await appendParentStudentLinkAudit('LINK_REQUEST_STUDENT_NOT_FOUND', req, { identifier });
      return res.status(404).json(errorResponse('Student not found'));
    }

    const parentContext = await getParentLinkContext(req);
    if (!isParentEligibleForStudent(parentContext, student)) {
      await appendParentStudentLinkAudit('LINK_REQUEST_VERIFICATION_BYPASSED', req, {
        parentId: parent.id,
        studentId: student.id,
        identifier
      });
    }

    const activeRelationship = await dbProvider.parentStudentRelationshipProvider.findByPair(parent.id, student.id);
    if (activeRelationship && activeRelationship.active) {
      await appendParentStudentLinkAudit('LINK_REQUEST_ALREADY_LINKED', req, { parentId: parent.id, studentId: student.id });
      return res.status(409).json(errorResponse('Parent is already linked to this student'));
    }

    const latestRequest = await dbProvider.parentStudentRequestProvider.findPair(parent.id, student.id);
    if (latestRequest && latestRequest.status === 'PENDING') {
      await appendParentStudentLinkAudit('LINK_REQUEST_DUPLICATE_PENDING', req, { parentId: parent.id, studentId: student.id });
      return res.status(409).json(errorResponse('A pending link request already exists for this student'));
    }

    const created = await dbProvider.parentStudentRequestProvider.create({
      parentId: parent.id,
      studentId: student.id,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    });

    const studentUser = student.userId ? await usersDb.findById(student.userId) : null;
    if (studentUser?.email) {
      await messagesDb.createMessage({
        title: 'New Parent Link Request',
        body: `${parent.firstName} ${parent.lastName} (${parent.email}) has requested to link as your parent/guardian.`,
        targetRole: 'STUDENT',
        recipientEmail: studentUser.email,
        createdBy: parent.email,
        createdByRole: 'PARENT'
      });
    }

    await appendParentStudentLinkAudit('LINK_REQUEST_CREATED', req, {
      requestId: created.id,
      parentId: parent.id,
      studentId: student.id
    });

    const enriched = await enrichParentStudentRequest(created);
    return res.status(201).json(successResponse(enriched, 'Parent-student link request submitted successfully'));
  } catch (error) {
    console.error('Create parent link request error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/parent/link-requests', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    const requests = await dbProvider.parentStudentRequestProvider.getAll({ parentId: parent.id });
    const enriched = await Promise.all(requests.map((item) => enrichParentStudentRequest(item)));
    return res.json(successResponse(enriched, 'Link requests retrieved successfully'));
  } catch (error) {
    console.error('Get parent link requests error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/student/link-requests', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const student = await getStudentFromAuth(req);
    if (!student) {
      return res.status(404).json(errorResponse('Student profile not found'));
    }

    const requests = await dbProvider.parentStudentRequestProvider.getAll({ studentId: student.id });
    const enriched = await Promise.all(requests.map((item) => enrichParentStudentRequest(item)));
    return res.json(successResponse(enriched, 'Student link requests retrieved successfully'));
  } catch (error) {
    console.error('Get student link requests error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/student/link-requests/:requestId', authenticateToken, studentLinkDecisionLimiter, async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const requestId = String(req.params.requestId || '').trim();
    const action = normalizeRole(req.body?.action, '');
    if (!['APPROVE', 'REJECT'].includes(action)) {
      return res.status(400).json(errorResponse('Action must be APPROVE or REJECT'));
    }

    const student = await getStudentFromAuth(req);
    if (!student) {
      return res.status(404).json(errorResponse('Student profile not found'));
    }

    const linkRequest = await dbProvider.parentStudentRequestProvider.findById(requestId);
    if (!linkRequest) {
      return res.status(404).json(errorResponse('Link request not found'));
    }

    if (linkRequest.studentId !== student.id) {
      await appendParentStudentLinkAudit('LINK_REQUEST_DECISION_FORBIDDEN', req, {
        requestId,
        studentId: student.id,
        attemptedStudentId: linkRequest.studentId
      });
      return res.status(403).json(errorResponse('You can only process requests sent to your account'));
    }

    if (linkRequest.status !== 'PENDING') {
      return res.status(409).json(errorResponse('This request has already been processed'));
    }

    const nextStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    const updatedRequest = await dbProvider.parentStudentRequestProvider.update(requestId, {
      status: nextStatus,
      approvedAt: nextStatus === 'APPROVED' ? new Date().toISOString() : null
    });

    if (nextStatus === 'APPROVED') {
      const existing = await dbProvider.parentStudentRelationshipProvider.findByPair(linkRequest.parentId, student.id);
      if (existing) {
        if (!existing.active) {
          await dbProvider.parentStudentRelationshipProvider.update(existing.id, { active: true });
        }
      } else {
        await dbProvider.parentStudentRelationshipProvider.create({
          parentId: linkRequest.parentId,
          studentId: student.id,
          active: true,
          createdAt: new Date().toISOString()
        });
      }
    }

    const parent = await usersDb.findById(linkRequest.parentId);
    if (parent?.email) {
      const actionWord = nextStatus === 'APPROVED' ? 'approved' : 'rejected';
      await messagesDb.createMessage({
        title: `Parent Link Request ${nextStatus === 'APPROVED' ? 'Approved' : 'Rejected'}`,
        body: `${student.firstName} ${student.lastName} has ${actionWord} your link request.`,
        targetRole: 'PARENT',
        recipientEmail: parent.email,
        createdBy: req.user.email,
        createdByRole: 'STUDENT'
      });
    }

    await appendParentStudentLinkAudit('LINK_REQUEST_DECIDED', req, {
      requestId,
      status: nextStatus,
      parentId: linkRequest.parentId,
      studentId: student.id
    });

    const enriched = await enrichParentStudentRequest(updatedRequest);
    return res.json(successResponse(enriched, `Request ${nextStatus.toLowerCase()} successfully`));
  } catch (error) {
    console.error('Student link request decision error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/student/linked-parents', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const student = await getStudentFromAuth(req);
    if (!student) {
      return res.status(404).json(errorResponse('Student profile not found'));
    }

    const relationships = await dbProvider.parentStudentRelationshipProvider.getAll({ studentId: student.id, active: true });
    const linkedParents = await Promise.all(relationships.map(async (rel) => {
      const parent = rel.parent || await usersDb.findById(rel.parentId);
      if (!parent) return null;
      return {
        id: rel.id,
        parentId: parent.id,
        parentName: `${parent.firstName} ${parent.lastName}`.trim(),
        parentEmail: parent.email,
        active: Boolean(rel.active),
        linkedAt: rel.createdAt
      };
    }));

    return res.json(successResponse(linkedParents.filter(Boolean), 'Linked parents retrieved successfully'));
  } catch (error) {
    console.error('Get linked parents error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/admin/parent-student-link-requests', authenticateToken, async (req, res) => {
  try {
    if (!ADMIN_ROLES.has(req.user.role)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const status = normalizeRole(req.query?.status, '');
    const filters = {};
    if (['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      filters.status = status;
    }

    const requests = await dbProvider.parentStudentRequestProvider.getAll(filters);
    const enriched = await Promise.all(requests.map((item) => enrichParentStudentRequest(item)));
    return res.json(successResponse(enriched, 'Parent-student link requests retrieved successfully'));
  } catch (error) {
    console.error('Get admin parent-student link requests error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get all children linked to parent
app.get('/api/parent/children', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    const relationships = await getParentActiveRelationships(parent.id);
    const children = relationships
      .map((rel) => normalizeStudentRecord(rel.student))
      .filter(Boolean);

    res.json(successResponse(children, 'Children retrieved successfully'));

  } catch (error) {
    console.error('Get parent children error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/parent/children-overview', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    const overview = await buildParentChildrenOverview(parent.id);
    return res.json(successResponse(overview, 'Parent children overview retrieved successfully'));
  } catch (error) {
    console.error('Get parent children overview error:', error);
    return res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get child's grades
app.get('/api/parent/children/:studentId/grades', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { studentId } = req.params;
    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    if (!await isParentLinkedToStudent(parent.id, studentId)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { term, year } = req.query;
    const grades = await dbProvider.gradeProvider.findByStudent(studentId, term || null, year || null);

    res.json(successResponse(grades, 'Child grades retrieved successfully'));

  } catch (error) {
    console.error('Get child grades error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get child's attendance
app.get('/api/parent/children/:studentId/attendance', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { studentId } = req.params;
    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    if (!await isParentLinkedToStudent(parent.id, studentId)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const attendance = await dbProvider.attendanceProvider.findByStudent(studentId);
    res.json(successResponse(attendance, 'Child attendance retrieved successfully'));

  } catch (error) {
    console.error('Get child attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Get child's invoices
app.get('/api/parent/children/:studentId/invoices', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { studentId } = req.params;
    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    if (!await isParentLinkedToStudent(parent.id, studentId)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const invoices = await dbProvider.invoiceProvider.findByStudent(studentId);
    res.json(successResponse(invoices, 'Child invoices retrieved successfully'));

  } catch (error) {
    console.error('Get child invoices error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/parent/children/:studentId/reportcard', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { studentId } = req.params;
    const { term, year } = req.query;
    const parent = await getParentUserFromAuth(req);
    if (!parent) {
      return res.status(404).json(errorResponse('Parent account not found'));
    }

    if (!await isParentLinkedToStudent(parent.id, studentId)) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const reportCard = await buildReportCard(studentId, term, year);
    if (!reportCard) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    res.json(successResponse(reportCard, 'Child report card retrieved successfully'));
  } catch (error) {
    console.error('Get child report card error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/parent/messages', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const messages = await messagesDb.getMessagesForRecipient({
      email: req.user.email,
      role: 'PARENT'
    });

    messages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json(successResponse(messages, 'Messages retrieved successfully'));

  } catch (error) {
    console.error('Get parent messages error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/parent/messages/:id/read', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'PARENT') {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const updated = await messagesDb.markMessageRead(req.params.id, req.user.email);
    if (!updated) {
      return res.status(404).json(errorResponse('Message not found'));
    }

    res.json(successResponse(updated, 'Message marked as read'));

  } catch (error) {
    console.error('Update message error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Admin Messages (compose and list)
app.get('/api/admin/messages', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const messages = await messagesDb.getAllMessages();
    res.json(successResponse(messages, 'Messages retrieved successfully'));
  } catch (error) {
    console.error('Get admin messages error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/admin/messages', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL'].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { title, body, targetRole, recipientEmail } = req.body;
    if (!title || !body) {
      return res.status(400).json(errorResponse('Title and body are required'));
    }

    const newMessage = await messagesDb.createMessage({
      title,
      body,
      targetRole: targetRole || 'PARENT',
      recipientEmail: recipientEmail || null,
      createdBy: req.user.email,
      createdByRole: req.user.role
    });

    res.status(201).json(successResponse(newMessage, 'Message created successfully'));
  } catch (error) {
    console.error('Create admin message error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/messages/inbox', authenticateToken, async (req, res) => {
  try {
    const inbox = await messagesDb.getMessagesForRecipient({
      email: req.user.email,
      role: req.user.role
    });

    inbox.sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());
    res.json(successResponse(inbox, 'Inbox messages retrieved successfully'));
  } catch (error) {
    console.error('Get inbox messages error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.patch('/api/messages/:id/read', authenticateToken, async (req, res) => {
  try {
    const updated = await messagesDb.markMessageRead(req.params.id, req.user.email);
    if (!updated) {
      return res.status(404).json(errorResponse('Message not found'));
    }

    res.json(successResponse(updated, 'Message marked as read'));
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// =====================================================
// TEACHER PORTAL ROUTES
// =====================================================

function getTeacherFullName(userRecord) {
  return `${String(userRecord?.firstName || '').trim()} ${String(userRecord?.lastName || '').trim()}`.trim();
}

async function getTeacherContext(req) {
  if (req.user.role !== 'TEACHER') {
    return null;
  }

  const teacher = await usersDb.findById(req.user.userId);
  if (!teacher || teacher.role !== 'TEACHER') {
    return null;
  }

  return {
    user: teacher,
    fullName: getTeacherFullName(teacher)
  };
}

function classBelongsToTeacher(classData, teacherContext) {
  if (!classData || !teacherContext) {
    return false;
  }

  if (classData.teacherId && classData.teacherId === teacherContext.user.id) {
    return true;
  }

  const normalizeName = (value) => String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const classTeacherName = normalizeName(classData.classTeacher);
  const teacherName = normalizeName(teacherContext.fullName);
  const teacherFirstName = normalizeName(teacherContext.user?.firstName);
  const teacherLastName = normalizeName(teacherContext.user?.lastName);

  if (!classTeacherName) {
    return false;
  }

  if (teacherName && classTeacherName === teacherName) {
    return true;
  }

  if (teacherName && (classTeacherName.includes(teacherName) || teacherName.includes(classTeacherName))) {
    return true;
  }

  if (teacherFirstName && classTeacherName === teacherFirstName) {
    return true;
  }

  if (teacherLastName && classTeacherName === teacherLastName) {
    return true;
  }

  return false;
}

async function getTeacherAssignedClasses(teacherContext) {
  if (dbProvider.DATABASE_TYPE === 'postgresql') {
    const classes = await dbProvider.prisma.academicClass.findMany({
      where: {
        OR: [
          { teacherId: teacherContext.user.id },
          { classTeacher: teacherContext.fullName }
        ]
      },
      include: {
        students: true,
        teacher: true
      },
      orderBy: { name: 'asc' }
    });

    return classes;
  }

  const classes = await dbProvider.classProvider.getAll();
  return classes.filter((classItem) => classBelongsToTeacher(classItem, teacherContext));
}

async function getTeacherClassById(classId, teacherContext) {
  const classData = await dbProvider.classProvider.findById(classId);
  if (!classData) {
    return null;
  }

  return classBelongsToTeacher(classData, teacherContext) ? classData : null;
}

async function getStudentsForClass(classData) {
  if (!classData) {
    return [];
  }

  if (Array.isArray(classData.students) && classData.students.length > 0) {
    if (typeof classData.students[0] === 'object') {
      return classData.students;
    }

    const allStudents = await dbProvider.studentProvider.getAll();
    const studentIds = new Set(classData.students);
    return allStudents.filter((student) => studentIds.has(student.id));
  }

  const allStudents = await dbProvider.studentProvider.getAll();
  return allStudents.filter((student) => (
    student.currentGrade === classData.grade &&
    String(student.section || '') === String(classData.section || '')
  ));
}

function normalizeTeacherClass(classData) {
  const students = Array.isArray(classData.students) ? classData.students : [];
  return {
    ...classData,
    name: classData.name || `${classData.grade}-${classData.section}`,
    studentCount: students.length,
    subject: classData.subject || null
  };
}

app.get('/api/teacher/dashboard', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classes = await getTeacherAssignedClasses(teacherContext);
    const classIds = classes.map((classItem) => classItem.id);
    const studentIds = new Set();

    for (const classItem of classes) {
      const classStudents = await getStudentsForClass(classItem);
      classStudents.forEach((student) => studentIds.add(student.id));
    }

    const today = new Date().toISOString().split('T')[0];
    const attendanceRecordsToday = classIds.length > 0
      ? (await dbProvider.attendanceProvider.getAll()).filter((record) => (
          classIds.includes(record.classId) && record.date === today
        ))
      : [];

    const presentToday = attendanceRecordsToday.filter((record) => record.status === 'PRESENT').length;
    const attendanceRateToday = attendanceRecordsToday.length > 0
      ? Math.round((presentToday / attendanceRecordsToday.length) * 100)
      : 0;

    const allGrades = classIds.length > 0
      ? (await dbProvider.gradeProvider.getAll()).filter((grade) => classIds.includes(grade.classId))
      : [];

    const recentGrades = allGrades
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())
      .slice(0, 5)
      .map((grade) => ({
        id: grade.id,
        studentId: grade.studentId,
        subject: grade.subject,
        totalScore: Number(grade.totalScore || 0),
        grade: grade.grade,
        term: grade.term,
        year: grade.year,
        updatedAt: grade.updatedAt || grade.createdAt
      }));

    res.json(successResponse({
      totalClasses: classes.length,
      totalStudents: studentIds.size,
      todayAttendance: {
        date: today,
        recordsCount: attendanceRecordsToday.length,
        presentCount: presentToday,
        attendanceRate: attendanceRateToday
      },
      recentGradeActivity: recentGrades
    }, 'Teacher dashboard data retrieved successfully'));
  } catch (error) {
    console.error('Teacher dashboard error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/classes', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classes = await getTeacherAssignedClasses(teacherContext);
    const normalizedClasses = classes.map(normalizeTeacherClass);
    res.json(successResponse(normalizedClasses, 'Teacher classes retrieved successfully'));
  } catch (error) {
    console.error('Get teacher classes error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/students', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const classes = await getTeacherAssignedClasses(teacherContext);
    const studentMap = new Map();

    for (const classItem of classes) {
      const classStudents = await getStudentsForClass(classItem);
      classStudents.forEach((student) => {
        if (!studentMap.has(student.id)) {
          studentMap.set(student.id, {
            ...student,
            classes: []
          });
        }

        const current = studentMap.get(student.id);
        current.classes.push({
          id: classItem.id,
          name: classItem.name || `${classItem.grade}-${classItem.section}`,
          grade: classItem.grade,
          section: classItem.section
        });
      });
    }

    res.json(successResponse(Array.from(studentMap.values()), 'Teacher students retrieved successfully'));
  } catch (error) {
    console.error('Get teacher students error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/classes/:classId/students', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId } = req.params;
    const classData = await getTeacherClassById(classId, teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    const students = await getStudentsForClass(classData);
    res.json(successResponse({
      class: normalizeTeacherClass(classData),
      students
    }, 'Class students retrieved successfully'));
  } catch (error) {
    console.error('Get class students error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/attendance/history', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, date } = req.query;
    if (!classId) {
      return res.status(400).json(errorResponse('classId is required'));
    }

    const classData = await getTeacherClassById(classId, teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    let records = await dbProvider.attendanceProvider.getAll();
    records = records.filter((record) => record.classId === classId);
    if (date) {
      records = records.filter((record) => record.date === String(date));
    }

    const classStudents = await getStudentsForClass(classData);
    const studentMap = new Map(classStudents.map((student) => [student.id, student]));

    const enriched = records
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((record) => ({
        ...record,
        student: studentMap.get(record.studentId) || null
      }));

    res.json(successResponse(enriched, 'Attendance history retrieved successfully'));
  } catch (error) {
    console.error('Teacher attendance history error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/teacher/attendance/bulk', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, date, attendanceRecords } = req.body;
    if (!classId || !date || !Array.isArray(attendanceRecords)) {
      return res.status(400).json(errorResponse('classId, date and attendanceRecords are required'));
    }

    const classData = await getTeacherClassById(classId, teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    const existingForDate = await dbProvider.attendanceProvider.findByClassAndDate(classId, date);
    if (Array.isArray(existingForDate) && existingForDate.length > 0) {
      return res.status(409).json(errorResponse('Attendance for this class and date has already been recorded'));
    }

    const allowedStudents = await getStudentsForClass(classData);
    const allowedStudentIds = new Set(allowedStudents.map((student) => student.id));

    const invalidStudent = attendanceRecords.find((record) => !allowedStudentIds.has(record.studentId));
    if (invalidStudent) {
      return res.status(400).json(errorResponse('One or more students do not belong to this class'));
    }

    const results = [];
    for (const record of attendanceRecords) {
      const status = String(record.status || '').toUpperCase();
      if (!['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].includes(status)) {
        return res.status(400).json(errorResponse('Invalid attendance status provided'));
      }

      const attendanceData = {
        studentId: record.studentId,
        classId,
        date,
        status,
        remarks: record.remarks || null,
        recordedBy: teacherContext.user.email
      };

      const attendance = await dbProvider.attendanceProvider.create(attendanceData);
      results.push(attendance);
    }

    res.json(successResponse(results, 'Bulk attendance recorded successfully'));
  } catch (error) {
    console.error('Record bulk attendance error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/grades', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, subject, term, year } = req.query;
    if (!classId) {
      return res.status(400).json(errorResponse('classId is required'));
    }

    const classData = await getTeacherClassById(classId, teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    const allGrades = await dbProvider.gradeProvider.getAll();
    const filtered = allGrades.filter((grade) => {
      if (grade.classId !== classId) return false;
      if (subject && String(grade.subject).toLowerCase() !== String(subject).toLowerCase()) return false;
      if (term && String(grade.term) !== String(term)) return false;
      if (year && Number(grade.year) !== Number(year)) return false;
      return true;
    });

    res.json(successResponse(filtered, 'Grades retrieved successfully'));
  } catch (error) {
    console.error('Get teacher grades error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.post('/api/teacher/grades/bulk', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, subject, term, year, gradeRecords } = req.body;
    if (!classId || !subject || !term || !year || !Array.isArray(gradeRecords)) {
      return res.status(400).json(errorResponse('classId, subject, term, year and gradeRecords are required'));
    }

    const classData = await getTeacherClassById(classId, teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    const allowedStudents = await getStudentsForClass(classData);
    const allowedStudentIds = new Set(allowedStudents.map((student) => student.id));
    const targetYear = Number(year);

    const invalidStudent = gradeRecords.find((record) => !allowedStudentIds.has(record.studentId));
    if (invalidStudent) {
      return res.status(400).json(errorResponse('One or more students do not belong to this class'));
    }

    const existing = await dbProvider.gradeProvider.getAll();
    const duplicates = gradeRecords.filter((record) => existing.some((grade) => (
      grade.classId === classId &&
      grade.studentId === record.studentId &&
      String(grade.subject).toLowerCase() === String(subject).toLowerCase() &&
      String(grade.term) === String(term) &&
      Number(grade.year) === targetYear
    )));

    if (duplicates.length > 0) {
      return res.status(409).json(errorResponse('Duplicate grade entry detected for one or more students in this exam context'));
    }

    const results = [];
    for (const record of gradeRecords) {
      const first = parseFloat(record.firstAssessment) || 0;
      const second = parseFloat(record.secondAssessment) || 0;
      const examScore = parseFloat(record.exam) || 0;
      const totalScore = first + second + examScore;

      let grade;
      let gpa;
      if (totalScore >= 70) { grade = 'A'; gpa = 4.0; }
      else if (totalScore >= 60) { grade = 'B'; gpa = 3.0; }
      else if (totalScore >= 50) { grade = 'C'; gpa = 2.0; }
      else if (totalScore >= 40) { grade = 'D'; gpa = 1.0; }
      else { grade = 'F'; gpa = 0.0; }

      const gradeData = {
        studentId: record.studentId,
        classId,
        subject,
        firstAssessment: first,
        secondAssessment: second,
        exam: examScore,
        totalScore,
        grade,
        gpa,
        term,
        year: targetYear,
        recordedBy: teacherContext.user.email
      };

      const gradeRecord = await dbProvider.gradeProvider.create(gradeData);
      results.push(gradeRecord);
    }

    res.json(successResponse(results, 'Bulk grades recorded successfully'));
  } catch (error) {
    console.error('Record bulk grades error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

app.get('/api/teacher/reports', authenticateToken, async (req, res) => {
  try {
    const teacherContext = await getTeacherContext(req);
    if (!teacherContext) {
      return res.status(403).json(errorResponse('Access denied'));
    }

    const { classId, term, year } = req.query;
    if (!classId) {
      return res.status(400).json(errorResponse('classId is required'));
    }

    const classData = await getTeacherClassById(String(classId), teacherContext);
    if (!classData) {
      return res.status(404).json(errorResponse('Class not found or not assigned to teacher'));
    }

    const classStudents = await getStudentsForClass(classData);
    const studentIds = new Set(classStudents.map((student) => student.id));

    const allGrades = await dbProvider.gradeProvider.getAll();
    const classGrades = allGrades.filter((grade) => {
      if (grade.classId !== classId) return false;
      if (term && String(grade.term) !== String(term)) return false;
      if (year && Number(grade.year) !== Number(year)) return false;
      return true;
    });

    const allAttendance = await dbProvider.attendanceProvider.getAll();
    const classAttendance = allAttendance.filter((record) => {
      if (record.classId !== classId) return false;
      if (term || year) {
        const date = new Date(record.date);
        if (year && date.getFullYear() !== Number(year)) return false;
      }
      return true;
    });

    const averageScore = classGrades.length > 0
      ? Math.round(classGrades.reduce((sum, grade) => sum + (Number(grade.totalScore) || 0), 0) / classGrades.length)
      : 0;

    const averageGpa = classGrades.length > 0
      ? Number((classGrades.reduce((sum, grade) => sum + (Number(grade.gpa) || 0), 0) / classGrades.length).toFixed(2))
      : 0;

    const presentCount = classAttendance.filter((record) => record.status === 'PRESENT').length;
    const attendanceRate = classAttendance.length > 0
      ? Math.round((presentCount / classAttendance.length) * 100)
      : 0;

    const subjectTotals = classGrades.reduce((acc, grade) => {
      const subjectName = grade.subject || 'Unknown';
      if (!acc[subjectName]) {
        acc[subjectName] = { total: 0, count: 0 };
      }

      acc[subjectName].total += Number(grade.totalScore) || 0;
      acc[subjectName].count += 1;
      return acc;
    }, {});

    const topSubject = Object.keys(subjectTotals).length > 0
      ? Object.entries(subjectTotals)
          .map(([subjectName, data]) => ({
            subject: subjectName,
            average: data.count > 0 ? data.total / data.count : 0
          }))
          .sort((a, b) => b.average - a.average)[0]
      : null;

    const gradeDistribution = classGrades.reduce((acc, grade) => {
      const letter = grade.grade || 'N/A';
      acc[letter] = (acc[letter] || 0) + 1;
      return acc;
    }, {});

    const studentPerformance = classStudents.map((student) => {
      const studentGrades = classGrades.filter((grade) => grade.studentId === student.id);
      const studentAttendance = classAttendance.filter((record) => record.studentId === student.id);
      const studentPresent = studentAttendance.filter((record) => record.status === 'PRESENT').length;

      const avgScore = studentGrades.length > 0
        ? Number((studentGrades.reduce((sum, grade) => sum + (Number(grade.totalScore) || 0), 0) / studentGrades.length).toFixed(2))
        : 0;

      const studentAttendanceRate = studentAttendance.length > 0
        ? Math.round((studentPresent / studentAttendance.length) * 100)
        : 0;

      return {
        studentId: student.id,
        studentNumber: student.studentNumber,
        studentName: `${student.firstName} ${student.lastName}`.trim(),
        averageScore: avgScore,
        attendanceRate: studentAttendanceRate,
        gradeCount: studentGrades.length
      };
    });

    res.json(successResponse({
      class: {
        id: classData.id,
        name: classData.name || `${classData.grade}-${classData.section}`,
        grade: classData.grade,
        section: classData.section
      },
      summary: {
        studentCount: studentIds.size,
        averageScore,
        averageGpa,
        attendanceRate,
        topSubject,
        gradeDistribution
      },
      studentPerformance,
      attendanceRecords: classAttendance.length,
      gradeRecords: classGrades.length
    }, 'Report data retrieved successfully'));
  } catch (error) {
    console.error('Teacher reports error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

// Error handling
app.use((req, res) => {
  res.status(404).json(errorResponse(`Route ${req.method} ${req.path} not found`));
});

app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json(errorResponse('Internal server error'));
});

// Start server
app.listen(PORT, async () => {
  // Initialize databases
  await dbProvider.initDatabases();
  await documentsDb.ensureStorage();
  await schoolPostsDb.ensureStorage();
  await siteContentDb.ensureStorage();
  loadAuthSessions();
  cleanupExpiredSessions();
  
  console.log('🚀 Fourier School Backend Server started successfully!');
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗃️  Database: ${dbProvider.DATABASE_TYPE.toUpperCase()}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log(`🩺 Health Check: http://localhost:${PORT}/health`);
  console.log('');
  console.log('🔑 Default Login Credentials:');
  console.log('Admin: admin@fourierschool.com / Admin123!');
  console.log('');
  console.log('📚 Available Endpoints:');
  console.log('- POST /api/auth/register - Create account');
  console.log('- POST /api/auth/login - User login');
  console.log('- POST /api/auth/password-setup/start - Begin password setup for approved account');
  console.log('- POST /api/auth/refresh - Rotate tokens');
  console.log('- POST /api/auth/logout - Revoke session(s)');
  console.log('- GET  /api/auth/me - Get profile');
  console.log('- POST /api/account-requests - Request teacher/parent/student account');
  console.log('- POST /api/applications - Submit application');
  console.log('- GET  /api/applications - Get applications');
  console.log('- GET  /api/students - Get all students');
  console.log('- POST /api/students/enroll/:applicationId - Enroll student');
  console.log('- GET  /api/classes - Get all classes');
  console.log('- POST /api/classes - Create class');
  console.log('- POST /api/attendance - Record attendance');
  console.log('- POST /api/grades - Record grade');
  console.log('- GET  /api/reportcard/:studentId - Generate report card');
  console.log('- GET  /api/reportcard/:studentId/pdf - Download report card PDF');
  console.log('- GET  /api/fees - Get all fees');
  console.log('- POST /api/invoices - Create invoice');
  console.log('- GET  /api/invoices/student/:studentId - Get student invoices');
  console.log('- POST /api/payments - Record payment');
  console.log('- GET  /api/statement/student/:studentId - Get student fee statement');
  console.log('- POST /api/documents/upload - Upload student document');
  console.log('- GET  /api/documents/student/:studentId - Get student documents');
  console.log('');
  console.log('✅ Backend is ready for frontend integration!');
});

module.exports = app;