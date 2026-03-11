const fs = require('fs').promises;
const path = require('path');

const REQUESTS_FILE = path.join(__dirname, '..', 'data', 'parent-student-requests.json');
const RELATIONSHIPS_FILE = path.join(__dirname, '..', 'data', 'parent-student-relationships.json');

async function ensureFile(filePath, defaultValue = []) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2));
  }
}

async function initParentStudentLinkFiles() {
  await ensureFile(REQUESTS_FILE, []);
  await ensureFile(RELATIONSHIPS_FILE, []);
}

async function readJson(filePath) {
  await ensureFile(filePath, []);
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function saveJson(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

function normalizeStatus(status, fallback = 'PENDING') {
  const normalized = String(status || fallback).trim().toUpperCase();
  if (['PENDING', 'APPROVED', 'REJECTED'].includes(normalized)) {
    return normalized;
  }
  return fallback;
}

async function getRequests(filters = {}) {
  const requests = await readJson(REQUESTS_FILE);
  const { parentId, studentId, status } = filters;

  return requests
    .filter((item) => {
      if (parentId && item.parentId !== parentId) return false;
      if (studentId && item.studentId !== studentId) return false;
      if (status && normalizeStatus(item.status) !== normalizeStatus(status)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

async function getRequestById(id) {
  const requests = await readJson(REQUESTS_FILE);
  return requests.find((item) => item.id === id) || null;
}

async function findLatestRequestByPair(parentId, studentId) {
  const requests = await getRequests({ parentId, studentId });
  return requests[0] || null;
}

async function createRequest(data) {
  const requests = await readJson(REQUESTS_FILE);
  const now = new Date().toISOString();

  const newRequest = {
    id: data.id || `psr-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    parentId: data.parentId,
    studentId: data.studentId,
    status: normalizeStatus(data.status, 'PENDING'),
    createdAt: data.createdAt || now,
    approvedAt: data.approvedAt || null,
    updatedAt: data.updatedAt || now
  };

  requests.unshift(newRequest);
  await saveJson(REQUESTS_FILE, requests);
  return newRequest;
}

async function updateRequest(id, updateData) {
  const requests = await readJson(REQUESTS_FILE);
  const index = requests.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const next = {
    ...requests[index],
    ...updateData,
    status: updateData.status ? normalizeStatus(updateData.status, requests[index].status) : requests[index].status,
    updatedAt: new Date().toISOString()
  };

  requests[index] = next;
  await saveJson(REQUESTS_FILE, requests);
  return next;
}

async function getRelationships(filters = {}) {
  const relationships = await readJson(RELATIONSHIPS_FILE);
  const { parentId, studentId, active } = filters;

  return relationships
    .filter((item) => {
      if (parentId && item.parentId !== parentId) return false;
      if (studentId && item.studentId !== studentId) return false;
      if (typeof active === 'boolean' && Boolean(item.active) !== active) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

async function findRelationshipByPair(parentId, studentId) {
  const relationships = await readJson(RELATIONSHIPS_FILE);
  return relationships.find((item) => item.parentId === parentId && item.studentId === studentId) || null;
}

async function createRelationship(data) {
  const relationships = await readJson(RELATIONSHIPS_FILE);
  const now = new Date().toISOString();

  const duplicate = relationships.find((item) => item.parentId === data.parentId && item.studentId === data.studentId);
  if (duplicate) {
    return duplicate;
  }

  const newRelationship = {
    id: data.id || `psrel-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    parentId: data.parentId,
    studentId: data.studentId,
    active: typeof data.active === 'boolean' ? data.active : true,
    createdAt: data.createdAt || now,
    updatedAt: data.updatedAt || now
  };

  relationships.unshift(newRelationship);
  await saveJson(RELATIONSHIPS_FILE, relationships);
  return newRelationship;
}

async function updateRelationship(id, updateData) {
  const relationships = await readJson(RELATIONSHIPS_FILE);
  const index = relationships.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const next = {
    ...relationships[index],
    ...updateData,
    updatedAt: new Date().toISOString()
  };

  relationships[index] = next;
  await saveJson(RELATIONSHIPS_FILE, relationships);
  return next;
}

module.exports = {
  initParentStudentLinkFiles,
  getRequests,
  getRequestById,
  findLatestRequestByPair,
  createRequest,
  updateRequest,
  getRelationships,
  findRelationshipByPair,
  createRelationship,
  updateRelationship
};
