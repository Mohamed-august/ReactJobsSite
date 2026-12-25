import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'jobs.db');
const SEED_PATH = path.join(process.cwd(), 'public', 'jobs.json');

function initDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT DEFAULT '',
      location TEXT NOT NULL,
      salary TEXT NOT NULL,
      company_name TEXT NOT NULL,
      company_description TEXT DEFAULT '',
      company_contact_email TEXT NOT NULL,
      company_contact_phone TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  const countRow = db.prepare('SELECT COUNT(*) as count FROM jobs').get();
  if (countRow && countRow.count === 0 && fs.existsSync(SEED_PATH)) {
    const raw = fs.readFileSync(SEED_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const seedJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];

    const insert = db.prepare(`
      INSERT INTO jobs (
        title,
        type,
        description,
        location,
        salary,
        company_name,
        company_description,
        company_contact_email,
        company_contact_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const job of seedJobs) {
      insert.run(
        job.title || '',
        job.type || 'Full-Time',
        job.description || '',
        job.location || '',
        job.salary || '',
        job.company?.name || '',
        job.company?.description || '',
        job.company?.contactEmail || '',
        job.company?.contactPhone || ''
      );
    }
  }

  return db;
}

export function getDb() {
  if (!globalThis.__reactJobsDb) {
    globalThis.__reactJobsDb = initDatabase();
  }
  return globalThis.__reactJobsDb;
}

function mapRowToJob(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    title: row.title,
    type: row.type,
    description: row.description || '',
    location: row.location,
    salary: row.salary,
    company: {
      name: row.company_name,
      description: row.company_description || '',
      contactEmail: row.company_contact_email,
      contactPhone: row.company_contact_phone || '',
    },
    createdAt: row.created_at,
  };
}

export function getAllJobs(limit) {
  const db = getDb();
  if (typeof limit === 'number' && limit > 0) {
    const rows = db.prepare('SELECT * FROM jobs ORDER BY id DESC LIMIT ?').all(limit);
    return rows.map(mapRowToJob);
  }
  const rows = db.prepare('SELECT * FROM jobs ORDER BY id DESC').all();
  return rows.map(mapRowToJob);
}

export function getJobById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const db = getDb();
  const row = db.prepare('SELECT * FROM jobs WHERE id = ?').get(numericId);
  return mapRowToJob(row);
}

export function createJob(job) {
  const db = getDb();
  const result = db
    .prepare(`
      INSERT INTO jobs (
        title,
        type,
        description,
        location,
        salary,
        company_name,
        company_description,
        company_contact_email,
        company_contact_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      job.title.trim(),
      job.type.trim(),
      (job.description || '').trim(),
      job.location.trim(),
      job.salary.trim(),
      job.company.name.trim(),
      (job.company.description || '').trim(),
      job.company.contactEmail.trim(),
      (job.company.contactPhone || '').trim()
    );

  return getJobById(result.lastInsertRowid);
}

export function updateJob(id, job) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const db = getDb();
  const result = db
    .prepare(`
      UPDATE jobs
      SET
        title = ?,
        type = ?,
        description = ?,
        location = ?,
        salary = ?,
        company_name = ?,
        company_description = ?,
        company_contact_email = ?,
        company_contact_phone = ?
      WHERE id = ?
    `)
    .run(
      job.title.trim(),
      job.type.trim(),
      (job.description || '').trim(),
      job.location.trim(),
      job.salary.trim(),
      job.company.name.trim(),
      (job.company.description || '').trim(),
      job.company.contactEmail.trim(),
      (job.company.contactPhone || '').trim(),
      numericId
    );

  if (result.changes === 0) {
    return null;
  }
  return getJobById(numericId);
}

export function deleteJob(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return false;
  }
  const db = getDb();
  const result = db.prepare('DELETE FROM jobs WHERE id = ?').run(numericId);
  return result.changes > 0;
}
