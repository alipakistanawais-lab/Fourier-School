const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const DOCS_FILE = path.join(DATA_DIR, 'student-documents.json');
const UPLOAD_DIR = path.join(__dirname, '../uploads/documents');

async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  try {
    await fs.access(DOCS_FILE);
  } catch {
    await fs.writeFile(DOCS_FILE, JSON.stringify([], null, 2));
  }
}

async function readDocuments() {
  await ensureStorage();
  try {
    const data = await fs.readFile(DOCS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeDocuments(documents) {
  await ensureStorage();
  await fs.writeFile(DOCS_FILE, JSON.stringify(documents, null, 2));
}

async function listByStudent(studentId) {
  const allDocs = await readDocuments();
  return allDocs
    .filter((doc) => doc.studentId === studentId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function findById(id) {
  const allDocs = await readDocuments();
  return allDocs.find((doc) => doc.id === id) || null;
}

async function create(docData) {
  const allDocs = await readDocuments();
  const newDoc = {
    id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ...docData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  allDocs.push(newDoc);
  await writeDocuments(allDocs);
  return newDoc;
}

module.exports = {
  ensureStorage,
  listByStudent,
  findById,
  create,
  UPLOAD_DIR
};
