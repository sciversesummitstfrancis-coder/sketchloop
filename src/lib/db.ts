import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

export type TutorMode = 'topic' | 'homework' | 'exam'

export interface UserRow {
  id: string
  email: string
  name: string
  password_hash: string
  created_at: string
}

export interface LessonRow {
  id: string
  owner_id: string
  user_id: string | null
  mode: TutorMode
  topic: string
  title: string
  language: string
  tutor_id: string | null
  status: string
  notes: string | null
  quiz: string | null
  canvas: string | null
  created_at: string
  updated_at: string
}

export interface MessageRow {
  id: number
  lesson_id: string
  role: 'user' | 'tutor'
  content: string
  scene: string | null
  meta: string | null
  created_at: string
}

export interface AttachmentRow {
  id: string
  lesson_id: string
  kind: 'file' | 'url'
  name: string
  mime: string | null
  size: number | null
  url: string | null
  text_content: string
  created_at: string
}

const globalForDb = globalThis as unknown as { __sketchloopDb?: Database.Database }

function openDatabase(): Database.Database {
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'sketchloop.sqlite')
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })
  const database = new Database(dbPath)
  // Set the busy timeout before any write pragma: parallel build workers can open
  // the same database at once, and switching journal mode would otherwise fail.
  database.pragma('busy_timeout = 10000')
  try {
    database.pragma('journal_mode = WAL')
  } catch (error) {
    if (!/SQLITE_BUSY|database is locked/i.test(String(error))) throw error
  }
  database.pragma('foreign_keys = ON')
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      mode TEXT NOT NULL,
      topic TEXT NOT NULL,
      title TEXT NOT NULL,
      language TEXT NOT NULL,
      tutor_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT,
      quiz TEXT,
      canvas TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_lessons_owner ON lessons(owner_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      scene TEXT,
      meta TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_messages_lesson ON messages(lesson_id, id);
    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      mime TEXT,
      size INTEGER,
      url TEXT,
      text_content TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_attachments_lesson ON attachments(lesson_id);
  `)

  const columns = database.prepare('PRAGMA table_info(lessons)').all() as { name: string }[]
  if (!columns.some((column) => column.name === 'canvas')) {
    database.exec('ALTER TABLE lessons ADD COLUMN canvas TEXT')
  }
  if (!columns.some((column) => column.name === 'tutor_id')) {
    database.exec('ALTER TABLE lessons ADD COLUMN tutor_id TEXT')
  }
  return database
}

export const db = globalForDb.__sketchloopDb ?? openDatabase()
if (process.env.NODE_ENV !== 'production') globalForDb.__sketchloopDb = db

const now = () => new Date().toISOString()

export function createUser(email: string, name: string, passwordHash: string): UserRow {
  const user: UserRow = {
    id: crypto.randomUUID(),
    email,
    name,
    password_hash: passwordHash,
    created_at: now(),
  }
  db.prepare(
    'INSERT INTO users (id, email, name, password_hash, created_at) VALUES (@id, @email, @name, @password_hash, @created_at)',
  ).run(user)
  return user
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined
}

export function findUserById(id: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined
}

export function createSession(userId: string, tokenHash: string, expiresAt: number): void {
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)',
  ).run(tokenHash, userId, expiresAt, now())
}

export function findSessionUser(tokenHash: string): UserRow | undefined {
  return db
    .prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(tokenHash, Date.now()) as UserRow | undefined
}

export function deleteSession(tokenHash: string): void {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
}

export function deleteExpiredSessions(): void {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
}

export function createLesson(input: {
  id: string
  ownerId: string
  userId: string | null
  mode: TutorMode
  topic: string
  title: string
  language: string
  tutorId: string | null
}): LessonRow {
  const lesson: LessonRow = {
    ...input,
    owner_id: input.ownerId,
    user_id: input.userId,
    tutor_id: input.tutorId,
    status: 'active',
    notes: null,
    quiz: null,
    canvas: null,
    created_at: now(),
    updated_at: now(),
  }
  db.prepare(
    `INSERT INTO lessons (id, owner_id, user_id, mode, topic, title, language, tutor_id, status, notes, quiz, canvas, created_at, updated_at)
     VALUES (@id, @owner_id, @user_id, @mode, @topic, @title, @language, @tutor_id, @status, @notes, @quiz, @canvas, @created_at, @updated_at)`,
  ).run(lesson)
  return lesson
}

export function getLesson(id: string): LessonRow | undefined {
  return db.prepare('SELECT * FROM lessons WHERE id = ?').get(id) as LessonRow | undefined
}

export function listLessons(ownerId: string): LessonRow[] {
  return db
    .prepare('SELECT * FROM lessons WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 100')
    .all(ownerId) as LessonRow[]
}

export function updateLesson(
  id: string,
  patch: Partial<Pick<LessonRow, 'title' | 'status' | 'notes' | 'quiz' | 'canvas' | 'language' | 'tutor_id'>>,
): void {
  const fields: string[] = []
  const values: unknown[] = []
  for (const [key, value] of Object.entries(patch)) {
    fields.push(`${key} = ?`)
    values.push(value)
  }
  if (fields.length === 0) return
  fields.push('updated_at = ?')
  values.push(now(), id)
  db.prepare(`UPDATE lessons SET ${fields.join(', ')} WHERE id = ?`).run(...values)
}

export function deleteLesson(id: string): void {
  db.prepare('DELETE FROM lessons WHERE id = ?').run(id)
}

export function claimLessons(fromOwnerId: string, userId: string): void {
  // Move ownership as well, so the lesson list (keyed by owner_id) follows the account.
  db.prepare('UPDATE lessons SET user_id = ?, owner_id = ? WHERE owner_id = ?').run(
    userId,
    userId,
    fromOwnerId,
  )
}

export function addMessage(input: {
  lessonId: string
  role: 'user' | 'tutor'
  content: string
  scene?: string | null
  meta?: string | null
}): MessageRow {
  const result = db
    .prepare(
      `INSERT INTO messages (lesson_id, role, content, scene, meta, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(input.lessonId, input.role, input.content, input.scene ?? null, input.meta ?? null, now())
  return db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid) as MessageRow
}

export function listMessages(lessonId: string): MessageRow[] {
  return db
    .prepare('SELECT * FROM messages WHERE lesson_id = ? ORDER BY id ASC')
    .all(lessonId) as MessageRow[]
}

export function addAttachment(input: {
  id: string
  lessonId: string
  kind: 'file' | 'url'
  name: string
  mime?: string | null
  size?: number | null
  url?: string | null
  textContent: string
}): AttachmentRow {
  const row: AttachmentRow = {
    id: input.id,
    lesson_id: input.lessonId,
    kind: input.kind,
    name: input.name,
    mime: input.mime ?? null,
    size: input.size ?? null,
    url: input.url ?? null,
    text_content: input.textContent,
    created_at: now(),
  }
  db.prepare(
    `INSERT INTO attachments (id, lesson_id, kind, name, mime, size, url, text_content, created_at)
     VALUES (@id, @lesson_id, @kind, @name, @mime, @size, @url, @text_content, @created_at)`,
  ).run(row)
  return row
}

export function listAttachments(lessonId: string): AttachmentRow[] {
  return db
    .prepare('SELECT * FROM attachments WHERE lesson_id = ? ORDER BY created_at ASC')
    .all(lessonId) as AttachmentRow[]
}

export type SearchResult = { id: string; title: string; mode: string; snippet: string; score: number }

export function searchLessons(ownerId: string, query: string): SearchResult[] {
  const term = `%${query.slice(0, 120)}%`
  return db.prepare(`
    SELECT l.id, l.title, l.mode,
      substr(COALESCE(m.content, l.topic), 1, 220) AS snippet,
      CASE WHEN l.title LIKE ? THEN 2 ELSE 1 END AS score
    FROM lessons l
    LEFT JOIN messages m ON m.lesson_id = l.id AND m.role = 'tutor'
    WHERE l.owner_id = ? AND (l.title LIKE ? OR l.topic LIKE ? OR l.notes LIKE ? OR m.content LIKE ? OR m.scene LIKE ?)
    GROUP BY l.id
    ORDER BY score DESC, l.updated_at DESC
    LIMIT 20
  `).all(term, ownerId, term, term, term, term, term) as SearchResult[]
}
