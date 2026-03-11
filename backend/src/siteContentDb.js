const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SITE_CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const ALLOWED_SECTIONS = new Set(['news', 'events', 'careers', 'alumni-success']);

async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(SITE_CONTENT_FILE);
  } catch {
    const initial = {
      news: [],
      events: [],
      careers: [],
      'alumni-success': []
    };
    await fs.writeFile(SITE_CONTENT_FILE, JSON.stringify(initial, null, 2));
  }
}

function normalizeSection(section) {
  return String(section || '').trim().toLowerCase();
}

function isSupportedSection(section) {
  return ALLOWED_SECTIONS.has(normalizeSection(section));
}

async function readStore() {
  await ensureStorage();
  const raw = await fs.readFile(SITE_CONTENT_FILE, 'utf8');
  const parsed = JSON.parse(raw || '{}');

  const next = {
    news: Array.isArray(parsed.news) ? parsed.news : [],
    events: Array.isArray(parsed.events) ? parsed.events : [],
    careers: Array.isArray(parsed.careers) ? parsed.careers : [],
    'alumni-success': Array.isArray(parsed['alumni-success']) ? parsed['alumni-success'] : []
  };

  return next;
}

async function saveStore(store) {
  await fs.writeFile(SITE_CONTENT_FILE, JSON.stringify(store, null, 2));
}

function byNewest(a, b) {
  return Number(new Date(b.updatedAt || b.createdAt || 0)) - Number(new Date(a.updatedAt || a.createdAt || 0));
}

function normalizeItem(input = {}, current = null) {
  return {
    title: String(input.title ?? current?.title ?? '').trim(),
    description: String(input.description ?? current?.description ?? '').trim(),
    date: String(input.date ?? current?.date ?? '').trim() || null,
    tag: String(input.tag ?? current?.tag ?? '').trim() || null,
    imageUrl: String(input.imageUrl ?? current?.imageUrl ?? '').trim() || null,
    linkUrl: String(input.linkUrl ?? current?.linkUrl ?? '').trim() || null
  };
}

async function listBySection(section) {
  const normalized = normalizeSection(section);
  if (!isSupportedSection(normalized)) {
    return null;
  }

  const store = await readStore();
  return [...store[normalized]].sort(byNewest);
}

async function findById(section, id) {
  const normalized = normalizeSection(section);
  if (!isSupportedSection(normalized)) {
    return null;
  }

  const store = await readStore();
  return store[normalized].find((item) => item.id === id) || null;
}

async function create(section, input = {}, meta = {}) {
  const normalized = normalizeSection(section);
  if (!isSupportedSection(normalized)) {
    return null;
  }

  const store = await readStore();
  const now = new Date().toISOString();
  const next = {
    id: `content-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    ...normalizeItem(input),
    section: normalized,
    createdById: meta.createdById || null,
    createdByName: meta.createdByName || null,
    createdByEmail: meta.createdByEmail || null,
    createdAt: now,
    updatedAt: now
  };

  store[normalized].unshift(next);
  await saveStore(store);
  return next;
}

async function update(section, id, updates = {}) {
  const normalized = normalizeSection(section);
  if (!isSupportedSection(normalized)) {
    return null;
  }

  const store = await readStore();
  const index = store[normalized].findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const current = store[normalized][index];
  const next = {
    ...current,
    ...normalizeItem(updates, current),
    updatedAt: new Date().toISOString()
  };

  store[normalized][index] = next;
  await saveStore(store);
  return next;
}

async function remove(section, id) {
  const normalized = normalizeSection(section);
  if (!isSupportedSection(normalized)) {
    return null;
  }

  const store = await readStore();
  const index = store[normalized].findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }

  const [removed] = store[normalized].splice(index, 1);
  await saveStore(store);
  return removed;
}

module.exports = {
  ensureStorage,
  isSupportedSection,
  listBySection,
  findById,
  create,
  update,
  remove
};
