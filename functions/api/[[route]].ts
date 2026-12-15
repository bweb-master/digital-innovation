import { initialSemesters, initialUsers, initialPlatformInfo } from '../../src/data/initialData';
import {
  hashPassword,
  verifyPassword,
  generateRandomToken,
  normalizeEmail,
  isRootSupervisorEmail,
  isFullDashboardRootEmail,
  timingSafeEqualStr,
} from '../../src/utils/passwordCrypto';
import type { Semester, User, UserRole, PlatformInfo, StudentProgress, LessonComment, StudentResearcher, AssistantPublishMode, Subject, Lesson } from '../../src/types';

// Minimal Cloudflare Workers / D1 TypeScript definitions so tsc --noEmit passes cleanly
interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  ADMIN_PASSCODE?: string;
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface StoredUserRow {
  id: string;
  first_name: string;
  last_name: string;
  gender: 'ذكر' | 'أنثى';
  email: string;
  password_hash: string;
  role: UserRole;
  assigned_roles: string;
  publish_mode?: AssistantPublishMode;
  student_id: string | null;
  phone: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string | null;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function normalizePublishMode(val?: string | null): AssistantPublishMode {
  return val === 'requires_approval' ? 'requires_approval' : 'direct';
}

function sanitizeUser(row: StoredUserRow): User {
  let assignedRoles: string[] = [];
  try {
    const parsed = JSON.parse(row.assigned_roles || '[]');
    if (Array.isArray(parsed)) assignedRoles = parsed;
  } catch {
    assignedRoles = [];
  }
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    gender: row.gender === 'أنثى' ? 'أنثى' : 'ذكر',
    email: row.email,
    role: row.role,
    assignedRoles,
    publishMode: normalizePublishMode(row.publish_mode),
    studentId: row.student_id || undefined,
    phone: row.phone || undefined,
    bio: row.bio || undefined,
    createdAt: row.created_at,
  };
}

function isSupervisorUser(u?: User | null): boolean {
  if (!u) return false;
  return u.role === 'مشرف' || isRootSupervisorEmail(u.email);
}

function hasAnyStaffPermission(u: User | null | undefined, allowedPerms: string[]): boolean {
  if (!u) return false;
  if (isSupervisorUser(u)) return true;
  if (u.role !== 'مساعد') return false;
  const roles = Array.isArray(u.assignedRoles) ? u.assignedRoles : [];
  return allowedPerms.some((p) => roles.includes(p));
}

function isSubmittedByAuthUser(
  item: { submittedByUserId?: string; submittedByEmail?: string },
  authUser?: User | null
): boolean {
  if (!authUser) return false;
  if (item.submittedByUserId && item.submittedByUserId === authUser.id) return true;
  if (item.submittedByEmail && authUser.email && item.submittedByEmail.toLowerCase() === authUser.email.toLowerCase()) {
    return true;
  }
  return false;
}

function filterVisibleSemesters(all: Semester[], authUser?: User | null): Semester[] {
  if (authUser && isSupervisorUser(authUser)) return all;
  return all.map((sem) => ({
    ...sem,
    subjects: (sem.subjects || [])
      .filter((sub) => sub.approvalStatus !== 'pending' || isSubmittedByAuthUser(sub, authUser))
      .map((sub) => ({
        ...sub,
        lessons: (sub.lessons || []).filter(
          (les) => les.approvalStatus !== 'pending' || isSubmittedByAuthUser(les, authUser)
        ),
      })),
  }));
}

function mergeSemestersWithRBAC(current: Semester[], incoming: Semester[], authUser: User): Semester[] {
  let fullIncoming = incoming;
  if (incoming.length < 4) {
    fullIncoming = initialSemesters.map((base) => {
      const inc = incoming.find((s) => s.id === base.id);
      if (inc) return inc;
      const cur = current.find((s) => s.id === base.id);
      return cur || base;
    });
  }

  if (isSupervisorUser(authUser)) {
    return fullIncoming;
  }

  const now = new Date().toISOString();
  const requiresApproval = normalizePublishMode(authUser.publishMode) === 'requires_approval';
  const canEditExisting = hasAnyStaffPermission(authUser, ['edit_curriculum']);
  const submitterName = `${authUser.firstName} ${authUser.lastName}`.trim();

  const curSubMap = new Map<string, Subject>();
  const curLessonMap = new Map<string, Lesson>();
  for (const sem of current) {
    for (const sub of sem.subjects || []) {
      curSubMap.set(sub.id, sub);
      for (const les of sub.lessons || []) {
        curLessonMap.set(les.id, les);
      }
    }
  }

  return fullIncoming.map((incSem) => {
    const curSem = current.find((s) => s.id === incSem.id);
    const incSubIds = new Set((incSem.subjects || []).map((s) => s.id));

    const processedSubjects: Subject[] = (incSem.subjects || []).map((sub) => {
      const existingSub = curSubMap.get(sub.id);
      const processedLessons: Lesson[] = (sub.lessons || []).map((les) => {
        const existingLes = curLessonMap.get(les.id);
        if (existingLes) {
          return {
            ...les,
            approvalStatus: existingLes.approvalStatus,
            submittedByUserId: existingLes.submittedByUserId,
            submittedByEmail: existingLes.submittedByEmail,
            submittedByName: existingLes.submittedByName,
            submittedAt: existingLes.submittedAt,
          };
        }
        return requiresApproval
          ? {
              ...les,
              approvalStatus: 'pending',
              submittedByUserId: authUser.id,
              submittedByEmail: authUser.email,
              submittedByName: submitterName,
              submittedAt: now,
            }
          : { ...les, approvalStatus: 'approved' };
      });

      // Preserve existing lessons deleted by non-edit_curriculum assistant or pending lessons belonging to others
      if (existingSub) {
        const incLessonIds = new Set(processedLessons.map((l) => l.id));
        for (const oldLes of existingSub.lessons || []) {
          if (!incLessonIds.has(oldLes.id)) {
            const isOthersPending = oldLes.approvalStatus === 'pending' && !isSubmittedByAuthUser(oldLes, authUser);
            if (isOthersPending || !canEditExisting) {
              processedLessons.push(oldLes);
            }
          }
        }
        return {
          ...sub,
          approvalStatus: existingSub.approvalStatus,
          submittedByUserId: existingSub.submittedByUserId,
          submittedByEmail: existingSub.submittedByEmail,
          submittedByName: existingSub.submittedByName,
          submittedAt: existingSub.submittedAt,
          lessons: processedLessons,
        };
      }

      const finalNewSubLessons = requiresApproval
        ? processedLessons.map((l) => ({
            ...l,
            approvalStatus: 'pending' as const,
            submittedByUserId: authUser.id,
            submittedByEmail: authUser.email,
            submittedByName: submitterName,
            submittedAt: now,
          }))
        : processedLessons;

      return requiresApproval
        ? {
            ...sub,
            approvalStatus: 'pending',
            submittedByUserId: authUser.id,
            submittedByEmail: authUser.email,
            submittedByName: submitterName,
            submittedAt: now,
            lessons: finalNewSubLessons,
          }
        : { ...sub, approvalStatus: 'approved', lessons: finalNewSubLessons };
    });

    // Preserve other users' pending subjects (and approved subjects if assistant lacks edit_curriculum)
    if (curSem) {
      for (const oldSub of curSem.subjects || []) {
        if (!incSubIds.has(oldSub.id)) {
          const isOthersPending = oldSub.approvalStatus === 'pending' && !isSubmittedByAuthUser(oldSub, authUser);
          if (isOthersPending || !canEditExisting) {
            processedSubjects.push(oldSub);
          }
        }
      }
    }

    return { ...incSem, subjects: processedSubjects };
  });
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS platform_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS platform_backups (id INTEGER PRIMARY KEY AUTOINCREMENT, entity_key TEXT NOT NULL, snapshot TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, gender TEXT NOT NULL DEFAULT 'ذكر', email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'طالب', assigned_roles TEXT NOT NULL DEFAULT '[]', publish_mode TEXT NOT NULL DEFAULT 'direct', student_id TEXT, phone TEXT, bio TEXT, created_at TEXT NOT NULL, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS student_progress (user_id TEXT PRIMARY KEY, completed_lesson_ids TEXT NOT NULL DEFAULT '[]', visited_lesson_ids TEXT NOT NULL DEFAULT '[]', last_lesson_id TEXT, last_subject_id TEXT, quiz_scores TEXT NOT NULL DEFAULT '{}', best_quiz_scores TEXT NOT NULL DEFAULT '{}', extra_data TEXT NOT NULL DEFAULT '{}', downloaded_pdfs TEXT NOT NULL DEFAULT '[]', updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS lesson_comments (id TEXT PRIMARY KEY, lesson_id TEXT NOT NULL, user_id TEXT, user_name TEXT NOT NULL, user_role TEXT NOT NULL, content TEXT NOT NULL, rating INTEGER NOT NULL DEFAULT 5, created_at TEXT NOT NULL)`,
];

let schemaInitialized = false;

async function ensureSchemaAndSeed(db: D1Database): Promise<void> {
  if (schemaInitialized) return;
  for (const stmt of SCHEMA_STATEMENTS) {
    await db.prepare(stmt).run();
  }
  try {
    await db.prepare(`ALTER TABLE users ADD COLUMN publish_mode TEXT NOT NULL DEFAULT 'direct'`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE student_progress ADD COLUMN visited_lesson_ids TEXT NOT NULL DEFAULT '[]'`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE student_progress ADD COLUMN best_quiz_scores TEXT NOT NULL DEFAULT '{}'`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE student_progress ADD COLUMN extra_data TEXT NOT NULL DEFAULT '{}'`).run();
  } catch {}

  const now = new Date().toISOString();

  // Seed semesters if missing
  const existingSem = await db.prepare('SELECT key FROM platform_store WHERE key = ?').bind('semesters').first();
  if (!existingSem) {
    await db
      .prepare('INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)')
      .bind('semesters', JSON.stringify(initialSemesters), now)
      .run();
  }

  // Seed platform_info if missing
  const existingInfo = await db.prepare('SELECT key FROM platform_store WHERE key = ?').bind('platform_info').first();
  if (!existingInfo) {
    await db
      .prepare('INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)')
      .bind('platform_info', JSON.stringify(initialPlatformInfo), now)
      .run();
  }

  // Seed initial root supervisor & core academic accounts if users table is empty
  const userCountRow = await db.prepare('SELECT COUNT(*) as cnt FROM users').first<{ cnt: number }>();
  if (!userCountRow || userCountRow.cnt === 0) {
    for (const u of initialUsers) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO users (id, first_name, last_name, gender, email, password_hash, role, assigned_roles, student_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          u.id,
          u.firstName,
          u.lastName,
          u.gender || 'ذكر',
          normalizeEmail(u.email),
          '',
          u.role,
          JSON.stringify(u.assignedRoles || []),
          u.studentId || null,
          u.createdAt || now
        )
        .run();
    }
  }
  schemaInitialized = true;
}

const SEMESTERS_CHUNK_SIZE = 300_000;

async function getSemestersFromD1(db: D1Database): Promise<Semester[]> {
  const row = await db.prepare('SELECT value FROM platform_store WHERE key = ?').bind('semesters').first<{ value: string }>();
  if (!row) return JSON.parse(JSON.stringify(initialSemesters));
  try {
    const parsed = JSON.parse(row.value);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    if (parsed && typeof parsed === 'object' && parsed.__chunked === true && typeof parsed.count === 'number') {
      const { results } = await db
        .prepare(`SELECT key, value FROM platform_store WHERE key LIKE 'semesters_chunk_%'`)
        .all<{ key: string; value: string }>();
      const chunkMap = new Map<string, string>();
      for (const r of results || []) {
        chunkMap.set(r.key, r.value);
      }
      let joined = '';
      for (let i = 0; i < parsed.count; i++) {
        const part = chunkMap.get(`semesters_chunk_${i}`);
        if (typeof part !== 'string') {
          throw new Error(`Missing semesters chunk ${i}`);
        }
        joined += part;
      }
      const reassembled = JSON.parse(joined);
      if (Array.isArray(reassembled) && reassembled.length > 0) return reassembled;
    }
  } catch {}
  return JSON.parse(JSON.stringify(initialSemesters));
}

async function saveSemestersToD1(db: D1Database, incoming: Semester[]): Promise<Semester[]> {
  const current = await getSemestersFromD1(db);
  const now = new Date().toISOString();

  // Merge safety guard: prevent accidental wipe of existing semesters
  let fullSemesters = incoming;
  if (incoming.length < 4) {
    fullSemesters = initialSemesters.map((base) => {
      const inc = incoming.find((s) => s.id === base.id);
      if (inc) return inc;
      const cur = current.find((s) => s.id === base.id);
      return cur || base;
    });
  }

  // Auto-backup previous state safely (never fail primary save if backup row exceeds D1 row limit)
  try {
    const currentJson = JSON.stringify(current);
    if (currentJson.length <= SEMESTERS_CHUNK_SIZE) {
      await db
        .prepare('INSERT INTO platform_backups (entity_key, snapshot, created_at) VALUES (?, ?, ?)')
        .bind('semesters', currentJson, now)
        .run();

      await db
        .prepare(
          `DELETE FROM platform_backups WHERE entity_key = ? AND id NOT IN (
            SELECT id FROM platform_backups WHERE entity_key = ? ORDER BY id DESC LIMIT 25
          )`
        )
        .bind('semesters', 'semesters')
        .run();
    }
  } catch {}

  const serialized = JSON.stringify(fullSemesters);
  if (serialized.length <= SEMESTERS_CHUNK_SIZE) {
    await db
      .prepare(
        `INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .bind('semesters', serialized, now)
      .run();
    try {
      await db.prepare(`DELETE FROM platform_store WHERE key LIKE 'semesters_chunk_%'`).run();
    } catch {}
  } else {
    const chunks: string[] = [];
    for (let offset = 0; offset < serialized.length; offset += SEMESTERS_CHUNK_SIZE) {
      chunks.push(serialized.slice(offset, offset + SEMESTERS_CHUNK_SIZE));
    }
    for (let i = 0; i < chunks.length; i++) {
      await db
        .prepare(
          `INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
        )
        .bind(`semesters_chunk_${i}`, chunks[i], now)
        .run();
    }
    await db
      .prepare(
        `INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .bind('semesters', JSON.stringify({ __chunked: true, count: chunks.length }), now)
      .run();
    try {
      const { results } = await db
        .prepare(`SELECT key FROM platform_store WHERE key LIKE 'semesters_chunk_%'`)
        .all<{ key: string }>();
      for (const r of results || []) {
        const idx = Number(r.key.replace('semesters_chunk_', ''));
        if (!Number.isInteger(idx) || idx < 0 || idx >= chunks.length) {
          await db.prepare('DELETE FROM platform_store WHERE key = ?').bind(r.key).run();
        }
      }
    } catch {}
  }

  return fullSemesters;
}

function applySingleLessonSaveWithRBAC(
  current: Semester[],
  lessonInput: Lesson,
  authUser: User,
  subjectId?: string,
  previousLessonId?: string
): { updated: Semester[]; savedLesson: Lesson } {
  const targetId = previousLessonId || lessonInput.id;
  const targetSubId = subjectId || lessonInput.subjectId;
  const now = new Date().toISOString();
  const isSupervisor = isSupervisorUser(authUser);
  const requiresApproval = !isSupervisor && normalizePublishMode(authUser.publishMode) === 'requires_approval';
  const submitterName = `${authUser.firstName} ${authUser.lastName}`.trim();

  let existingLesson: Lesson | undefined;
  for (const sem of current) {
    for (const sub of sem.subjects || []) {
      const found = (sub.lessons || []).find((l) => l.id === targetId || l.id === lessonInput.id);
      if (found) {
        existingLesson = found;
        break;
      }
    }
    if (existingLesson) break;
  }

  const stampedLesson: Lesson = {
    ...lessonInput,
    pdfs: (lessonInput.pdfs || []).map((p) => ({ ...p, lessonId: lessonInput.id })),
    videos: (lessonInput.videos || []).map((v) => ({ ...v, lessonId: lessonInput.id })),
    audios: (lessonInput.audios || []).map((a) => ({ ...a, lessonId: lessonInput.id })),
    updatedAt: now,
    approvalStatus: isSupervisor
      ? lessonInput.approvalStatus || existingLesson?.approvalStatus || 'approved'
      : existingLesson
      ? existingLesson.approvalStatus
      : requiresApproval
      ? 'pending'
      : 'approved',
    submittedByUserId: isSupervisor
      ? lessonInput.submittedByUserId ?? existingLesson?.submittedByUserId
      : existingLesson
      ? existingLesson.submittedByUserId
      : requiresApproval
      ? authUser.id
      : undefined,
    submittedByEmail: isSupervisor
      ? lessonInput.submittedByEmail ?? existingLesson?.submittedByEmail
      : existingLesson
      ? existingLesson.submittedByEmail
      : requiresApproval
      ? authUser.email
      : undefined,
    submittedByName: isSupervisor
      ? lessonInput.submittedByName ?? existingLesson?.submittedByName
      : existingLesson
      ? existingLesson.submittedByName
      : requiresApproval
      ? submitterName
      : undefined,
    submittedAt: isSupervisor
      ? lessonInput.submittedAt ?? existingLesson?.submittedAt
      : existingLesson
      ? existingLesson.submittedAt
      : requiresApproval
      ? now
      : undefined,
  };

  let placed = false;
  const updated = current.map((sem) => ({
    ...sem,
    subjects: (sem.subjects || []).map((sub) => {
      const hasLesson = (sub.lessons || []).some((l) => l.id === targetId);
      if (hasLesson) {
        placed = true;
        return {
          ...sub,
          lessons: (sub.lessons || []).map((l) => (l.id === targetId ? stampedLesson : l)),
        };
      }
      if (!placed && targetSubId && sub.id === targetSubId) {
        placed = true;
        return {
          ...sub,
          lessons: [...(sub.lessons || []), stampedLesson],
        };
      }
      return sub;
    }),
  }));

  return { updated, savedLesson: stampedLesson };
}

async function getPlatformInfoFromD1(db: D1Database): Promise<PlatformInfo> {
  const row = await db.prepare('SELECT value FROM platform_store WHERE key = ?').bind('platform_info').first<{ value: string }>();
  if (!row) return JSON.parse(JSON.stringify(initialPlatformInfo));
  try {
    const parsed = JSON.parse(row.value);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {}
  return JSON.parse(JSON.stringify(initialPlatformInfo));
}

async function savePlatformInfoToD1(db: D1Database, info: PlatformInfo): Promise<PlatformInfo> {
  const current = await getPlatformInfoFromD1(db);
  const now = new Date().toISOString();

  await db
    .prepare('INSERT INTO platform_backups (entity_key, snapshot, created_at) VALUES (?, ?, ?)')
    .bind('platform_info', JSON.stringify(current), now)
    .run();

  await db
    .prepare(
      `DELETE FROM platform_backups WHERE entity_key = ? AND id NOT IN (
        SELECT id FROM platform_backups WHERE entity_key = ? ORDER BY id DESC LIMIT 25
      )`
    )
    .bind('platform_info', 'platform_info')
    .run();

  await db
    .prepare(
      `INSERT INTO platform_store (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )
    .bind('platform_info', JSON.stringify(info), now)
    .run();

  return info;
}

async function authenticateRequest(request: Request, db: D1Database): Promise<{ user: User; row: StoredUserRow; token: string } | null> {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 16) return null;

  const session = await db
    .prepare('SELECT token, user_id, expires_at FROM sessions WHERE token = ?')
    .bind(token)
    .first<{ token: string; user_id: string; expires_at: string }>();

  if (!session) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return null;
  }

  const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(session.user_id).first<StoredUserRow>();
  if (!row) return null;

  return { user: sanitizeUser(row), row, token };
}

async function createSession(db: D1Database, userId: string): Promise<string> {
  const token = generateRandomToken(32);
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  await db
    .prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, expires.toISOString(), now.toISOString())
    .run();
  return token;
}

async function readJsonBody<T = Record<string, unknown>>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export async function onRequest(context: PagesContext): Promise<Response> {
  try {
    return await handleApiRequest(context);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'Unexpected error');
    return jsonResponse({ error: `خطأ داخلي في خادم قاعدة البيانات: ${msg}` }, 500);
  }
}

async function handleApiRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // Handle health check even before D1 binding check
  if (pathname === '/api/health' && method === 'GET') {
    return jsonResponse({
      ok: true,
      provider: env.DB ? 'cloudflare-d1' : 'unconfigured',
      hasD1Binding: Boolean(env.DB),
    });
  }

  if (!env.DB) {
    if (pathname === '/api/db-status' && method === 'GET') {
      return jsonResponse({
        connected: false,
        provider: 'cloudflare-d1',
        hasD1Binding: false,
        requiresD1Binding: true,
        repoUrl: 'https://github.com/bweb-master/digital-innovation',
        message: 'لم يتم ربط قاعدة بيانات Cloudflare D1 (المتغير DB) بعد في إعدادات Cloudflare Pages -> Settings -> Bindings.',
        counts: { semesters: 4, subjects: 0, lessons: 0, users: 0, researchers: 0, backups: 0 },
      });
    }
    return jsonResponse(
      {
        error: 'قاعدة بيانات Cloudflare D1 غير مربوطة (Binding: DB). يرجى ربطها من إعدادات Cloudflare Pages.',
      },
      503
    );
  }

  const db = env.DB;
  await ensureSchemaAndSeed(db);

  // 1. Database & GitHub Status
  if (pathname === '/api/db-status' && method === 'GET') {
    const semesters = await getSemestersFromD1(db);
    const info = await getPlatformInfoFromD1(db);
    const usersCnt = await db.prepare('SELECT COUNT(*) as cnt FROM users').first<{ cnt: number }>();
    const backupsCnt = await db.prepare('SELECT COUNT(*) as cnt FROM platform_backups').first<{ cnt: number }>();

    let subjects = 0;
    let lessons = 0;
    for (const s of semesters) {
      subjects += s.subjects.length;
      for (const sub of s.subjects) lessons += sub.lessons.length;
    }

    return jsonResponse({
      connected: true,
      provider: 'cloudflare-d1',
      hasD1Binding: true,
      requiresD1Binding: false,
      repoUrl: 'https://github.com/bweb-master/digital-innovation',
      message: 'قاعدة بيانات Cloudflare D1 متصلة ونشطة للقراءة والكتابة والتخزين الدائم مع النسخ الاحتياطي التلقائي.',
      counts: {
        semesters: semesters.length,
        subjects,
        lessons,
        users: usersCnt?.cnt || 0,
        researchers: info.researchers?.length || 0,
        backups: backupsCnt?.cnt || 0,
      },
    });
  }

  // 2. Auth: Admin setup status
  if (pathname === '/api/auth/admin-status' && method === 'GET') {
    const email = normalizeEmail(url.searchParams.get('email') || '');
    const hasEnvPasscode = Boolean(env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0);
    if (!isFullDashboardRootEmail(email)) {
      return jsonResponse({ isRootEmail: false, hasEnvPasscode, needsAdminSetup: false });
    }
    const row = await db.prepare('SELECT password_hash FROM users WHERE email = ?').bind(email).first<{ password_hash: string }>();
    const hasStoredHash = Boolean(row?.password_hash && row.password_hash.length > 0);
    return jsonResponse({
      isRootEmail: true,
      hasEnvPasscode,
      needsAdminSetup: !hasEnvPasscode && !hasStoredHash,
    });
  }

  // 3. Auth: First-run root supervisor password setup (only if unconfigured)
  if (pathname === '/api/auth/bootstrap-admin' && method === 'POST') {
    const body = await readJsonBody<{ email?: string; password?: string; confirmPassword?: string }>(request);
    if (!body?.email || !body?.password) {
      return jsonResponse({ error: 'البريد وكلمة المرور مطلوبان' }, 400);
    }
    const email = normalizeEmail(body.email);
    if (!isFullDashboardRootEmail(email)) {
      return jsonResponse({ error: 'غير مصرح بإعداد هذا الحساب' }, 403);
    }
    if (env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0) {
      return jsonResponse({ error: 'كلمة مرور المشرف مضبوطة مسبقاً عبر متغيرات البيئة (ADMIN_PASSCODE)' }, 403);
    }
    if (body.password.length < 6) {
      return jsonResponse({ error: 'يجب أن لا تقل كلمة المرور عن 6 أحرف' }, 400);
    }
    if (body.confirmPassword !== undefined && body.password !== body.confirmPassword) {
      return jsonResponse({ error: 'كلمتا المرور غير متطابقتين' }, 400);
    }

    const existing = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<StoredUserRow>();
    if (existing && existing.password_hash && existing.password_hash.length > 0) {
      return jsonResponse({ error: 'تم إعداد كلمة المرور التأسيسية للمشرف مسبقاً' }, 403);
    }

    const pwHash = await hashPassword(body.password);
    const now = new Date().toISOString();
    let userId = existing?.id;

    if (existing) {
      await db
        .prepare('UPDATE users SET password_hash = ?, role = ?, updated_at = ? WHERE id = ?')
        .bind(pwHash, 'مشرف', now, existing.id)
        .run();
    } else {
      userId = email === 'bwebtice@gmail.com' ? 'user-admin' : 'user-admin-primary';
      await db
        .prepare(
          `INSERT INTO users (id, first_name, last_name, gender, email, password_hash, role, assigned_roles, student_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(userId, 'المشرف', 'العام', 'ذكر', email, pwHash, 'مشرف', '[]', 'SUP-2026-001', now, now)
        .run();
    }

    const updatedRow = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<StoredUserRow>();
    if (!updatedRow) return jsonResponse({ error: 'تعذر حفظ حساب المشرف' }, 500);

    const token = await createSession(db, updatedRow.id);
    return jsonResponse({
      user: sanitizeUser(updatedRow),
      token,
      message: 'تم إعداد كلمة مرور المشرف وحفظها مشفرة في قاعدة بيانات Cloudflare D1 بنجاح',
    });
  }

  // 4. Auth: Login
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readJsonBody<{ email?: string; password?: string }>(request);
    if (!body?.email || !body?.password) {
      return jsonResponse({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, 400);
    }
    const email = normalizeEmail(body.email);
    const row = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<StoredUserRow>();

    if (isRootSupervisorEmail(email)) {
      const envPass = (env.ADMIN_PASSCODE || '').trim();
      const hasEnvPass = envPass.length > 0;
      const hasStoredHash = Boolean(row?.password_hash && row.password_hash.length > 0);

      if (!hasEnvPass && !hasStoredHash) {
        return jsonResponse(
          {
            error: 'يرجى تعيين كلمة المرور التأسيسية للمشرف الرئيسي أولاً',
            needsAdminSetup: true,
          },
          409
        );
      }

      const envMatch = hasEnvPass && timingSafeEqualStr(body.password, envPass);
      const hashMatch = hasStoredHash && (await verifyPassword(body.password, row?.password_hash));

      if (!envMatch && !hashMatch) {
        return jsonResponse({ error: 'كلمة المرور غير صحيحة' }, 401);
      }

      let activeRow = row;
      if (!activeRow) {
        const now = new Date().toISOString();
        const newId = email === 'bwebtice@gmail.com' ? 'user-admin' : `admin-${Date.now()}`;
        await db
          .prepare(
            `INSERT INTO users (id, first_name, last_name, gender, email, password_hash, role, assigned_roles, student_id, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(newId, 'المشرف', 'العام', 'ذكر', email, '', 'مشرف', '[]', 'ADMIN-SDI-01', now)
          .run();
        activeRow = await db.prepare('SELECT * FROM users WHERE id = ?').bind(newId).first<StoredUserRow>();
      }

      if (!activeRow) return jsonResponse({ error: 'تعذر تحميل بيانات المشرف' }, 500);

      const token = await createSession(db, activeRow.id);
      return jsonResponse({
        user: sanitizeUser(activeRow),
        token,
        message: 'مرحباً بك في لوحة الإشراف الكامل للمنصة الأكاديمية',
      });
    }

    if (!row || !row.password_hash) {
      return jsonResponse({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, 401);
    }

    const valid = await verifyPassword(body.password, row.password_hash);
    if (!valid) {
      return jsonResponse({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, 401);
    }

    const token = await createSession(db, row.id);
    const userObj = sanitizeUser(row);
    return jsonResponse({
      user: userObj,
      token,
      message:
        userObj.role === 'مشرف'
          ? 'مرحباً بك في لوحة الإشراف الكامل للمنصة'
          : userObj.role === 'مساعد'
          ? 'مرحباً بك في لوحة المساعد الأكاديمي'
          : 'تم تسجيل الدخول بنجاح',
    });
  }

  // 5. Auth: Public self-registration is disabled (accounts are managed by Root Supervisors)
  if (pathname === '/api/auth/register' && method === 'POST') {
    return jsonResponse(
      { error: 'تم إيقاف التسجيل الجديد؛ يتم إنشاء الحسابات من قبل المشرف العام فقط عبر لوحة الإدارة.' },
      403
    );
  }

  // 6. Auth: Me & Logout
  if (pathname === '/api/auth/me' && method === 'GET') {
    const auth = await authenticateRequest(request, db);
    if (!auth) return jsonResponse({ error: 'غير مصرح' }, 401);
    return jsonResponse({ user: auth.user });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    const authHeader = request.headers.get('Authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) {
        await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
      }
    }
    return jsonResponse({ success: true });
  }

  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    const body = await readJsonBody<{ email?: string }>(request);
    if (!body?.email) return jsonResponse({ error: 'البريد الإلكتروني مطلوب' }, 400);
    return jsonResponse({ message: 'تم تسجيل طلب استرجاع كلمة المرور، يرجى مراجعة المشرف الأكاديمي عند الحاجة.' });
  }

  // 7. Users Management (Strictly Root Supervisors)
  if (pathname === '/api/users' && method === 'GET') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const { results } = await db.prepare('SELECT * FROM users ORDER BY created_at DESC').all<StoredUserRow>();
    return jsonResponse({ users: (results || []).map(sanitizeUser) });
  }

  if (pathname === '/api/users' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const body = await readJsonBody<{ user?: Partial<User> & { password?: string }; password?: string }>(request);
    const input = body?.user;
    if (!input || !input.email || !input.firstName || !input.lastName) {
      return jsonResponse({ error: 'بيانات المستخدم غير مكتملة' }, 400);
    }
    const email = normalizeEmail(input.email);
    if (isRootSupervisorEmail(email)) {
      return jsonResponse({ error: 'لا يمكن إعادة إنشاء أو تعديل حساب المشرف الرئيسي المحمي' }, 403);
    }

    const rawPassword = body?.password || input.password || '';
    const existing = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<StoredUserRow>();

    if (!existing && rawPassword.length < 6) {
      return jsonResponse({ error: 'كلمة المرور (6 أحرف على الأقل) مطلوبة لإنشاء حساب جديد' }, 400);
    }

    const allowedRole: UserRole =
      input.role === 'مشرف' || input.role === 'مساعد' || input.role === 'طالب' ? input.role : 'طالب';
    const assignedRoles = allowedRole === 'مساعد' && Array.isArray(input.assignedRoles) ? input.assignedRoles : [];
    const publishMode: AssistantPublishMode = allowedRole === 'مساعد' ? normalizePublishMode(input.publishMode) : 'direct';
    const now = new Date().toISOString();

    if (existing) {
      const pwHash = rawPassword.length >= 6 ? await hashPassword(rawPassword) : existing.password_hash;
      await db
        .prepare(
          `UPDATE users SET first_name = ?, last_name = ?, gender = ?, password_hash = ?, role = ?, assigned_roles = ?, publish_mode = ?, updated_at = ?
           WHERE id = ?`
        )
        .bind(
          input.firstName.trim(),
          input.lastName.trim(),
          input.gender === 'أنثى' ? 'أنثى' : 'ذكر',
          pwHash,
          allowedRole,
          JSON.stringify(assignedRoles),
          publishMode,
          now,
          existing.id
        )
        .run();
      const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(existing.id).first<StoredUserRow>();
      return jsonResponse({ success: true, user: updated ? sanitizeUser(updated) : null, message: 'تم تحديث بيانات المستخدم بنجاح' });
    }

    const pwHash = await hashPassword(rawPassword);
    const id = `usr-${Date.now()}-${generateRandomToken(4)}`;
    const studentId = allowedRole === 'مشرف' ? 'ADMIN-SDI-01' : `M-${Math.floor(1000 + Math.random() * 9000)}`;
    await db
      .prepare(
        `INSERT INTO users (id, first_name, last_name, gender, email, password_hash, role, assigned_roles, publish_mode, student_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.firstName.trim(),
        input.lastName.trim(),
        input.gender === 'أنثى' ? 'أنثى' : 'ذكر',
        email,
        pwHash,
        allowedRole,
        JSON.stringify(assignedRoles),
        publishMode,
        studentId,
        now,
        now
      )
      .run();

    const created = await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<StoredUserRow>();
    return jsonResponse({ success: true, user: created ? sanitizeUser(created) : null, message: 'تمت إضافة المستخدم وحفظه في قاعدة البيانات بنجاح' }, 201);
  }

  const userRoleMatch = pathname.match(/^\/api\/users\/([^/]+)\/role$/);
  if (userRoleMatch && method === 'PATCH') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const targetId = decodeURIComponent(userRoleMatch[1]);
    const target = await db.prepare('SELECT * FROM users WHERE id = ?').bind(targetId).first<StoredUserRow>();
    if (!target) return jsonResponse({ error: 'المستخدم غير موجود' }, 404);
    if (isRootSupervisorEmail(target.email)) {
      return jsonResponse({ error: 'لا يمكن تعديل صلاحيات المشرف الرئيسي المحمي' }, 403);
    }

    const body = await readJsonBody<{ role?: UserRole; assignedRoles?: string[]; publishMode?: AssistantPublishMode }>(request);
    const nextRole: UserRole =
      body?.role === 'مشرف' || body?.role === 'مساعد' || body?.role === 'طالب' ? body.role : target.role;
    const nextAssigned =
      nextRole === 'طالب'
        ? []
        : Array.isArray(body?.assignedRoles)
        ? body.assignedRoles
        : JSON.parse(target.assigned_roles || '[]');
    const nextPublishMode: AssistantPublishMode =
      nextRole === 'مساعد'
        ? (body?.publishMode ? normalizePublishMode(body.publishMode) : normalizePublishMode(target.publish_mode))
        : 'direct';

    await db
      .prepare('UPDATE users SET role = ?, assigned_roles = ?, publish_mode = ?, updated_at = ? WHERE id = ?')
      .bind(nextRole, JSON.stringify(nextAssigned), nextPublishMode, new Date().toISOString(), targetId)
      .run();

    const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(targetId).first<StoredUserRow>();
    return jsonResponse({ user: updated ? sanitizeUser(updated) : null, message: 'تم حفظ وتحديث صلاحيات المستخدم في قاعدة البيانات بنجاح' });
  }

  const userIdMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
  if (userIdMatch && method === 'PATCH') {
    const auth = await authenticateRequest(request, db);
    if (!auth) return jsonResponse({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    const targetId = decodeURIComponent(userIdMatch[1]);

    if (auth.user.id !== targetId && !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'غير مصرح بتعديل حساب مستخدم آخر' }, 403);
    }

    const target = await db.prepare('SELECT * FROM users WHERE id = ?').bind(targetId).first<StoredUserRow>();
    if (!target) return jsonResponse({ error: 'المستخدم غير موجود' }, 404);

    const body = await readJsonBody<Partial<User>>(request);
    if (!body) return jsonResponse({ error: 'بيانات غير صالحة' }, 400);

    await db
      .prepare(
        `UPDATE users SET first_name = ?, last_name = ?, gender = ?, phone = ?, bio = ?, updated_at = ? WHERE id = ?`
      )
      .bind(
        (body.firstName || target.first_name).trim(),
        (body.lastName || target.last_name).trim(),
        body.gender === 'أنثى' || body.gender === 'ذكر' ? body.gender : target.gender,
        body.phone !== undefined ? body.phone.trim() : target.phone,
        body.bio !== undefined ? body.bio.trim() : target.bio,
        new Date().toISOString(),
        targetId
      )
      .run();

    const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(targetId).first<StoredUserRow>();
    return jsonResponse({ user: updated ? sanitizeUser(updated) : null, message: 'تم تحديث البيانات الشخصية بنجاح' });
  }

  if (userIdMatch && method === 'DELETE') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const targetId = decodeURIComponent(userIdMatch[1]);
    const target = await db.prepare('SELECT * FROM users WHERE id = ?').bind(targetId).first<StoredUserRow>();
    if (!target) return jsonResponse({ error: 'المستخدم غير موجود' }, 404);
    if (isRootSupervisorEmail(target.email)) {
      return jsonResponse({ error: 'أمان النظام: لا يمكن حذف حساب المشرف الرئيسي المحمي' }, 403);
    }
    await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(targetId).run();
    await db.prepare('DELETE FROM users WHERE id = ?').bind(targetId).run();
    return jsonResponse({ message: 'تم حذف المستخدم من قاعدة البيانات بنجاح' });
  }

  // 8. Semesters & Curriculum
  if (pathname === '/api/semesters' && method === 'GET') {
    const auth = await authenticateRequest(request, db);
    const semesters = await getSemestersFromD1(db);
    return jsonResponse({ semesters: filterVisibleSemesters(semesters, auth?.user) });
  }

  if (pathname === '/api/semesters' && (method === 'PUT' || method === 'POST')) {
    const auth = await authenticateRequest(request, db);
    if (!auth || !hasAnyStaffPermission(auth.user, ['edit_curriculum', 'add_subject_or_activity', 'manage_media', 'manage_pdfs', 'manage_quizzes'])) {
      return jsonResponse({ error: 'صلاحية التعديل مخصصة للمشرفين والمساعدين المصرح لهم فقط' }, 403);
    }
    const body = await readJsonBody<{ data?: Semester[] }>(request);
    if (!body || !Array.isArray(body.data)) {
      return jsonResponse({ error: 'بيانات المقررات غير صالحة' }, 400);
    }
    const current = await getSemestersFromD1(db);
    const sanitizedIncoming = mergeSemestersWithRBAC(current, body.data, auth.user);
    const saved = await saveSemestersToD1(db, sanitizedIncoming);
    const msg = !isSupervisorUser(auth.user) && normalizePublishMode(auth.user.publishMode) === 'requires_approval'
      ? 'تم حفظ الإضافة في قائمة انتظار تأكيد المشرف العام بنجاح ✅'
      : 'تم حفظ التعديلات في قاعدة بيانات Cloudflare D1 مع نسخة احتياطية تلقائية ✅';
    return jsonResponse({ semesters: filterVisibleSemesters(saved, auth.user), message: msg });
  }

  if (pathname === '/api/lessons/save' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !hasAnyStaffPermission(auth.user, ['edit_curriculum', 'add_subject_or_activity', 'manage_media', 'manage_pdfs', 'manage_quizzes'])) {
      return jsonResponse({ error: 'صلاحية التعديل مخصصة للمشرفين والمساعدين المصرح لهم فقط' }, 403);
    }
    const body = await readJsonBody<{ lesson?: Lesson; subjectId?: string; previousLessonId?: string }>(request);
    if (!body || !body.lesson || !body.lesson.id) {
      return jsonResponse({ error: 'بيانات الدرس غير مكتملة' }, 400);
    }
    const current = await getSemestersFromD1(db);
    const { updated, savedLesson } = applySingleLessonSaveWithRBAC(
      current,
      body.lesson,
      auth.user,
      body.subjectId,
      body.previousLessonId
    );
    const saved = await saveSemestersToD1(db, updated);
    const msg = !isSupervisorUser(auth.user) && normalizePublishMode(auth.user.publishMode) === 'requires_approval'
      ? 'تم حفظ الدرس وملحقاته في قائمة انتظار تأكيد المشرف العام بنجاح ✅'
      : 'تم حفظ تعديلات الدرس في قاعدة بيانات Cloudflare D1 بنجاح ✅';
    return jsonResponse({
      lesson: savedLesson,
      semesters: filterVisibleSemesters(saved, auth.user),
      message: msg,
    });
  }

  // 9. Platform Info & Researchers
  if (pathname === '/api/platform-info' && method === 'GET') {
    const platformInfo = await getPlatformInfoFromD1(db);
    return jsonResponse({ platformInfo });
  }

  if (pathname === '/api/platform-info' && (method === 'PUT' || method === 'POST')) {
    const auth = await authenticateRequest(request, db);
    if (!auth || !hasAnyStaffPermission(auth.user, ['manage_platform_settings', 'manage_researchers'])) {
      return jsonResponse({ error: 'صلاحية تعديل إعدادات المنصة مخصصة للمشرفين والمساعدين المصرح لهم فقط' }, 403);
    }
    const body = await readJsonBody<{ data?: Partial<PlatformInfo> }>(request);
    if (!body || !body.data || typeof body.data !== 'object') {
      return jsonResponse({ error: 'بيانات المنصة غير صالحة' }, 400);
    }
    const current = await getPlatformInfoFromD1(db);
    const canManagePlatform = hasAnyStaffPermission(auth.user, ['manage_platform_settings']);
    const merged: PlatformInfo = canManagePlatform
      ? { ...current, ...body.data }
      : { ...current, researchers: Array.isArray(body.data.researchers) ? body.data.researchers : current.researchers };
    const saved = await savePlatformInfoToD1(db, merged);
    return jsonResponse({ platformInfo: saved, message: 'تم حفظ بيانات المنصة في قاعدة بيانات Cloudflare D1 بنجاح ✅' });
  }

  if (pathname === '/api/researchers' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !hasAnyStaffPermission(auth.user, ['manage_researchers'])) {
      return jsonResponse({ error: 'غير مصرح بإدارة بطاقات الباحثين' }, 403);
    }
    const body = await readJsonBody<{ researcher?: Partial<StudentResearcher> }>(request);
    if (!body?.researcher?.name) return jsonResponse({ error: 'اسم الطالب(ة) الباحث(ة) مطلوب' }, 400);
    const info = await getPlatformInfoFromD1(db);
    const newRes: StudentResearcher = {
      id: body.researcher.id || `res-${Date.now()}`,
      name: body.researcher.name.trim(),
      gender: body.researcher.gender === 'أنثى' ? 'أنثى' : 'ذكر',
      roleTitle: body.researcher.roleTitle || 'طالب باحث',
      cohort: body.researcher.cohort,
      researchTopic: body.researcher.researchTopic,
      bio: body.researcher.bio,
    };
    info.researchers = [newRes, ...(info.researchers || []).filter((r) => r.id !== newRes.id)];
    await savePlatformInfoToD1(db, info);
    return jsonResponse({ researcher: newRes, platformInfo: info, message: 'تمت إضافة الطالب(ة) الباحث(ة) بنجاح' }, 201);
  }

  const researcherMatch = pathname.match(/^\/api\/researchers\/([^/]+)$/);
  if (researcherMatch && (method === 'PUT' || method === 'DELETE')) {
    const auth = await authenticateRequest(request, db);
    if (!auth || !hasAnyStaffPermission(auth.user, ['manage_researchers'])) {
      return jsonResponse({ error: 'غير مصرح بإدارة بطاقات الباحثين' }, 403);
    }
    const resId = decodeURIComponent(researcherMatch[1]);
    const info = await getPlatformInfoFromD1(db);
    const idx = (info.researchers || []).findIndex((r) => r.id === resId);
    if (idx === -1) return jsonResponse({ error: 'الباحث غير موجود' }, 404);

    if (method === 'PUT') {
      const body = await readJsonBody<{ researcher?: Partial<StudentResearcher> }>(request);
      if (!body?.researcher) return jsonResponse({ error: 'بيانات غير صالحة' }, 400);
      info.researchers[idx] = { ...info.researchers[idx], ...body.researcher };
      await savePlatformInfoToD1(db, info);
      return jsonResponse({ researcher: info.researchers[idx], platformInfo: info, message: 'تم تعديل بيانات الباحث بنجاح' });
    } else {
      info.researchers.splice(idx, 1);
      await savePlatformInfoToD1(db, info);
      return jsonResponse({ platformInfo: info, message: 'تم حذف بطاقة الطالب الباحث بنجاح' });
    }
  }

  // 10. Backups list & restore (Root Supervisors Only)
  if (pathname === '/api/backups' && method === 'GET') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const { results } = await db
      .prepare('SELECT id, entity_key, created_at FROM platform_backups ORDER BY id DESC LIMIT 20')
      .all<{ id: number; entity_key: string; created_at: string }>();
    return jsonResponse({ backups: results || [] });
  }

  if (pathname === '/api/backups/restore' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
      return jsonResponse({ error: 'صلاحية حصرية للمشرف الرئيسي' }, 403);
    }
    const body = await readJsonBody<{ id?: number }>(request);
    if (!body?.id) return jsonResponse({ error: 'معرف النسخة الاحتياطية مطلوب' }, 400);

    const backup = await db
      .prepare('SELECT id, entity_key, snapshot FROM platform_backups WHERE id = ?')
      .bind(body.id)
      .first<{ id: number; entity_key: string; snapshot: string }>();
    if (!backup) return jsonResponse({ error: 'النسخة الاحتياطية غير موجودة' }, 404);

    const parsed = JSON.parse(backup.snapshot);
    if (backup.entity_key === 'semesters' && Array.isArray(parsed)) {
      const restored = await saveSemestersToD1(db, parsed);
      return jsonResponse({ restored: 'semesters', semesters: restored, message: 'تمت استعادة نسخة المقررات الاحتياطية بنجاح' });
    }
    if (backup.entity_key === 'platform_info' && parsed && typeof parsed === 'object') {
      const restored = await savePlatformInfoToD1(db, parsed);
      return jsonResponse({ restored: 'platform_info', platformInfo: restored, message: 'تمت استعادة نسخة بيانات المنصة الاحتياطية بنجاح' });
    }
    return jsonResponse({ error: 'تنسيق النسخة غير مدعوم' }, 400);
  }

  // 11. Comments
  const commentsMatch = pathname.match(/^\/api\/lessons\/([^/]+)\/comments$/);
  if (commentsMatch && method === 'GET') {
    const lessonId = decodeURIComponent(commentsMatch[1]);
    const { results } = await db
      .prepare('SELECT * FROM lesson_comments WHERE lesson_id = ? ORDER BY created_at DESC LIMIT 100')
      .bind(lessonId)
      .all<{
        id: string;
        lesson_id: string;
        user_id: string | null;
        user_name: string;
        user_role: UserRole;
        content: string;
        rating: number;
        created_at: string;
      }>();
    const mapped: LessonComment[] = (results || []).map((r) => ({
      id: r.id,
      lessonId: r.lesson_id,
      userId: r.user_id || 'anonymous',
      userName: r.user_name,
      userRole: r.user_role,
      content: r.content,
      rating: r.rating,
      createdAt: r.created_at,
    }));
    return jsonResponse({ comments: mapped });
  }

  if (commentsMatch && method === 'POST') {
    const lessonId = decodeURIComponent(commentsMatch[1]);
    const body = await readJsonBody<{ userId?: string; userName?: string; userRole?: UserRole; content?: string; rating?: number }>(request);
    const content = (body?.content || '').trim();
    if (!content) return jsonResponse({ error: 'نص التعليق مطلوب' }, 400);
    if (content.length > 2000) return jsonResponse({ error: 'التعليق طويل جداً' }, 400);

    const auth = await authenticateRequest(request, db);
    const ratingNum = Math.min(5, Math.max(1, Number(body?.rating || 5)));
    const newComment: LessonComment = {
      id: `com-${Date.now()}-${generateRandomToken(3)}`,
      lessonId,
      userId: auth ? auth.user.id : 'anonymous',
      userName: auth ? `${auth.user.firstName} ${auth.user.lastName}` : (body?.userName || 'طالب باحث').slice(0, 80),
      userRole: auth ? auth.user.role : 'طالب',
      content,
      rating: Number.isFinite(ratingNum) ? ratingNum : 5,
      createdAt: new Date().toISOString(),
    };

    await db
      .prepare(
        `INSERT INTO lesson_comments (id, lesson_id, user_id, user_name, user_role, content, rating, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        newComment.id,
        newComment.lessonId,
        newComment.userId,
        newComment.userName,
        newComment.userRole,
        newComment.content,
        newComment.rating || 5,
        newComment.createdAt
      )
      .run();

    return jsonResponse({ comment: newComment }, 201);
  }

  // 12. Student Progress (Authenticated self or supervisor)
  const progressMatch = pathname.match(/^\/api\/progress\/([^/]+)$/);
  if (progressMatch && method === 'GET' && !['toggle-lesson', 'quiz-result', 'track'].includes(progressMatch[1])) {
    const auth = await authenticateRequest(request, db);
    const userId = decodeURIComponent(progressMatch[1]);
    if (!auth || (auth.user.id !== userId && !isFullDashboardRootEmail(auth.user.email))) {
      return jsonResponse({ error: 'غير مصرح' }, 403);
    }

    const row = await db
      .prepare('SELECT * FROM student_progress WHERE user_id = ?')
      .bind(userId)
      .first<{
        user_id: string;
        completed_lesson_ids: string;
        visited_lesson_ids?: string;
        last_lesson_id: string | null;
        last_subject_id: string | null;
        quiz_scores: string;
        best_quiz_scores?: string;
        extra_data?: string;
        downloaded_pdfs: string;
        updated_at: string;
      }>();

    const completedIds = row ? JSON.parse(row.completed_lesson_ids || '[]') : [];
    const visitedIds = row?.visited_lesson_ids ? JSON.parse(row.visited_lesson_ids) : [...completedIds];
    const quizScores = row ? JSON.parse(row.quiz_scores || '{}') : {};
    const bestQuizScores = row?.best_quiz_scores ? JSON.parse(row.best_quiz_scores) : { ...quizScores };
    const extra = row?.extra_data ? JSON.parse(row.extra_data) : {};
    const progress: StudentProgress = row
      ? {
          userId: row.user_id,
          completedLessonIds: completedIds,
          visitedLessonIds: visitedIds,
          lastLessonId: row.last_lesson_id || undefined,
          lastSubjectId: row.last_subject_id || undefined,
          quizScores,
          bestQuizScores,
          bookmarkedLessonIds: extra.bookmarkedLessonIds || [],
          bookmarkedPdfIds: extra.bookmarkedPdfIds || [],
          lessonNotes: extra.lessonNotes || {},
          audioPositions: extra.audioPositions || {},
          videoPositions: extra.videoPositions || {},
          pdfPositions: extra.pdfPositions || {},
          downloadedPdfs: JSON.parse(row.downloaded_pdfs || '[]'),
          updatedAt: row.updated_at,
        }
      : {
          userId,
          completedLessonIds: [],
          visitedLessonIds: [],
          quizScores: {},
          bestQuizScores: {},
          bookmarkedLessonIds: [],
          bookmarkedPdfIds: [],
          lessonNotes: {},
          audioPositions: {},
          videoPositions: {},
          pdfPositions: {},
          downloadedPdfs: [],
          updatedAt: new Date().toISOString(),
        };

    return jsonResponse({ progress });
  }

  if (pathname === '/api/progress/toggle-lesson' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth) return jsonResponse({ error: 'يرجى تسجيل الدخول لحفظ التقدم' }, 401);

    const body = await readJsonBody<{ lessonId?: string; subjectId?: string }>(request);
    if (!body?.lessonId) return jsonResponse({ error: 'معرف الدرس مطلوب' }, 400);

    const userId = auth.user.id;
    const row = await db.prepare('SELECT * FROM student_progress WHERE user_id = ?').bind(userId).first<Record<string, string>>();
    const completed: string[] = row ? JSON.parse(row.completed_lesson_ids || '[]') : [];
    const visited: string[] = row?.visited_lesson_ids ? JSON.parse(row.visited_lesson_ids) : [...completed];
    const quizScores = row ? JSON.parse(row.quiz_scores || '{}') : {};
    const bestQuizScores = row?.best_quiz_scores ? JSON.parse(row.best_quiz_scores) : { ...quizScores };
    const extra = row?.extra_data ? JSON.parse(row.extra_data) : {};
    const downloadedPdfs = row ? JSON.parse(row.downloaded_pdfs || '[]') : [];

    const nextCompleted = completed.includes(body.lessonId)
      ? completed.filter((id) => id !== body.lessonId)
      : [...completed, body.lessonId];
    if (!visited.includes(body.lessonId)) {
      visited.push(body.lessonId);
    }

    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO student_progress (user_id, completed_lesson_ids, visited_lesson_ids, last_lesson_id, last_subject_id, quiz_scores, best_quiz_scores, extra_data, downloaded_pdfs, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           completed_lesson_ids = excluded.completed_lesson_ids,
           visited_lesson_ids = excluded.visited_lesson_ids,
           last_lesson_id = excluded.last_lesson_id,
           last_subject_id = excluded.last_subject_id,
           updated_at = excluded.updated_at`
      )
      .bind(
        userId,
        JSON.stringify(nextCompleted),
        JSON.stringify(visited),
        body.lessonId,
        body.subjectId || row?.last_subject_id || null,
        JSON.stringify(quizScores),
        JSON.stringify(bestQuizScores),
        JSON.stringify(extra),
        JSON.stringify(downloadedPdfs),
        now
      )
      .run();

    return jsonResponse({
      progress: {
        userId,
        completedLessonIds: nextCompleted,
        visitedLessonIds: visited,
        lastLessonId: body.lessonId,
        lastSubjectId: body.subjectId || row?.last_subject_id || undefined,
        quizScores,
        bestQuizScores,
        ...extra,
        downloadedPdfs,
        updatedAt: now,
      },
    });
  }

  if (pathname === '/api/progress/quiz-result' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth) return jsonResponse({ error: 'يرجى تسجيل الدخول لحفظ نتيجة الاختبار' }, 401);

    const body = await readJsonBody<{ lessonId?: string; score?: number }>(request);
    if (!body?.lessonId || typeof body.score !== 'number') {
      return jsonResponse({ error: 'المعلومات غير مكتملة' }, 400);
    }

    const userId = auth.user.id;
    const row = await db.prepare('SELECT * FROM student_progress WHERE user_id = ?').bind(userId).first<Record<string, string>>();
    const completed: string[] = row ? JSON.parse(row.completed_lesson_ids || '[]') : [];
    const visited: string[] = row?.visited_lesson_ids ? JSON.parse(row.visited_lesson_ids) : [...completed];
    const quizScores: Record<string, number> = row ? JSON.parse(row.quiz_scores || '{}') : {};
    const bestQuizScores: Record<string, number> = row?.best_quiz_scores ? JSON.parse(row.best_quiz_scores) : { ...quizScores };
    const extra = row?.extra_data ? JSON.parse(row.extra_data) : {};
    const downloadedPdfs = row ? JSON.parse(row.downloaded_pdfs || '[]') : [];

    quizScores[body.lessonId] = body.score;
    bestQuizScores[body.lessonId] = Math.max(bestQuizScores[body.lessonId] || 0, body.score);
    if (body.score >= 60 && !completed.includes(body.lessonId)) {
      completed.push(body.lessonId);
    }
    if (!visited.includes(body.lessonId)) {
      visited.push(body.lessonId);
    }

    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO student_progress (user_id, completed_lesson_ids, visited_lesson_ids, quiz_scores, best_quiz_scores, extra_data, downloaded_pdfs, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           completed_lesson_ids = excluded.completed_lesson_ids,
           visited_lesson_ids = excluded.visited_lesson_ids,
           quiz_scores = excluded.quiz_scores,
           best_quiz_scores = excluded.best_quiz_scores,
           updated_at = excluded.updated_at`
      )
      .bind(userId, JSON.stringify(completed), JSON.stringify(visited), JSON.stringify(quizScores), JSON.stringify(bestQuizScores), JSON.stringify(extra), JSON.stringify(downloadedPdfs), now)
      .run();

    return jsonResponse({
      progress: {
        userId,
        completedLessonIds: completed,
        visitedLessonIds: visited,
        quizScores,
        bestQuizScores,
        ...extra,
        downloadedPdfs,
        updatedAt: now,
      },
    });
  }

  if (pathname === '/api/progress/track' && method === 'POST') {
    const auth = await authenticateRequest(request, db);
    if (!auth) return jsonResponse({ error: 'يرجى تسجيل الدخول' }, 401);

    const body = await readJsonBody<{
      lessonId?: string;
      subjectId?: string;
      pdfId?: string;
      bookmarkLessonId?: string;
      bookmarkPdfId?: string;
      noteLessonId?: string;
      noteText?: string;
      audioPosition?: { id: string; seconds: number };
      videoPosition?: { id: string; seconds: number };
      pdfPosition?: { id: string; pageNote?: string; zoom?: number };
    }>(request);
    if (
      !body?.lessonId &&
      !body?.pdfId &&
      !body?.bookmarkLessonId &&
      !body?.bookmarkPdfId &&
      !body?.noteLessonId &&
      !body?.audioPosition &&
      !body?.videoPosition &&
      !body?.pdfPosition
    ) {
      return jsonResponse({ error: 'المعلومات غير مكتملة' }, 400);
    }

    const userId = auth.user.id;
    const row = await db.prepare('SELECT * FROM student_progress WHERE user_id = ?').bind(userId).first<Record<string, string>>();
    const completed: string[] = row ? JSON.parse(row.completed_lesson_ids || '[]') : [];
    const visited: string[] = row?.visited_lesson_ids ? JSON.parse(row.visited_lesson_ids) : [...completed];
    const quizScores: Record<string, number> = row ? JSON.parse(row.quiz_scores || '{}') : {};
    const bestQuizScores: Record<string, number> = row?.best_quiz_scores ? JSON.parse(row.best_quiz_scores) : { ...quizScores };
    const extra = row?.extra_data ? JSON.parse(row.extra_data) : {};
    const downloadedPdfs: string[] = row ? JSON.parse(row.downloaded_pdfs || '[]') : [];
    const now = new Date().toISOString();

    if (body.lessonId && !visited.includes(body.lessonId)) {
      visited.push(body.lessonId);
    }
    if (body.pdfId && !downloadedPdfs.includes(body.pdfId)) {
      downloadedPdfs.push(body.pdfId);
    }
    if (body.bookmarkLessonId) {
      const list: string[] = Array.isArray(extra.bookmarkedLessonIds) ? extra.bookmarkedLessonIds : [];
      extra.bookmarkedLessonIds = list.includes(body.bookmarkLessonId)
        ? list.filter((id) => id !== body.bookmarkLessonId)
        : [body.bookmarkLessonId, ...list];
    }
    if (body.bookmarkPdfId) {
      const list: string[] = Array.isArray(extra.bookmarkedPdfIds) ? extra.bookmarkedPdfIds : [];
      extra.bookmarkedPdfIds = list.includes(body.bookmarkPdfId)
        ? list.filter((id) => id !== body.bookmarkPdfId)
        : [body.bookmarkPdfId, ...list];
    }
    if (body.noteLessonId) {
      if (!extra.lessonNotes) extra.lessonNotes = {};
      const cleaned = String(body.noteText || '').trim();
      if (cleaned) {
        extra.lessonNotes[body.noteLessonId] = { text: cleaned, updatedAt: now };
      } else {
        delete extra.lessonNotes[body.noteLessonId];
      }
    }
    if (body.audioPosition && body.audioPosition.id && typeof body.audioPosition.seconds === 'number') {
      if (!extra.audioPositions) extra.audioPositions = {};
      extra.audioPositions[body.audioPosition.id] = Math.max(0, Math.floor(body.audioPosition.seconds));
    }
    if (body.videoPosition && body.videoPosition.id && typeof body.videoPosition.seconds === 'number') {
      if (!extra.videoPositions) extra.videoPositions = {};
      extra.videoPositions[body.videoPosition.id] = Math.max(0, Math.floor(body.videoPosition.seconds));
    }
    if (body.pdfPosition && body.pdfPosition.id) {
      if (!extra.pdfPositions) extra.pdfPositions = {};
      const prevPos = extra.pdfPositions[body.pdfPosition.id] || { updatedAt: now };
      extra.pdfPositions[body.pdfPosition.id] = {
        ...prevPos,
        ...(body.pdfPosition.pageNote !== undefined ? { pageNote: String(body.pdfPosition.pageNote) } : {}),
        ...(typeof body.pdfPosition.zoom === 'number' ? { zoom: body.pdfPosition.zoom } : {}),
        updatedAt: now,
      };
    }

    const nextLessonId = body.lessonId || row?.last_lesson_id || null;
    const nextSubjectId = body.subjectId || row?.last_subject_id || null;

    await db
      .prepare(
        `INSERT INTO student_progress (user_id, completed_lesson_ids, visited_lesson_ids, last_lesson_id, last_subject_id, quiz_scores, best_quiz_scores, extra_data, downloaded_pdfs, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           visited_lesson_ids = excluded.visited_lesson_ids,
           last_lesson_id = excluded.last_lesson_id,
           last_subject_id = excluded.last_subject_id,
           extra_data = excluded.extra_data,
           downloaded_pdfs = excluded.downloaded_pdfs,
           updated_at = excluded.updated_at`
      )
      .bind(
        userId,
        JSON.stringify(completed),
        JSON.stringify(visited),
        nextLessonId,
        nextSubjectId,
        JSON.stringify(quizScores),
        JSON.stringify(bestQuizScores),
        JSON.stringify(extra),
        JSON.stringify(downloadedPdfs),
        now
      )
      .run();

    return jsonResponse({
      progress: {
        userId,
        completedLessonIds: completed,
        visitedLessonIds: visited,
        lastLessonId: nextLessonId || undefined,
        lastSubjectId: nextSubjectId || undefined,
        quizScores,
        bestQuizScores,
        bookmarkedLessonIds: extra.bookmarkedLessonIds || [],
        bookmarkedPdfIds: extra.bookmarkedPdfIds || [],
        lessonNotes: extra.lessonNotes || {},
        audioPositions: extra.audioPositions || {},
        videoPositions: extra.videoPositions || {},
        pdfPositions: extra.pdfPositions || {},
        downloadedPdfs,
        updatedAt: now,
      },
    });
  }

  // 13. Stats & Search
  if (pathname === '/api/stats' && method === 'GET') {
    const semesters = filterVisibleSemesters(await getSemestersFromD1(db), null);
    const stuCnt = await db
      .prepare(`SELECT COUNT(*) as cnt FROM users WHERE role IN ('طالب', 'عادي')`)
      .first<{ cnt: number }>();

    let totalSubjects = 0;
    let totalLessons = 0;
    let totalVideos = 0;
    let totalPdfs = 0;

    for (const sem of semesters) {
      totalSubjects += sem.subjects.length;
      for (const sub of sem.subjects) {
        totalLessons += sub.lessons.length;
        for (const les of sub.lessons) {
          totalVideos += les.videos?.length || 0;
          totalPdfs += les.pdfs?.length || 0;
        }
      }
    }

    return jsonResponse({
      totalSemesters: semesters.length,
      totalSubjects,
      totalLessons,
      totalVideos,
      totalPdfs,
      totalStudents: stuCnt?.cnt || 0,
      totalProfessors: 14,
    });
  }

  if (pathname === '/api/search' && method === 'GET') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    if (!q) return jsonResponse({ results: [] });

    const auth = await authenticateRequest(request, db);
    const semesters = filterVisibleSemesters(await getSemestersFromD1(db), auth?.user);
    const results: unknown[] = [];

    for (const sem of semesters) {
      for (const sub of sem.subjects) {
        if (
          sub.title.toLowerCase().includes(q) ||
          sub.description.toLowerCase().includes(q) ||
          sub.professor.toLowerCase().includes(q)
        ) {
          results.push({
            type: 'subject',
            semesterTitle: sem.title,
            subjectId: sub.id,
            title: sub.title,
            description: sub.description,
            professor: sub.professor,
          });
        }
        for (const les of sub.lessons) {
          if (
            les.title.toLowerCase().includes(q) ||
            (les.researcherStudent && les.researcherStudent.toLowerCase().includes(q)) ||
            (les.summary && les.summary.toLowerCase().includes(q))
          ) {
            results.push({
              type: 'lesson',
              semesterTitle: sem.title,
              subjectId: sub.id,
              subjectTitle: sub.title,
              lessonId: les.id,
              title: les.title,
              researcherStudent: les.researcherStudent,
              summary: les.summary,
            });
          }
          for (const pdf of les.pdfs || []) {
            if (pdf.title.toLowerCase().includes(q)) {
              results.push({
                type: 'pdf',
                semesterTitle: sem.title,
                subjectId: sub.id,
                subjectTitle: sub.title,
                lessonId: les.id,
                lessonTitle: les.title,
                title: pdf.title,
                fileUrl: pdf.fileUrl,
              });
            }
          }
          for (const vid of les.videos || []) {
            if (vid.title.toLowerCase().includes(q)) {
              results.push({
                type: 'video',
                semesterTitle: sem.title,
                subjectId: sub.id,
                subjectTitle: sub.title,
                lessonId: les.id,
                lessonTitle: les.title,
                title: vid.title,
                youtubeUrl: vid.youtubeUrl,
                duration: vid.duration,
              });
            }
          }
        }
      }
    }
    return jsonResponse({ results });
  }

  // 14. AI Endpoints (optional Gemini key in Cloudflare Secrets)
  if (pathname === '/api/ai/ask' && method === 'POST') {
    const body = await readJsonBody<{ question?: string; contextLessonTitle?: string; contextSubjectTitle?: string }>(request);
    if (!body?.question) return jsonResponse({ error: 'السؤال مطلوب' }, 400);

    if (env.GEMINI_API_KEY) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `أنت المساعد الأكاديمي الرسمي لماستر الشريعة والابتكار الرقمي. المادة: ${body.contextSubjectTitle || 'عام'} | الدرس: ${body.contextLessonTitle || 'عام'}\n\nالسؤال: ${body.question}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (geminiRes.ok) {
          const gData = (await geminiRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const reply = gData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) return jsonResponse({ answer: reply });
        }
      } catch {}
    }

    return jsonResponse({
      answer: `بناءً على مقررات ماستر الشريعة والابتكار الرقمي (${body.contextSubjectTitle || 'البرنامج الأكاديمي'}):
يتطلب هذا المحور الموازنة بين التأصيل الشرعي (الفقه والأصول والمقاصد) وتطبيقات الابتكار الرقمي والذكاء الاصطناعي. نوصيك بمراجعة وثائق PDF المرفقة في الدرس والربط بين القواعد الكلية والتنزيل الرقمي المعاصر.`,
    });
  }

  if (pathname === '/api/ai/summarize' && method === 'POST') {
    const body = await readJsonBody<{ lessonTitle?: string; lessonContent?: string }>(request);
    if (!body?.lessonTitle) return jsonResponse({ error: 'عنوان الدرس مطلوب' }, 400);
    return jsonResponse({
      summary: `ملخص الدرس (${body.lessonTitle}):
- المحور الأساسي: التأصيل الشرعي للموضوع وتطبيقاته في البيئة الرقمية.
- القواعد المستخلصة: مراعاة المقاصد الشرعية، صيانة الموثوقية العلمية، وتوظيف التقنيات الحديثة لخدمة علوم الشريعة.
- التوصية: مراجعة المصادر المرفقة في الدرس لإثراء البحث العلمي.`,
    });
  }

  return jsonResponse({ error: 'المسار المطلوب غير موجود' }, 404);
}
