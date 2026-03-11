const nodemailer = require('nodemailer');

const PLACEHOLDER_VALUES = new Set([
  '',
  'admin@fourierschool.com',
  'your-app-password',
  'admin@fourierschool.com',
  'your-brevo-smtp-key',
  'admin@fourierschool.com',
  'admin@fourierschool.com'
]);

let currentEmailSettings = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  user: process.env.SMTP_USER || 'admin@fourierschool.com',
  pass: process.env.SMTP_PASS || 'your-app-password',
  fromEmail: String(process.env.FROM_EMAIL || '').trim()
};

let transporter = null;

function sanitizeString(value, fallback = '') {
  const normalized = String(value ?? fallback).trim();
  return normalized || String(fallback || '').trim();
}

function isConfiguredValue(value) {
  const normalized = sanitizeString(value).toLowerCase();
  return Boolean(normalized) && !PLACEHOLDER_VALUES.has(normalized);
}

function normalizeEmailSettings(settings = {}) {
  const nextHost = sanitizeString(settings.smtpHost ?? settings.host ?? currentEmailSettings.host, 'smtp.gmail.com');
  const nextPortRaw = settings.smtpPort ?? settings.port ?? currentEmailSettings.port;
  const nextPort = Number(nextPortRaw || 587);
  const nextUser = sanitizeString(settings.smtpUser ?? settings.user ?? currentEmailSettings.user);
  const nextPass = sanitizeString(settings.smtpPass ?? settings.pass ?? currentEmailSettings.pass);
  const nextFromEmail = sanitizeString(settings.fromEmail ?? currentEmailSettings.fromEmail);

  return {
    host: nextHost,
    port: Number.isFinite(nextPort) && nextPort > 0 ? nextPort : 587,
    user: nextUser,
    pass: nextPass,
    fromEmail: nextFromEmail
  };
}

function buildTransportConfig(settings) {
  return {
    host: settings.host,
    port: settings.port,
    secure: Number(settings.port) === 465,
    auth: {
      user: settings.user,
      pass: settings.pass
    }
  };
}

function refreshTransport() {
  const hasRealCredentials = isConfiguredValue(currentEmailSettings.user) && isConfiguredValue(currentEmailSettings.pass);
  if (!hasRealCredentials) {
    transporter = null;
    return;
  }

  try {
    transporter = nodemailer.createTransport(buildTransportConfig(currentEmailSettings));
  } catch (error) {
    console.warn('⚠️  Email transport not configured. Emails will be logged to console.');
    transporter = null;
  }
}

function getFallbackFromEmail() {
  return sanitizeString(currentEmailSettings.user, 'admin@fourierschool.com') || 'admin@fourierschool.com';
}

function getEmailSettingsStatus() {
  return {
    smtpHost: currentEmailSettings.host,
    smtpPort: currentEmailSettings.port,
    smtpUser: currentEmailSettings.user,
    fromEmail: currentEmailSettings.fromEmail,
    hasPassword: isConfiguredValue(currentEmailSettings.pass),
    configuredForDelivery: Boolean(transporter)
  };
}

function loadEmailSettings(settings = {}) {
  currentEmailSettings = normalizeEmailSettings(settings);
  refreshTransport();
  return getEmailSettingsStatus();
}

loadEmailSettings(currentEmailSettings);

// School info
const SCHOOL_INFO = {
  name: 'Fourier International School',
  email: 'admin@fourierschool.com',
  phone: '+2349035090858',
  address: 'Plot 123, Educational Avenue, Lagos, Nigeria',
  website: 'http://localhost:3000'
};

/**
 * Send application confirmation email to parent
 */
async function sendApplicationConfirmation(application) {
  const subject = `Application Received - ${application.applicationNumber}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6B21A8 0%, #7E22CE 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-left: 4px solid #6B21A8; border-radius: 5px; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd; color: #666; font-size: 14px; }
        .button { display: inline-block; padding: 12px 30px; background: #6B21A8; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        h1 { margin: 0; font-size: 28px; }
        h2 { color: #6B21A8; margin-top: 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📝 Application Received!</h1>
        </div>
        <div class="content">
          <p>Dear ${application.guardianName},</p>
          
          <p>Thank you for submitting an admission application to <strong>${SCHOOL_INFO.name}</strong> for <strong>${application.firstName} ${application.lastName}</strong>.</p>
          
          <div class="info-box">
            <h2>Application Details</h2>
            <p><strong>Application Number:</strong> ${application.applicationNumber}</p>
            <p><strong>Student Name:</strong> ${application.firstName} ${application.lastName}</p>
            <p><strong>Grade:</strong> ${application.grade.toUpperCase()}</p>
            <p><strong>Submission Date:</strong> ${new Date(application.submittedAt).toLocaleDateString()}</p>
            <p><strong>Status:</strong> <span style="color: #F59E0B; font-weight: bold;">PENDING REVIEW</span></p>
          </div>
          
          <p>Your application is currently under review. Our admissions team will carefully evaluate the information provided and get back to you within 3-5 business days.</p>
          
          <p><strong>What happens next?</strong></p>
          <ul>
            <li>Our admissions team will review your application</li>
            <li>You will receive an email notification once a decision is made</li>
            <li>You can track your application status using your application number</li>
          </ul>
          
          <center>
            <a href="${SCHOOL_INFO.website}/track-application?number=${application.applicationNumber}" class="button">Track Application Status</a>
          </center>
          
          <p>Please keep your application number (<strong>${application.applicationNumber}</strong>) for future reference.</p>
          
          <p>If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>
          <strong>Admissions Team</strong><br>
          ${SCHOOL_INFO.name}</p>
          
          <div class="footer">
            <p><strong>${SCHOOL_INFO.name}</strong></p>
            <p>${SCHOOL_INFO.address}</p>
            <p>Email: ${SCHOOL_INFO.email} | Phone: ${SCHOOL_INFO.phone}</p>
            <p><a href="${SCHOOL_INFO.website}">${SCHOOL_INFO.website}</a></p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(application.guardianEmail, subject, html);
}

/**
 * Send new application notification to admin
 */
async function sendAdminNotification(application) {
  const subject = `New Application Received - ${application.applicationNumber}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1F2937; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .button { display: inline-block; padding: 12px 30px; background: #6B21A8; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 8px; border-bottom: 1px solid #ddd; }
        td:first-child { font-weight: bold; width: 40%; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 New Application Received</h1>
        </div>
        <div class="content">
          <p>A new admission application has been submitted and requires your review.</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #6B21A8;">Application Information</h3>
            <table>
              <tr><td>Application #</td><td>${application.applicationNumber}</td></tr>
              <tr><td>Student Name</td><td>${application.firstName} ${application.lastName}</td></tr>
              <tr><td>Date of Birth</td><td>${new Date(application.dateOfBirth).toLocaleDateString()}</td></tr>
              <tr><td>Gender</td><td>${application.gender}</td></tr>
              <tr><td>Grade</td><td>${application.grade.toUpperCase()}</td></tr>
              <tr><td>Guardian</td><td>${application.guardianName}</td></tr>
              <tr><td>Email</td><td>${application.guardianEmail}</td></tr>
              <tr><td>Phone</td><td>${application.guardianPhone}</td></tr>
              <tr><td>Address</td><td>${application.address}</td></tr>
              <tr><td>Previous School</td><td>${application.previousSchool || 'N/A'}</td></tr>
              <tr><td>Submitted At</td><td>${new Date(application.submittedAt).toLocaleString()}</td></tr>
            </table>
          </div>
          
          <center>
            <a href="http://localhost:3000/admin/applications/${application.id}" class="button">Review Application</a>
          </center>
          
          <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated notification from the ${SCHOOL_INFO.name} Admissions System.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(SCHOOL_INFO.email, subject, html);
}

/**
 * Send status update notification to parent
 */
async function sendStatusUpdateNotification(application, oldStatus) {
  const statusColors = {
    APPROVED: '#10B981',
    REJECTED: '#EF4444',
    PENDING: '#F59E0B'
  };

  const statusMessages = {
    APPROVED: 'Congratulations! Your application has been approved.',
    REJECTED: 'We regret to inform you that your application was not approved at this time.',
    PENDING: 'Your application status has been updated to pending review.'
  };

  const subject = `Application Status Update - ${application.applicationNumber}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6B21A8 0%, #7E22CE 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .status-box { background: white; padding: 25px; margin: 20px 0; border-left: 6px solid ${statusColors[application.status]}; border-radius: 5px; text-align: center; }
        .status-badge { display: inline-block; padding: 10px 20px; background: ${statusColors[application.status]}; color: white; font-weight: bold; border-radius: 20px; font-size: 18px; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd; color: #666; font-size: 14px; }
        h1 { margin: 0; font-size: 28px; }
        h2 { color: #6B21A8; margin-top: 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📬 Application Status Update</h1>
        </div>
        <div class="content">
          <p>Dear ${application.guardianName},</p>
          
          <p>We have an update regarding the admission application for <strong>${application.firstName} ${application.lastName}</strong>.</p>
          
          <div class="status-box">
            <p style="margin: 0 0 15px 0; font-size: 16px;">Current Status:</p>
            <div class="status-badge">${application.status}</div>
            <p style="margin: 20px 0 0 0; font-size: 16px;">${statusMessages[application.status]}</p>
          </div>
          
          <div class="info-box">
            <h2>Application Details</h2>
            <p><strong>Application Number:</strong> ${application.applicationNumber}</p>
            <p><strong>Student Name:</strong> ${application.firstName} ${application.lastName}</p>
            <p><strong>Grade:</strong> ${application.grade.toUpperCase()}</p>
            <p><strong>Reviewed On:</strong> ${application.reviewedAt ? new Date(application.reviewedAt).toLocaleDateString() : 'N/A'}</p>
          </div>
          
          ${application.status === 'APPROVED' ? `
            <div style="background: #D1FAE5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #065F46; margin-top: 0;">🎉 Next Steps</h3>
              <ol style="color: #065F46;">
                <li>You will receive enrollment details within 24 hours</li>
                <li>Please prepare the required documents for enrollment</li>
                <li>Our admissions team will contact you to schedule an orientation</li>
              </ol>
            </div>
          ` : application.status === 'REJECTED' ? `
            <div style="background: #FEE2E2; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p style="color: #991B1B;">If you have any questions about this decision or would like to discuss future opportunities, please contact our admissions office.</p>
            </div>
          ` : ''}
          
          ${application.notes ? `
            <div class="info-box">
              <h2>Additional Notes</h2>
              <p>${application.notes}</p>
            </div>
          ` : ''}
          
          <p>Thank you for your interest in ${SCHOOL_INFO.name}.</p>
          
          <p>Best regards,<br>
          <strong>Admissions Team</strong><br>
          ${SCHOOL_INFO.name}</p>
          
          <div class="footer">
            <p><strong>${SCHOOL_INFO.name}</strong></p>
            <p>${SCHOOL_INFO.address}</p>
            <p>Email: ${SCHOOL_INFO.email} | Phone: ${SCHOOL_INFO.phone}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(application.guardianEmail, subject, html);
}

/**
 * Core email sending function
 */
async function sendEmail(to, subject, html) {
  try {
    if (!transporter) {
      // Email not configured, log to console
      console.log('\n' + '='.repeat(80));
      console.log('📧 EMAIL (Simulated - Configure SMTP to send real emails)');
      console.log('='.repeat(80));
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log('='.repeat(80) + '\n');
      return { success: true, simulated: true };
    }

    const info = await transporter.sendMail({
      from: currentEmailSettings.fromEmail || `"${SCHOOL_INFO.name}" <${getFallbackFromEmail()}>`,
      to,
      subject,
      html
    });

    console.log(`✅ Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('❌ Email error:', error.message);
    // Don't throw error, just log it - email failures shouldn't break the application
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendApplicationConfirmation,
  sendAdminNotification,
  sendStatusUpdateNotification,
  sendEmail,
  loadEmailSettings,
  getEmailSettingsStatus
};
