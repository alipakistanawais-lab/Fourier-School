const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const ASSIGNMENTS_FILE = path.join(DATA_DIR, 'assignment-posts.json');
const ANNOUNCEMENTS_FILE = path.join(DATA_DIR, 'announcement-posts.json');

async function ensureFile(filePath) {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(filePath);
  } catch (error) {
    await fs.writeFile(filePath, JSON.stringify([], null, 2));
  }
}

async function readList(filePath) {
  await ensureFile(filePath);
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
}

async function saveList(filePath, entries) {
  await fs.writeFile(filePath, JSON.stringify(entries, null, 2));
}

function byNewest(a, b) {
  return Number(new Date(b.createdAt || 0)) - Number(new Date(a.createdAt || 0));
}

async function listAssignments() {
  const entries = await readList(ASSIGNMENTS_FILE);
  return entries.sort(byNewest);
}

async function createAssignment(input) {
  const entries = await readList(ASSIGNMENTS_FILE);
  const next = {
    id: `asgmt-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    title: String(input.title || '').trim(),
    description: String(input.description || '').trim(),
    subject: String(input.subject || '').trim() || null,
    className: String(input.className || '').trim() || null,
    dueDate: input.dueDate || null,
    attachmentUrl: input.attachmentUrl || null,
    attachmentName: input.attachmentName || null,
    attachmentMimeType: input.attachmentMimeType || null,
    attachmentSize: Number(input.attachmentSize || 0) || null,
    submissions: [],
    createdById: input.createdById || null,
    createdByName: input.createdByName || null,
    createdByEmail: input.createdByEmail || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  entries.unshift(next);
  await saveList(ASSIGNMENTS_FILE, entries);
  return next;
}

function normalizeSubmission(current = {}, updates = {}) {
  return {
    ...current,
    studentId: String(updates.studentId ?? current.studentId ?? '').trim() || null,
    studentName: String(updates.studentName ?? current.studentName ?? '').trim() || null,
    studentNumber: String(updates.studentNumber ?? current.studentNumber ?? '').trim() || null,
    submissionText: String(updates.submissionText ?? current.submissionText ?? '').trim() || null,
    attachmentUrl: updates.attachmentUrl ?? current.attachmentUrl ?? null,
    attachmentName: updates.attachmentName ?? current.attachmentName ?? null,
    attachmentMimeType: updates.attachmentMimeType ?? current.attachmentMimeType ?? null,
    attachmentSize: Number(updates.attachmentSize ?? current.attachmentSize ?? 0) || null,
    status: String(updates.status ?? current.status ?? 'SUBMITTED').trim().toUpperCase(),
    score: updates.score === null || updates.score === undefined || updates.score === '' ? null : Number(updates.score),
    feedback: String(updates.feedback ?? current.feedback ?? '').trim() || null,
    reviewedById: updates.reviewedById ?? current.reviewedById ?? null,
    reviewedByName: updates.reviewedByName ?? current.reviewedByName ?? null,
    reviewedAt: updates.reviewedAt ?? current.reviewedAt ?? null,
    updatedAt: new Date().toISOString()
  };
}

async function upsertAssignmentSubmission(assignmentId, studentId, updates = {}) {
  const entries = await readList(ASSIGNMENTS_FILE);
  const assignmentIndex = entries.findIndex((item) => item.id === assignmentId);
  if (assignmentIndex < 0) {
    return null;
  }

  const assignment = entries[assignmentIndex];
  const submissions = Array.isArray(assignment.submissions) ? assignment.submissions : [];
  const submissionIndex = submissions.findIndex((item) => String(item.studentId || '') === String(studentId || ''));
  const now = new Date().toISOString();

  if (submissionIndex >= 0) {
    const current = submissions[submissionIndex];
    submissions[submissionIndex] = {
      ...normalizeSubmission(current, updates),
      id: current.id,
      createdAt: current.createdAt || now
    };
  } else {
    submissions.unshift({
      ...normalizeSubmission({}, updates),
      id: `sub-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      createdAt: now
    });
  }

  entries[assignmentIndex] = {
    ...assignment,
    submissions,
    updatedAt: now
  };

  await saveList(ASSIGNMENTS_FILE, entries);
  return entries[assignmentIndex];
}

async function updateAssignmentSubmission(assignmentId, submissionId, updates = {}) {
  const entries = await readList(ASSIGNMENTS_FILE);
  const assignmentIndex = entries.findIndex((item) => item.id === assignmentId);
  if (assignmentIndex < 0) {
    return null;
  }

  const assignment = entries[assignmentIndex];
  const submissions = Array.isArray(assignment.submissions) ? assignment.submissions : [];
  const submissionIndex = submissions.findIndex((item) => item.id === submissionId);
  if (submissionIndex < 0) {
    return null;
  }

  const current = submissions[submissionIndex];
  submissions[submissionIndex] = {
    ...normalizeSubmission(current, updates),
    id: current.id,
    createdAt: current.createdAt || new Date().toISOString()
  };

  entries[assignmentIndex] = {
    ...assignment,
    submissions,
    updatedAt: new Date().toISOString()
  };

  await saveList(ASSIGNMENTS_FILE, entries);
  return {
    assignment: entries[assignmentIndex],
    submission: submissions[submissionIndex]
  };
}

async function findAssignmentById(id) {
  const entries = await readList(ASSIGNMENTS_FILE);
  return entries.find((item) => item.id === id) || null;
}

async function updateAssignment(id, updates = {}) {
  const entries = await readList(ASSIGNMENTS_FILE);
  const index = entries.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const current = entries[index];
  const next = {
    ...current,
    title: String(updates.title ?? current.title ?? '').trim(),
    description: String(updates.description ?? current.description ?? '').trim(),
    subject: String(updates.subject ?? current.subject ?? '').trim() || null,
    className: String(updates.className ?? current.className ?? '').trim() || null,
    dueDate: Object.prototype.hasOwnProperty.call(updates, 'dueDate') ? (updates.dueDate || null) : (current.dueDate || null),
    updatedAt: new Date().toISOString()
  };

  entries[index] = next;
  await saveList(ASSIGNMENTS_FILE, entries);
  return next;
}

async function deleteAssignment(id) {
  const entries = await readList(ASSIGNMENTS_FILE);
  const index = entries.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const [removed] = entries.splice(index, 1);
  await saveList(ASSIGNMENTS_FILE, entries);
  return removed;
}

async function listAnnouncements() {
  const entries = await readList(ANNOUNCEMENTS_FILE);
  return entries.sort(byNewest);
}

async function createAnnouncement(input) {
  const entries = await readList(ANNOUNCEMENTS_FILE);
  const next = {
    id: `ann-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    title: String(input.title || '').trim(),
    message: String(input.message || '').trim(),
    createdById: input.createdById || null,
    createdByName: input.createdByName || null,
    createdByEmail: input.createdByEmail || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  entries.unshift(next);
  await saveList(ANNOUNCEMENTS_FILE, entries);
  return next;
}

async function findAnnouncementById(id) {
  const entries = await readList(ANNOUNCEMENTS_FILE);
  return entries.find((item) => item.id === id) || null;
}

async function updateAnnouncement(id, updates = {}) {
  const entries = await readList(ANNOUNCEMENTS_FILE);
  const index = entries.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const current = entries[index];
  const next = {
    ...current,
    title: String(updates.title ?? current.title ?? '').trim(),
    message: String(updates.message ?? updates.body ?? current.message ?? '').trim(),
    updatedAt: new Date().toISOString()
  };

  entries[index] = next;
  await saveList(ANNOUNCEMENTS_FILE, entries);
  return next;
}

async function deleteAnnouncement(id) {
  const entries = await readList(ANNOUNCEMENTS_FILE);
  const index = entries.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const [removed] = entries.splice(index, 1);
  await saveList(ANNOUNCEMENTS_FILE, entries);
  return removed;
}

async function ensureStorage() {
  await Promise.all([ensureFile(ASSIGNMENTS_FILE), ensureFile(ANNOUNCEMENTS_FILE)]);
}

module.exports = {
  ensureStorage,
  listAssignments,
  createAssignment,
  findAssignmentById,
  updateAssignment,
  deleteAssignment,
  upsertAssignmentSubmission,
  updateAssignmentSubmission,
  listAnnouncements,
  createAnnouncement,
  findAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
};
