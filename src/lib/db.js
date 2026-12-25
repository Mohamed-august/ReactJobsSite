import { createClient } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const LOCAL_DB_URL = 'file:data/jobs.db';
const SEED_PATH = path.join(process.cwd(), 'public', 'jobs.json');

function getClient() {
  if (!globalThis.__reactJobsTursoClient) {
    const url = process.env.TURSO_DATABASE_URL || LOCAL_DB_URL;
    if (url.startsWith('file:')) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    globalThis.__reactJobsTursoClient = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return globalThis.__reactJobsTursoClient;
}

async function initDatabase() {
  const db = getClient();

  await db.execute(`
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

  const countResult = await db.execute('SELECT COUNT(*) as count FROM jobs');
  const count = Number(countResult.rows[0]?.count ?? 0);

  if (count === 0 && fs.existsSync(SEED_PATH)) {
    const raw = fs.readFileSync(SEED_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const seedJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];

    for (const job of seedJobs) {
      await db.execute({
        sql: `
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
        `,
        args: [
          job.title || '',
          job.type || 'Full-Time',
          job.description || '',
          job.location || '',
          job.salary || '',
          job.company?.name || '',
          job.company?.description || '',
          job.company?.contactEmail || '',
          job.company?.contactPhone || '',
        ],
      });
    }
  }
}

async function getDb() {
  if (!globalThis.__reactJobsInitPromise) {
    globalThis.__reactJobsInitPromise = initDatabase().catch((err) => {
      globalThis.__reactJobsInitPromise = null;
      throw err;
    });
  }
  await globalThis.__reactJobsInitPromise;
  return getClient();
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

export async function getAllJobs(limit) {
  const db = await getDb();
  if (typeof limit === 'number' && limit > 0) {
    const result = await db.execute({
      sql: 'SELECT * FROM jobs ORDER BY id DESC LIMIT ?',
      args: [limit],
    });
    return result.rows.map(mapRowToJob);
  }
  const result = await db.execute('SELECT * FROM jobs ORDER BY id DESC');
  return result.rows.map(mapRowToJob);
}

export async function getJobById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const db = await getDb();
  const result = await db.execute({
    sql: 'SELECT * FROM jobs WHERE id = ?',
    args: [numericId],
  });
  return mapRowToJob(result.rows[0]);
}

export async function createJob(job) {
  const db = await getDb();
  const result = await db.execute({
    sql: `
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
    `,
    args: [
      job.title.trim(),
      job.type.trim(),
      (job.description || '').trim(),
      job.location.trim(),
      job.salary.trim(),
      job.company.name.trim(),
      (job.company.description || '').trim(),
      job.company.contactEmail.trim(),
      (job.company.contactPhone || '').trim(),
    ],
  });

  return getJobById(Number(result.lastInsertRowid));
}

export async function updateJob(id, job) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const db = await getDb();
  const result = await db.execute({
    sql: `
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
    `,
    args: [
      job.title.trim(),
      job.type.trim(),
      (job.description || '').trim(),
      job.location.trim(),
      job.salary.trim(),
      job.company.name.trim(),
      (job.company.description || '').trim(),
      job.company.contactEmail.trim(),
      (job.company.contactPhone || '').trim(),
      numericId,
    ],
  });

  if (result.rowsAffected === 0) {
    return null;
  }
  return getJobById(numericId);
}

export async function deleteJob(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return false;
  }
  const db = await getDb();
  const result = await db.execute({
    sql: 'DELETE FROM jobs WHERE id = ?',
    args: [numericId],
  });
  return result.rowsAffected > 0;
}
