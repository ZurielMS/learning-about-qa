import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import { hashPassword } from './auth.js';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  target_level: string;
  created_at: string;
}

export interface ProgressRecord {
  user_id: string;
  lesson_id: string;
  completed: boolean;
  exercise_completed: boolean;
  quiz_score: number | null;
  notes: string;
  updated_at: string;
}

interface DbAdapter {
  kind: 'postgres' | 'sqlite';
  init(): Promise<void>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(user: UserRecord): Promise<UserRecord>;
  updateUserPassword(userId: string, passwordHash: string): Promise<void>;
  createPasswordReset(record: {
    id: string;
    user_id: string;
    code_hash: string;
    expires_at: string;
    created_at: string;
  }): Promise<void>;
  consumePasswordReset(userId: string, codeHash: string): Promise<boolean>;
  getProgressByUser(userId: string): Promise<ProgressRecord[]>;
  upsertProgress(record: Omit<ProgressRecord, 'updated_at'> & { updated_at?: string }): Promise<ProgressRecord>;
}

function createPgAdapter(connectionString: string): DbAdapter {
  const isLocal =
    connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  const pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  return {
    kind: 'postgres',
    async init() {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          target_level TEXT NOT NULL DEFAULT 'senior',
          created_at TEXT NOT NULL
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS lesson_progress (
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          lesson_id TEXT NOT NULL,
          completed BOOLEAN NOT NULL DEFAULT FALSE,
          exercise_completed BOOLEAN NOT NULL DEFAULT FALSE,
          quiz_score INTEGER,
          notes TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL,
          PRIMARY KEY (user_id, lesson_id)
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS password_resets (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          code_hash TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          used BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TEXT NOT NULL
        );
      `);
    },
    async findUserByEmail(email: string) {
      const { rows } = await pool.query<UserRecord>(
        'SELECT id, name, email, password_hash, target_level, created_at FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
        [email]
      );
      return rows[0] ?? null;
    },
    async findUserById(id: string) {
      const { rows } = await pool.query<UserRecord>(
        'SELECT id, name, email, password_hash, target_level, created_at FROM users WHERE id = $1 LIMIT 1',
        [id]
      );
      return rows[0] ?? null;
    },
    async createUser(user: UserRecord) {
      await pool.query(
        'INSERT INTO users (id, name, email, password_hash, target_level, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
        [user.id, user.name, user.email.toLowerCase(), user.password_hash, user.target_level, user.created_at]
      );
      return user;
    },
    async updateUserPassword(userId: string, passwordHash: string) {
      await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
    },
    async createPasswordReset(record) {
      await pool.query('UPDATE password_resets SET used = TRUE WHERE user_id = $1 AND used = FALSE', [
        record.user_id,
      ]);
      await pool.query(
        'INSERT INTO password_resets (id, user_id, code_hash, expires_at, used, created_at) VALUES ($1, $2, $3, $4, FALSE, $5)',
        [record.id, record.user_id, record.code_hash, record.expires_at, record.created_at]
      );
    },
    async consumePasswordReset(userId: string, codeHash: string) {
      const now = new Date().toISOString();
      const { rows } = await pool.query<{ id: string }>(
        `UPDATE password_resets
         SET used = TRUE
         WHERE id = (
           SELECT id FROM password_resets
           WHERE user_id = $1 AND code_hash = $2 AND used = FALSE AND expires_at > $3
           ORDER BY created_at DESC
           LIMIT 1
         )
         RETURNING id`,
        [userId, codeHash, now]
      );
      return rows.length > 0;
    },
    async getProgressByUser(userId: string) {
      const { rows } = await pool.query<{
        user_id: string;
        lesson_id: string;
        completed: boolean;
        exercise_completed: boolean;
        quiz_score: number | null;
        notes: string;
        updated_at: string;
      }>(
        'SELECT user_id, lesson_id, completed, exercise_completed, quiz_score, notes, updated_at FROM lesson_progress WHERE user_id = $1',
        [userId]
      );
      return rows;
    },
    async upsertProgress(record) {
      const updatedAt = record.updated_at ?? new Date().toISOString();
      const { rows } = await pool.query<ProgressRecord>(
        `INSERT INTO lesson_progress (user_id, lesson_id, completed, exercise_completed, quiz_score, notes, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id, lesson_id) DO UPDATE SET
           completed = EXCLUDED.completed,
           exercise_completed = EXCLUDED.exercise_completed,
           quiz_score = EXCLUDED.quiz_score,
           notes = EXCLUDED.notes,
           updated_at = EXCLUDED.updated_at
         RETURNING user_id, lesson_id, completed, exercise_completed, quiz_score, notes, updated_at`,
        [
          record.user_id,
          record.lesson_id,
          record.completed,
          record.exercise_completed,
          record.quiz_score,
          record.notes,
          updatedAt,
        ]
      );
      return rows[0];
    },
  };
}

async function createSqliteAdapter(): Promise<DbAdapter> {
  const { DatabaseSync } = await import('node:sqlite');
  const dataDir = path.join(process.cwd(), 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'learning_qa.db');
  const db = new DatabaseSync(dbPath);

  return {
    kind: 'sqlite',
    async init() {
      db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          target_level TEXT NOT NULL DEFAULT 'senior',
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS lesson_progress (
          user_id TEXT NOT NULL,
          lesson_id TEXT NOT NULL,
          completed INTEGER NOT NULL DEFAULT 0,
          exercise_completed INTEGER NOT NULL DEFAULT 0,
          quiz_score INTEGER,
          notes TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL,
          PRIMARY KEY (user_id, lesson_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS password_resets (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          used INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `);
    },
    async findUserByEmail(email: string) {
      const row = db
        .prepare(
          'SELECT id, name, email, password_hash, target_level, created_at FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1'
        )
        .get(email) as UserRecord | undefined;
      return row ?? null;
    },
    async findUserById(id: string) {
      const row = db
        .prepare(
          'SELECT id, name, email, password_hash, target_level, created_at FROM users WHERE id = ? LIMIT 1'
        )
        .get(id) as UserRecord | undefined;
      return row ?? null;
    },
    async createUser(user: UserRecord) {
      db.prepare(
        'INSERT INTO users (id, name, email, password_hash, target_level, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(
        user.id,
        user.name,
        user.email.toLowerCase(),
        user.password_hash,
        user.target_level,
        user.created_at
      );
      return user;
    },
    async updateUserPassword(userId: string, passwordHash: string) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId);
    },
    async createPasswordReset(record) {
      db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(
        record.user_id
      );
      db.prepare(
        'INSERT INTO password_resets (id, user_id, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
      ).run(record.id, record.user_id, record.code_hash, record.expires_at, record.created_at);
    },
    async consumePasswordReset(userId: string, codeHash: string) {
      const now = new Date().toISOString();
      const row = db
        .prepare(
          `SELECT id FROM password_resets
           WHERE user_id = ? AND code_hash = ? AND used = 0 AND expires_at > ?
           ORDER BY created_at DESC
           LIMIT 1`
        )
        .get(userId, codeHash, now) as { id: string } | undefined;
      if (!row) return false;
      const result = db
        .prepare('UPDATE password_resets SET used = 1 WHERE id = ? AND used = 0')
        .run(row.id);
      return Number(result.changes) > 0;
    },
    async getProgressByUser(userId: string) {
      const rows = db
        .prepare(
          'SELECT user_id, lesson_id, completed, exercise_completed, quiz_score, notes, updated_at FROM lesson_progress WHERE user_id = ?'
        )
        .all(userId) as Array<{
        user_id: string;
        lesson_id: string;
        completed: number;
        exercise_completed: number;
        quiz_score: number | null;
        notes: string;
        updated_at: string;
      }>;
      return rows.map((r) => ({
        ...r,
        completed: Boolean(r.completed),
        exercise_completed: Boolean(r.exercise_completed),
      }));
    },
    async upsertProgress(record) {
      const updatedAt = record.updated_at ?? new Date().toISOString();
      db.prepare(
        `INSERT INTO lesson_progress (user_id, lesson_id, completed, exercise_completed, quiz_score, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET
           completed = excluded.completed,
           exercise_completed = excluded.exercise_completed,
           quiz_score = excluded.quiz_score,
           notes = excluded.notes,
           updated_at = excluded.updated_at`
      ).run(
        record.user_id,
        record.lesson_id,
        record.completed ? 1 : 0,
        record.exercise_completed ? 1 : 0,
        record.quiz_score,
        record.notes,
        updatedAt
      );
      return {
        user_id: record.user_id,
        lesson_id: record.lesson_id,
        completed: record.completed,
        exercise_completed: record.exercise_completed,
        quiz_score: record.quiz_score,
        notes: record.notes,
        updated_at: updatedAt,
      };
    },
  };
}

let adapterInstance: DbAdapter | null = null;

export async function getDb(): Promise<DbAdapter> {
  if (adapterInstance) return adapterInstance;

  if (process.env.DATABASE_URL) {
    adapterInstance = createPgAdapter(process.env.DATABASE_URL);
  } else {
    adapterInstance = await createSqliteAdapter();
  }
  await adapterInstance.init();

  // Seed a demo user for immediate exploration
  const demoEmail = 'demo@learningqa.dev';
  const existingDemo = await adapterInstance.findUserByEmail(demoEmail);
  if (!existingDemo) {
    const demoUser: UserRecord = {
      id: 'demo-user-qa-2026',
      name: 'Alex QA (Demo)',
      email: demoEmail,
      password_hash: hashPassword('QA2026!'),
      target_level: 'senior',
      created_at: new Date().toISOString(),
    };
    await adapterInstance.createUser(demoUser);
    await adapterInstance.upsertProgress({
      user_id: demoUser.id,
      lesson_id: 'basic-1-qa-mindset',
      completed: true,
      exercise_completed: true,
      quiz_score: 100,
      notes: 'QA previene defectos en el proceso; QC los detecta en el producto.',
    });
  }

  return adapterInstance;
}
