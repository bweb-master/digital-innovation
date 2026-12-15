import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { initialSemesters, initialUsers, initialPlatformInfo } from './src/data/initialData.js';
import {
  hashPassword,
  verifyPassword,
  generateRandomToken,
  normalizeEmail,
  isRootSupervisorEmail,
  isFullDashboardRootEmail,
  timingSafeEqualStr,
} from './src/utils/passwordCrypto.js';
import type { Semester, User, UserRole, StudentProgress, LessonComment, PlatformInfo, StudentResearcher, AssistantPublishMode, Subject, Lesson } from './src/types/index.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '15mb' }));

interface StoredUser extends User {
  passwordHash?: string;
}

interface StoredSession {
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

interface BackupSnapshot {
  id: number;
  entity_key: 'semesters' | 'platform_info';
  snapshot: unknown;
  created_at: string;
}

// In-memory data store with disk persistence
let semesters: Semester[] = JSON.parse(JSON.stringify(initialSemesters));
let users: StoredUser[] = JSON.parse(JSON.stringify(initialUsers));
let platformInfo: PlatformInfo = JSON.parse(JSON.stringify(initialPlatformInfo));
let sessions: Record<string, StoredSession> = {};
let backups: BackupSnapshot[] = [];
let nextBackupId = 1;

let studentProgress: Record<string, StudentProgress> = {
  'user-student': {
    userId: 'user-student',
    completedLessonIds: ['l-quran-1', 'l-nlp-1'],
    visitedLessonIds: ['l-quran-1', 'l-nlp-1', 'l-quran-2'],
    lastLessonId: 'l-quran-2',
    lastSubjectId: 's1-quran-ai',
    quizScores: { 'l-quran-1': 100 },
    downloadedPdfs: ['pdf-q1'],
    updatedAt: new Date().toISOString()
  }
};

let comments: Record<string, LessonComment[]> = {
  'l-quran-1': [
    {
      id: 'c-1',
      lessonId: 'l-quran-1',
      userId: 'user-student',
      userName: 'أمينة الوزاني',
      userRole: 'طالب',
      content: 'درس رائع وتأصيل ماتع يجمع بين دلالات الآيات التشريعية والنمذجة السوسيولوجية الحديثة! جزاكم الله خيراً.',
      rating: 5,
      createdAt: '2026-09-12T14:20:00Z'
    }
  ]
};

function normalizePublishMode(val?: string | null): AssistantPublishMode {
  return val === 'requires_approval' ? 'requires_approval' : 'direct';
}

function sanitizeUser(u: StoredUser): User {
  const { passwordHash: _removed, ...safe } = u;
  return {
    ...safe,
    publishMode: normalizePublishMode(safe.publishMode)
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
  return allowedPerms.some(p => roles.includes(p));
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
  return all.map(sem => ({
    ...sem,
    subjects: (sem.subjects || [])
      .filter(sub => sub.approvalStatus !== 'pending' || isSubmittedByAuthUser(sub, authUser))
      .map(sub => ({
        ...sub,
        lessons: (sub.lessons || []).filter(
          les => les.approvalStatus !== 'pending' || isSubmittedByAuthUser(les, authUser)
        )
      }))
  }));
}

function mergeSemestersWithRBAC(current: Semester[], incoming: Semester[], authUser: User): Semester[] {
  let fullIncoming = incoming;
  if (incoming.length < 4) {
    fullIncoming = initialSemesters.map(base => {
      const inc = incoming.find(s => s.id === base.id);
      if (inc) return inc;
      const cur = current.find(s => s.id === base.id);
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

  return fullIncoming.map(incSem => {
    const curSem = current.find(s => s.id === incSem.id);
    const incSubIds = new Set((incSem.subjects || []).map(s => s.id));

    const processedSubjects: Subject[] = (incSem.subjects || []).map(sub => {
      const existingSub = curSubMap.get(sub.id);
      const processedLessons: Lesson[] = (sub.lessons || []).map(les => {
        const existingLes = curLessonMap.get(les.id);
        if (existingLes) {
          return {
            ...les,
            approvalStatus: existingLes.approvalStatus,
            submittedByUserId: existingLes.submittedByUserId,
            submittedByEmail: existingLes.submittedByEmail,
            submittedByName: existingLes.submittedByName,
            submittedAt: existingLes.submittedAt
          };
        }
        return requiresApproval
          ? {
              ...les,
              approvalStatus: 'pending',
              submittedByUserId: authUser.id,
              submittedByEmail: authUser.email,
              submittedByName: submitterName,
              submittedAt: now
            }
          : { ...les, approvalStatus: 'approved' };
      });

      if (existingSub) {
        const incLessonIds = new Set(processedLessons.map(l => l.id));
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
          lessons: processedLessons
        };
      }

      const finalNewSubLessons = requiresApproval
        ? processedLessons.map(l => ({
            ...l,
            approvalStatus: 'pending' as const,
            submittedByUserId: authUser.id,
            submittedByEmail: authUser.email,
            submittedByName: submitterName,
            submittedAt: now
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
            lessons: finalNewSubLessons
          }
        : { ...sub, approvalStatus: 'approved', lessons: finalNewSubLessons };
    });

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

// Persistent Disk Storage
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'platform_database.json');

function loadPersistedData() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (parsed.semesters && Array.isArray(parsed.semesters) && parsed.semesters.length > 0) {
        semesters = parsed.semesters;
      }
      if (parsed.platformInfo && typeof parsed.platformInfo === 'object') {
        platformInfo = parsed.platformInfo;
      }
      if (parsed.users && Array.isArray(parsed.users) && parsed.users.length > 0) {
        users = parsed.users;
      }
      if (parsed.studentProgress && typeof parsed.studentProgress === 'object') {
        studentProgress = parsed.studentProgress;
      }
      if (parsed.comments && typeof parsed.comments === 'object') {
        comments = parsed.comments;
      }
      if (parsed.sessions && typeof parsed.sessions === 'object') {
        sessions = parsed.sessions;
      }
      if (Array.isArray(parsed.backups)) {
        backups = parsed.backups;
        nextBackupId = backups.reduce((mx, b) => Math.max(mx, b.id || 0), 0) + 1;
      }
      console.log('Loaded persisted data from disk (.data/platform_database.json)');
    }
  } catch (err) {
    console.error('Error loading persisted data:', err);
  }
}

function savePersistedData() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const payload = {
      semesters,
      platformInfo,
      users,
      studentProgress,
      comments,
      sessions,
      backups,
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), 'utf-8');

    // Sync public curriculum/info JSON (only approved content, never users/sessions or pending drafts)
    const publicDataDir = path.join(process.cwd(), 'public', 'data');
    if (!fs.existsSync(publicDataDir)) fs.mkdirSync(publicDataDir, { recursive: true });
    fs.writeFileSync(path.join(publicDataDir, 'curriculum.json'), JSON.stringify(filterVisibleSemesters(semesters, null), null, 2), 'utf-8');
    fs.writeFileSync(path.join(publicDataDir, 'platform-info.json'), JSON.stringify(platformInfo, null, 2), 'utf-8');

    const distDataDir = path.join(process.cwd(), 'dist', 'data');
    if (fs.existsSync(distDataDir)) {
      fs.writeFileSync(path.join(distDataDir, 'curriculum.json'), JSON.stringify(semesters, null, 2), 'utf-8');
      fs.writeFileSync(path.join(distDataDir, 'platform-info.json'), JSON.stringify(platformInfo, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Error saving persisted data:', err);
  }
}

function recordBackup(entity_key: 'semesters' | 'platform_info', snapshot: unknown) {
  backups.unshift({
    id: nextBackupId++,
    entity_key,
    snapshot: JSON.parse(JSON.stringify(snapshot)),
    created_at: new Date().toISOString()
  });
  if (backups.length > 50) {
    backups = backups.slice(0, 50);
  }
}

loadPersistedData();

// Helper: Authenticate Bearer token
function authenticateReq(req: Request): { user: StoredUser; token: string } | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const session = sessions[token];
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    delete sessions[token];
    savePersistedData();
    return null;
  }

  const foundUser = users.find(u => u.id === session.userId);
  if (!foundUser) return null;
  return { user: foundUser, token };
}

function createSessionToken(userId: string): string {
  const token = generateRandomToken(32);
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  sessions[token] = {
    token,
    userId,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString()
  };
  savePersistedData();
  return token;
}

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Health & Database Status Routes
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, provider: 'local-json', hasD1Binding: false });
});

app.get('/api/db-status', (_req: Request, res: Response) => {
  let subjects = 0;
  let lessons = 0;
  for (const s of semesters) {
    subjects += s.subjects.length;
    for (const sub of s.subjects) lessons += sub.lessons.length;
  }
  res.json({
    connected: true,
    provider: 'local-json',
    hasD1Binding: false,
    requiresD1Binding: false,
    repoUrl: 'https://github.com/bweb-master/digital-innovation',
    message: 'الخادم المحلي متصل ويحفظ كافة التعديلات والنسخ الاحتياطية في قاعدة البيانات المحلية (.data/platform_database.json) وجاهز للنشر على Cloudflare D1.',
    counts: {
      semesters: semesters.length,
      subjects,
      lessons,
      users: users.length,
      researchers: platformInfo.researchers?.length || 0,
      backups: backups.length
    }
  });
});

// Admin first-run bootstrap check
app.get('/api/auth/admin-status', (req: Request, res: Response) => {
  const email = normalizeEmail(String(req.query.email || ''));
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  if (!isFullDashboardRootEmail(email)) {
    return res.json({ isRootEmail: false, hasEnvPasscode, needsAdminSetup: false });
  }
  const existing = users.find(u => normalizeEmail(u.email) === email);
  const hasStoredHash = Boolean(existing?.passwordHash && existing.passwordHash.length > 0);
  return res.json({
    isRootEmail: true,
    hasEnvPasscode,
    needsAdminSetup: !hasEnvPasscode && !hasStoredHash
  });
});

// First-run root supervisor password claim
app.post('/api/auth/bootstrap-admin', async (req: Request, res: Response) => {
  const { email, password, confirmPassword } = req.body || {};
  const normalized = normalizeEmail(email);
  if (!normalized || !password) {
    return res.status(400).json({ error: 'البريد وكلمة المرور مطلوبان' });
  }
  if (!isFullDashboardRootEmail(normalized)) {
    return res.status(403).json({ error: 'غير مصرح بإعداد هذا الحساب' });
  }
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return res.status(403).json({ error: 'كلمة مرور المشرف مضبوطة مسبقاً عبر ADMIN_PASSCODE' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن لا تقل عن 6 أحرف' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'كلمتا المرور غير متطابقتين' });
  }

  let existing = users.find(u => normalizeEmail(u.email) === normalized);
  if (existing && existing.passwordHash && existing.passwordHash.length > 0) {
    return res.status(403).json({ error: 'تم إعداد كلمة المرور التأسيسية للمشرف مسبقاً' });
  }

  const pwHash = await hashPassword(String(password));
  if (existing) {
    existing.passwordHash = pwHash;
    existing.role = 'مشرف';
  } else {
    existing = {
      id: normalized === 'bwebtice@gmail.com' ? 'user-admin' : 'user-admin-primary',
      firstName: 'المشرف',
      lastName: 'العام',
      email: normalized,
      gender: 'ذكر',
      role: 'مشرف',
      studentId: 'SUP-2026-001',
      passwordHash: pwHash,
      createdAt: new Date().toISOString()
    };
    users.unshift(existing);
  }

  savePersistedData();
  const token = createSessionToken(existing.id);
  return res.json({
    user: sanitizeUser(existing),
    token,
    message: 'تم إعداد كلمة مرور المشرف وحفظها مشفرة بنجاح'
  });
});

// Authentication Routes
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' });
  }

  const normalized = normalizeEmail(email);
  let user = users.find(u => normalizeEmail(u.email) === normalized);

  if (isRootSupervisorEmail(normalized)) {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const hasEnvPass = envPass.length > 0;
    const hasStoredHash = Boolean(user?.passwordHash && user.passwordHash.length > 0);

    if (!hasEnvPass && !hasStoredHash) {
      return res.status(409).json({
        error: 'يرجى تعيين كلمة المرور التأسيسية للمشرف الرئيسي أولاً',
        needsAdminSetup: true
      });
    }

    const envMatch = hasEnvPass && timingSafeEqualStr(String(password), envPass);
    const hashMatch = hasStoredHash && (await verifyPassword(String(password), user?.passwordHash));

    if (!envMatch && !hashMatch) {
      return res.status(401).json({ error: 'كلمة المرور غير صحيحة' });
    }

    if (!user) {
      user = {
        id: normalized === 'bwebtice@gmail.com' ? 'user-admin' : `admin-${Date.now()}`,
        firstName: 'المشرف',
        lastName: 'العام',
        email: normalized,
        gender: 'ذكر',
        role: 'مشرف',
        studentId: 'ADMIN-SDI-01',
        createdAt: new Date().toISOString()
      };
      users.unshift(user);
    } else {
      user.role = 'مشرف';
    }

    savePersistedData();
    const token = createSessionToken(user.id);
    return res.json({
      user: sanitizeUser(user),
      token,
      message: 'مرحباً بك في لوحة الإشراف الكامل للمنصة الأكاديمية'
    });
  }

  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
  }

  const valid = await verifyPassword(String(password), user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
  }

  const token = createSessionToken(user.id);
  return res.json({
    user: sanitizeUser(user),
    token,
    message:
      user.role === 'مشرف'
        ? 'مرحباً بك في لوحة الإشراف الكامل للمنصة'
        : user.role === 'مساعد'
        ? 'مرحباً بك في لوحة المساعد الأكاديمي'
        : 'تم تسجيل الدخول بنجاح'
  });
});

app.post('/api/auth/register', (_req: Request, res: Response) => {
  return res.status(403).json({
    error: 'تم إيقاف التسجيل الجديد؛ يتم إنشاء الحسابات من قبل المشرف العام فقط عبر لوحة الإدارة.'
  });
});

app.get('/api/auth/me', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth) return res.status(401).json({ error: 'غير مصرح' });
  res.json({ user: sanitizeUser(auth.user) });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (auth) {
    delete sessions[auth.token];
    savePersistedData();
  }
  res.json({ success: true });
});

app.post('/api/auth/reset-password', (req: Request, res: Response) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'البريد الإلكتروني مطلوب' });
  res.json({ message: 'تم تسجيل طلب استرجاع كلمة المرور، يرجى التواصل مع المشرف الأكاديمي عند الحاجة.' });
});

// Users Management (Root Supervisors Only)
app.get('/api/users', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }
  res.json({ users: users.map(sanitizeUser) });
});

app.post('/api/users', async (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }

  const { user: input, password } = req.body || {};
  if (!input || !input.email || !input.firstName || !input.lastName) {
    return res.status(400).json({ error: 'بيانات المستخدم غير مكتملة' });
  }

  const normalized = normalizeEmail(input.email);
  if (isRootSupervisorEmail(normalized)) {
    return res.status(403).json({ error: 'لا يمكن تعديل حساب المشرف الرئيسي المحمي' });
  }

  const rawPassword = String(password || input.password || '');
  const existingIdx = users.findIndex(u => normalizeEmail(u.email) === normalized || u.id === input.id);

  if (existingIdx === -1 && rawPassword.length < 6) {
    return res.status(400).json({ error: 'كلمة المرور (6 أحرف على الأقل) مطلوبة لإنشاء حساب جديد' });
  }

  const allowedRole: UserRole =
    input.role === 'مشرف' || input.role === 'مساعد' || input.role === 'طالب' ? input.role : 'طالب';
  const assignedRoles = allowedRole === 'مساعد' && Array.isArray(input.assignedRoles) ? input.assignedRoles : [];
  const publishMode: AssistantPublishMode = allowedRole === 'مساعد' ? normalizePublishMode(input.publishMode) : 'direct';

  if (existingIdx !== -1) {
    const pwHash = rawPassword.length >= 6 ? await hashPassword(rawPassword) : users[existingIdx].passwordHash;
    users[existingIdx] = {
      ...users[existingIdx],
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      gender: input.gender === 'أنثى' ? 'أنثى' : 'ذكر',
      role: allowedRole,
      assignedRoles,
      publishMode,
      passwordHash: pwHash
    };
    savePersistedData();
    return res.json({ success: true, user: sanitizeUser(users[existingIdx]), message: 'تم تحديث بيانات المستخدم بنجاح' });
  }

  const pwHash = await hashPassword(rawPassword);
  const created: StoredUser = {
    id: `usr-${Date.now()}-${generateRandomToken(4)}`,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    gender: input.gender === 'أنثى' ? 'أنثى' : 'ذكر',
    email: normalized,
    role: allowedRole,
    assignedRoles,
    publishMode,
    passwordHash: pwHash,
    studentId: allowedRole === 'مشرف' ? 'ADMIN-SDI-01' : `M-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString()
  };

  users.unshift(created);
  savePersistedData();
  res.status(201).json({ success: true, user: sanitizeUser(created), message: 'تمت إضافة المستخدم بنجاح' });
});

app.patch('/api/users/:id/role', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }

  const { id } = req.params;
  const { role, assignedRoles, publishMode } = req.body || {};
  const targetUser = users.find(u => u.id === id);
  if (!targetUser) return res.status(404).json({ error: 'المستخدم غير موجود' });

  if (isRootSupervisorEmail(targetUser.email)) {
    return res.status(403).json({ error: 'لا يمكن تعديل صلاحيات المشرف الرئيسي المحمي' });
  }

  if (role === 'مشرف' || role === 'مساعد' || role === 'طالب') {
    targetUser.role = role;
  }
  if (targetUser.role === 'طالب') {
    targetUser.assignedRoles = [];
    targetUser.publishMode = 'direct';
  } else {
    if (Array.isArray(assignedRoles)) {
      targetUser.assignedRoles = assignedRoles;
    }
    if (targetUser.role === 'مساعد' && publishMode !== undefined) {
      targetUser.publishMode = normalizePublishMode(publishMode);
    } else if (targetUser.role === 'مشرف') {
      targetUser.publishMode = 'direct';
    }
  }

  savePersistedData();
  res.json({ user: sanitizeUser(targetUser), message: 'تم حفظ وتحديث صلاحيات وأدوار المستخدم بنجاح' });
});

app.patch('/api/users/:id', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth) return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });

  const { id } = req.params;
  if (auth.user.id !== id && !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'غير مصرح بتعديل حساب آخر' });
  }

  const targetUser = users.find(u => u.id === id);
  if (!targetUser) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const { firstName, lastName, gender, phone, bio } = req.body || {};
  if (firstName?.trim()) targetUser.firstName = firstName.trim();
  if (lastName?.trim()) targetUser.lastName = lastName.trim();
  if (gender === 'ذكر' || gender === 'أنثى') targetUser.gender = gender;
  if (phone !== undefined) targetUser.phone = String(phone).trim();
  if (bio !== undefined) targetUser.bio = String(bio).trim();

  savePersistedData();
  res.json({ user: sanitizeUser(targetUser), message: 'تم تحديث معلوماتك الشخصية بنجاح' });
});

app.delete('/api/users/:id', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }

  const { id } = req.params;
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'المستخدم غير موجود' });

  if (isRootSupervisorEmail(users[idx].email)) {
    return res.status(403).json({ error: 'أمان النظام: لا يمكن حذف حساب المشرف الرئيسي المحمي' });
  }

  users.splice(idx, 1);
  Object.keys(sessions).forEach((tok) => {
    if (sessions[tok].userId === id) delete sessions[tok];
  });
  savePersistedData();
  res.json({ message: 'تم حذف المستخدم بنجاح' });
});

// Semesters & Curriculum Routes
app.get('/api/semesters', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  res.json({ semesters: filterVisibleSemesters(semesters, auth?.user) });
});

const handleSaveSemestersRoute = (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['edit_curriculum', 'add_subject_or_activity', 'manage_media', 'manage_pdfs', 'manage_quizzes'])) {
    return res.status(403).json({ error: 'صلاحية التعديل مخصصة للمشرفين والمساعدين المصرح لهم فقط' });
  }

  const { data } = req.body || {};
  if (!Array.isArray(data)) {
    return res.status(400).json({ error: 'بيانات غير صالحة' });
  }

  const sanitizedIncoming = mergeSemestersWithRBAC(semesters, data as Semester[], auth.user);
  recordBackup('semesters', semesters);
  semesters = sanitizedIncoming;
  savePersistedData();
  const msg = !isSupervisorUser(auth.user) && normalizePublishMode(auth.user.publishMode) === 'requires_approval'
    ? 'تم حفظ الإضافة في قائمة انتظار تأكيد المشرف العام بنجاح ✅'
    : 'تم حفظ تعديلات المنصة والمقررات مع نسخة احتياطية تلقائية بنجاح ✅';
  return res.json({ semesters: filterVisibleSemesters(semesters, auth.user), message: msg });
};

app.put('/api/semesters', handleSaveSemestersRoute);
app.post('/api/semesters', handleSaveSemestersRoute);

app.post('/api/lessons/save', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['edit_curriculum', 'add_subject_or_activity', 'manage_media', 'manage_pdfs', 'manage_quizzes'])) {
    return res.status(403).json({ error: 'صلاحية التعديل مخصصة للمشرفين والمساعدين المصرح لهم فقط' });
  }

  const { lesson, subjectId, previousLessonId } = (req.body || {}) as {
    lesson?: Lesson;
    subjectId?: string;
    previousLessonId?: string;
  };
  if (!lesson || !lesson.id) {
    return res.status(400).json({ error: 'بيانات الدرس غير مكتملة' });
  }

  const targetId = previousLessonId || lesson.id;
  const targetSubId = subjectId || lesson.subjectId;
  const now = new Date().toISOString();
  const isSupervisor = isSupervisorUser(auth.user);
  const requiresApproval = !isSupervisor && normalizePublishMode(auth.user.publishMode) === 'requires_approval';
  const submitterName = `${auth.user.firstName} ${auth.user.lastName}`.trim();

  let existingLesson: Lesson | undefined;
  for (const sem of semesters) {
    for (const sub of sem.subjects || []) {
      const found = (sub.lessons || []).find(l => l.id === targetId || l.id === lesson.id);
      if (found) {
        existingLesson = found;
        break;
      }
    }
    if (existingLesson) break;
  }

  const stampedLesson: Lesson = {
    ...lesson,
    pdfs: (lesson.pdfs || []).map(p => ({ ...p, lessonId: lesson.id })),
    videos: (lesson.videos || []).map(v => ({ ...v, lessonId: lesson.id })),
    audios: (lesson.audios || []).map(a => ({ ...a, lessonId: lesson.id })),
    updatedAt: now,
    approvalStatus: isSupervisor
      ? lesson.approvalStatus || existingLesson?.approvalStatus || 'approved'
      : existingLesson
      ? existingLesson.approvalStatus
      : requiresApproval
      ? 'pending'
      : 'approved',
    submittedByUserId: isSupervisor
      ? lesson.submittedByUserId ?? existingLesson?.submittedByUserId
      : existingLesson
      ? existingLesson.submittedByUserId
      : requiresApproval
      ? auth.user.id
      : undefined,
    submittedByEmail: isSupervisor
      ? lesson.submittedByEmail ?? existingLesson?.submittedByEmail
      : existingLesson
      ? existingLesson.submittedByEmail
      : requiresApproval
      ? auth.user.email
      : undefined,
    submittedByName: isSupervisor
      ? lesson.submittedByName ?? existingLesson?.submittedByName
      : existingLesson
      ? existingLesson.submittedByName
      : requiresApproval
      ? submitterName
      : undefined,
    submittedAt: isSupervisor
      ? lesson.submittedAt ?? existingLesson?.submittedAt
      : existingLesson
      ? existingLesson.submittedAt
      : requiresApproval
      ? now
      : undefined
  };

  let placed = false;
  const nextSemesters = semesters.map(sem => ({
    ...sem,
    subjects: (sem.subjects || []).map(sub => {
      const hasLesson = (sub.lessons || []).some(l => l.id === targetId);
      if (hasLesson) {
        placed = true;
        return {
          ...sub,
          lessons: (sub.lessons || []).map(l => (l.id === targetId ? stampedLesson : l))
        };
      }
      if (!placed && targetSubId && sub.id === targetSubId) {
        placed = true;
        return {
          ...sub,
          lessons: [...(sub.lessons || []), stampedLesson]
        };
      }
      return sub;
    })
  }));

  recordBackup('semesters', semesters);
  semesters = nextSemesters;
  savePersistedData();
  const msg = !isSupervisor && requiresApproval
    ? 'تم حفظ الدرس وملحقاته في قائمة انتظار تأكيد المشرف العام بنجاح ✅'
    : 'تم حفظ تعديلات الدرس بنجاح ✅';
  return res.json({ lesson: stampedLesson, semesters: filterVisibleSemesters(semesters, auth.user), message: msg });
});

// Platform Info & Student Researchers Routes
app.get('/api/platform-info', (_req: Request, res: Response) => {
  res.json({ platformInfo });
});

const handleSavePlatformInfoRoute = (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['manage_platform_settings', 'manage_researchers'])) {
    return res.status(403).json({ error: 'صلاحية تعديل إعدادات المنصة مخصصة للمشرفين والمساعدين المصرح لهم فقط' });
  }

  const { data } = req.body || {};
  if (data && typeof data === 'object') {
    recordBackup('platform_info', platformInfo);
    const canManagePlatform = hasAnyStaffPermission(auth.user, ['manage_platform_settings']);
    platformInfo = canManagePlatform
      ? { ...platformInfo, ...data }
      : { ...platformInfo, researchers: Array.isArray(data.researchers) ? data.researchers : platformInfo.researchers };
    savePersistedData();
    return res.json({ platformInfo, message: 'تم تحديث بيانات ومعلومات المنصة بنجاح ✅' });
  }
  res.status(400).json({ error: 'بيانات غير صالحة' });
};

app.put('/api/platform-info', handleSavePlatformInfoRoute);
app.post('/api/platform-info', handleSavePlatformInfoRoute);

// Backups List & Restore (Root Supervisors Only)
app.get('/api/backups', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }
  res.json({
    backups: backups.slice(0, 20).map(b => ({
      id: b.id,
      entity_key: b.entity_key,
      created_at: b.created_at
    }))
  });
});

app.post('/api/backups/restore', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !isFullDashboardRootEmail(auth.user.email)) {
    return res.status(403).json({ error: 'صلاحية حصرية للمشرف الرئيسي' });
  }
  const { id } = req.body || {};
  const found = backups.find(b => b.id === Number(id));
  if (!found) return res.status(404).json({ error: 'النسخة الاحتياطية غير موجودة' });

  if (found.entity_key === 'semesters' && Array.isArray(found.snapshot)) {
    recordBackup('semesters', semesters);
    semesters = JSON.parse(JSON.stringify(found.snapshot));
    savePersistedData();
    return res.json({ restored: 'semesters', semesters, message: 'تمت استعادة نسخة المقررات الاحتياطية بنجاح' });
  }
  if (found.entity_key === 'platform_info' && found.snapshot && typeof found.snapshot === 'object') {
    recordBackup('platform_info', platformInfo);
    platformInfo = JSON.parse(JSON.stringify(found.snapshot));
    savePersistedData();
    return res.json({ restored: 'platform_info', platformInfo, message: 'تمت استعادة نسخة بيانات المنصة الاحتياطية بنجاح' });
  }
  return res.status(400).json({ error: 'تنسيق النسخة غير مدعوم' });
});

app.post('/api/researchers', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['manage_researchers'])) {
    return res.status(403).json({ error: 'غير مصرح بإدارة بطاقات الباحثين' });
  }

  const { researcher } = req.body || {};
  if (!researcher || !researcher.name) {
    return res.status(400).json({ error: 'اسم الطالب(ة) الباحث(ة) مطلوب' });
  }
  const newRes: StudentResearcher = {
    ...researcher,
    id: researcher.id || `res-${Date.now()}`,
    roleTitle: researcher.roleTitle || 'طالب باحث'
  };
  platformInfo.researchers.unshift(newRes);
  savePersistedData();
  res.status(201).json({ researcher: newRes, platformInfo, message: 'تمت إضافة الطالب(ة) الباحث(ة) بنجاح' });
});

app.put('/api/researchers/:id', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['manage_researchers'])) {
    return res.status(403).json({ error: 'غير مصرح بإدارة بطاقات الباحثين' });
  }

  const { id } = req.params;
  const { researcher } = req.body || {};
  const idx = platformInfo.researchers.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'الباحث غير موجود' });

  platformInfo.researchers[idx] = { ...platformInfo.researchers[idx], ...researcher };
  savePersistedData();
  res.json({ researcher: platformInfo.researchers[idx], platformInfo, message: 'تم تعديل بيانات الباحث بنجاح' });
});

app.delete('/api/researchers/:id', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['manage_researchers'])) {
    return res.status(403).json({ error: 'غير مصرح بإدارة بطاقات الباحثين' });
  }

  const { id } = req.params;
  const idx = platformInfo.researchers.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'الباحث غير موجود' });

  platformInfo.researchers.splice(idx, 1);
  savePersistedData();
  res.json({ platformInfo, message: 'تم حذف بطاقة الطالب الباحث بنجاح' });
});

// Subject & Lesson CRUD helper
app.post('/api/subjects', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['add_subject_or_activity', 'edit_curriculum'])) {
    return res.status(403).json({ error: 'غير مصرح بإضافة مواد دراسية' });
  }

  const { semesterId, subject } = req.body || {};
  const semester = semesters.find(s => s.id === semesterId);
  if (!semester) return res.status(404).json({ error: 'الفصل غير موجود' });

  const needsApproval = !isSupervisorUser(auth.user) && normalizePublishMode(auth.user.publishMode) === 'requires_approval';
  recordBackup('semesters', semesters);
  const newSubject: Subject = {
    ...subject,
    id: subject.id || `subj-${Date.now()}`,
    semesterId,
    lessons: subject.lessons || [],
    approvalStatus: needsApproval ? 'pending' : 'approved',
    submittedByUserId: needsApproval ? auth.user.id : undefined,
    submittedByEmail: needsApproval ? auth.user.email : undefined,
    submittedByName: needsApproval ? `${auth.user.firstName} ${auth.user.lastName}`.trim() : undefined,
    submittedAt: needsApproval ? new Date().toISOString() : undefined
  };

  semester.subjects.push(newSubject);
  savePersistedData();
  res.status(201).json({ subject: newSubject, semesters: filterVisibleSemesters(semesters, auth.user) });
});

app.post('/api/lessons', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth || !hasAnyStaffPermission(auth.user, ['add_subject_or_activity', 'edit_curriculum'])) {
    return res.status(403).json({ error: 'غير مصرح بإضافة دروس أو أنشطة' });
  }

  const { subjectId, lesson } = req.body || {};
  let targetSubject: any = null;
  for (const sem of semesters) {
    const s = sem.subjects.find(sub => sub.id === subjectId);
    if (s) {
      targetSubject = s;
      break;
    }
  }

  if (!targetSubject) return res.status(404).json({ error: 'المادة غير موجودة' });

  const needsApproval = !isSupervisorUser(auth.user) && normalizePublishMode(auth.user.publishMode) === 'requires_approval';
  recordBackup('semesters', semesters);
  const newLesson: Lesson = {
    ...lesson,
    id: lesson.id || `les-${Date.now()}`,
    subjectId,
    order: (targetSubject.lessons.length || 0) + 1,
    sections: lesson.sections || [],
    pdfs: lesson.pdfs || [],
    videos: lesson.videos || [],
    quiz: lesson.quiz || [],
    approvalStatus: needsApproval ? 'pending' : 'approved',
    submittedByUserId: needsApproval ? auth.user.id : undefined,
    submittedByEmail: needsApproval ? auth.user.email : undefined,
    submittedByName: needsApproval ? `${auth.user.firstName} ${auth.user.lastName}`.trim() : undefined,
    submittedAt: needsApproval ? new Date().toISOString() : undefined
  };

  targetSubject.lessons.push(newLesson);
  savePersistedData();
  res.status(201).json({ lesson: newLesson, semesters: filterVisibleSemesters(semesters, auth.user) });
});

// Comments & Discussions
app.get('/api/lessons/:lessonId/comments', (req: Request, res: Response) => {
  const { lessonId } = req.params;
  res.json({ comments: comments[lessonId] || [] });
});

app.post('/api/lessons/:lessonId/comments', (req: Request, res: Response) => {
  const { lessonId } = req.params;
  const { userName, content, rating } = req.body || {};
  const cleanContent = String(content || '').trim();
  if (!cleanContent) return res.status(400).json({ error: 'نص التعليق مطلوب' });
  if (cleanContent.length > 2000) return res.status(400).json({ error: 'التعليق طويل جداً' });

  const auth = authenticateReq(req);
  const ratingNum = Math.min(5, Math.max(1, Number(rating || 5)));

  const newComment: LessonComment = {
    id: `com-${Date.now()}-${generateRandomToken(3)}`,
    lessonId,
    userId: auth ? auth.user.id : 'anonymous',
    userName: auth ? `${auth.user.firstName} ${auth.user.lastName}` : String(userName || 'طالب باحث').slice(0, 80),
    userRole: auth ? auth.user.role : 'طالب',
    content: cleanContent,
    rating: Number.isFinite(ratingNum) ? ratingNum : 5,
    createdAt: new Date().toISOString()
  };

  if (!comments[lessonId]) comments[lessonId] = [];
  comments[lessonId].unshift(newComment);
  savePersistedData();

  res.status(201).json({ comment: newComment });
});

// Student Progress (Authenticated self or supervisor)
app.get('/api/progress/:userId', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  const { userId } = req.params;
  if (!auth || (auth.user.id !== userId && !isFullDashboardRootEmail(auth.user.email))) {
    return res.status(403).json({ error: 'غير مصرح' });
  }

  const progress = studentProgress[userId] || {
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
    updatedAt: new Date().toISOString()
  };
  if (!Array.isArray(progress.visitedLessonIds)) {
    progress.visitedLessonIds = [...progress.completedLessonIds];
  }
  if (!progress.bestQuizScores) {
    progress.bestQuizScores = { ...(progress.quizScores || {}) };
  }
  res.json({ progress });
});

app.post('/api/progress/toggle-lesson', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth) return res.status(401).json({ error: 'يرجى تسجيل الدخول لحفظ التقدم' });

  const { lessonId, subjectId } = req.body || {};
  if (!lessonId) return res.status(400).json({ error: 'المعلومات غير مكتملة' });

  const userId = auth.user.id;
  if (!studentProgress[userId]) {
    studentProgress[userId] = {
      userId,
      completedLessonIds: [],
      visitedLessonIds: [],
      quizScores: {},
      bestQuizScores: {},
      downloadedPdfs: [],
      updatedAt: new Date().toISOString()
    };
  }

  const p = studentProgress[userId];
  if (!Array.isArray(p.visitedLessonIds)) p.visitedLessonIds = [...p.completedLessonIds];
  const exists = p.completedLessonIds.includes(lessonId);
  if (exists) {
    p.completedLessonIds = p.completedLessonIds.filter(id => id !== lessonId);
  } else {
    p.completedLessonIds.push(lessonId);
  }
  if (!p.visitedLessonIds.includes(lessonId)) {
    p.visitedLessonIds.push(lessonId);
  }
  p.lastLessonId = lessonId;
  if (subjectId) p.lastSubjectId = subjectId;
  p.updatedAt = new Date().toISOString();
  savePersistedData();

  res.json({ progress: p });
});

app.post('/api/progress/quiz-result', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth) return res.status(401).json({ error: 'يرجى تسجيل الدخول لحفظ نتيجة الاختبار' });

  const { lessonId, score } = req.body || {};
  if (!lessonId || typeof score !== 'number') return res.status(400).json({ error: 'المعلومات غير مكتملة' });

  const userId = auth.user.id;
  if (!studentProgress[userId]) {
    studentProgress[userId] = {
      userId,
      completedLessonIds: [],
      visitedLessonIds: [],
      quizScores: {},
      bestQuizScores: {},
      downloadedPdfs: [],
      updatedAt: new Date().toISOString()
    };
  }

  const p = studentProgress[userId];
  if (!Array.isArray(p.visitedLessonIds)) p.visitedLessonIds = [...p.completedLessonIds];
  if (!p.bestQuizScores) p.bestQuizScores = { ...(p.quizScores || {}) };
  p.quizScores[lessonId] = score;
  p.bestQuizScores[lessonId] = Math.max(p.bestQuizScores[lessonId] || 0, score);
  if (score >= 60 && !p.completedLessonIds.includes(lessonId)) {
    p.completedLessonIds.push(lessonId);
  }
  if (!p.visitedLessonIds.includes(lessonId)) {
    p.visitedLessonIds.push(lessonId);
  }
  p.updatedAt = new Date().toISOString();
  savePersistedData();

  res.json({ progress: p });
});

app.post('/api/progress/track', (req: Request, res: Response) => {
  const auth = authenticateReq(req);
  if (!auth) return res.status(401).json({ error: 'يرجى تسجيل الدخول' });

  const {
    lessonId,
    subjectId,
    pdfId,
    bookmarkLessonId,
    bookmarkPdfId,
    noteLessonId,
    noteText,
    audioPosition,
    videoPosition,
    pdfPosition
  } = req.body || {};
  if (
    !lessonId &&
    !pdfId &&
    !bookmarkLessonId &&
    !bookmarkPdfId &&
    !noteLessonId &&
    !audioPosition &&
    !videoPosition &&
    !pdfPosition
  ) {
    return res.status(400).json({ error: 'المعلومات غير مكتملة' });
  }

  const userId = auth.user.id;
  if (!studentProgress[userId]) {
    studentProgress[userId] = {
      userId,
      completedLessonIds: [],
      visitedLessonIds: [],
      quizScores: {},
      bestQuizScores: {},
      downloadedPdfs: [],
      updatedAt: new Date().toISOString()
    };
  }

  const p = studentProgress[userId];
  if (!Array.isArray(p.visitedLessonIds)) p.visitedLessonIds = [...p.completedLessonIds];
  if (lessonId) {
    p.lastLessonId = lessonId;
    if (!p.visitedLessonIds.includes(lessonId)) {
      p.visitedLessonIds.push(lessonId);
    }
  }
  if (subjectId) p.lastSubjectId = subjectId;
  if (pdfId && !p.downloadedPdfs.includes(pdfId)) {
    p.downloadedPdfs.push(pdfId);
  }

  if (bookmarkLessonId) {
    const list = Array.isArray(p.bookmarkedLessonIds) ? p.bookmarkedLessonIds : [];
    p.bookmarkedLessonIds = list.includes(bookmarkLessonId)
      ? list.filter(id => id !== bookmarkLessonId)
      : [bookmarkLessonId, ...list];
  }
  if (bookmarkPdfId) {
    const list = Array.isArray(p.bookmarkedPdfIds) ? p.bookmarkedPdfIds : [];
    p.bookmarkedPdfIds = list.includes(bookmarkPdfId)
      ? list.filter(id => id !== bookmarkPdfId)
      : [bookmarkPdfId, ...list];
  }
  if (noteLessonId) {
    if (!p.lessonNotes) p.lessonNotes = {};
    const cleaned = String(noteText || '').trim();
    if (cleaned) {
      p.lessonNotes[noteLessonId] = { text: cleaned, updatedAt: new Date().toISOString() };
    } else {
      delete p.lessonNotes[noteLessonId];
    }
  }
  if (audioPosition && audioPosition.id && typeof audioPosition.seconds === 'number') {
    if (!p.audioPositions) p.audioPositions = {};
    p.audioPositions[audioPosition.id] = Math.max(0, Math.floor(audioPosition.seconds));
  }
  if (videoPosition && videoPosition.id && typeof videoPosition.seconds === 'number') {
    if (!p.videoPositions) p.videoPositions = {};
    p.videoPositions[videoPosition.id] = Math.max(0, Math.floor(videoPosition.seconds));
  }
  if (pdfPosition && pdfPosition.id) {
    if (!p.pdfPositions) p.pdfPositions = {};
    const prevPos = p.pdfPositions[pdfPosition.id] || { updatedAt: new Date().toISOString() };
    p.pdfPositions[pdfPosition.id] = {
      ...prevPos,
      ...(pdfPosition.pageNote !== undefined ? { pageNote: String(pdfPosition.pageNote) } : {}),
      ...(typeof pdfPosition.zoom === 'number' ? { zoom: pdfPosition.zoom } : {}),
      updatedAt: new Date().toISOString()
    };
  }

  p.updatedAt = new Date().toISOString();
  savePersistedData();

  res.json({ progress: p });
});

// Platform Statistics
app.get('/api/stats', (_req: Request, res: Response) => {
  const visible = filterVisibleSemesters(semesters, null);
  let totalSubjects = 0;
  let totalLessons = 0;
  let totalVideos = 0;
  let totalPdfs = 0;

  for (const sem of visible) {
    totalSubjects += sem.subjects.length;
    for (const sub of sem.subjects) {
      totalLessons += sub.lessons.length;
      for (const les of sub.lessons) {
        totalVideos += les.videos.length;
        totalPdfs += les.pdfs.length;
      }
    }
  }

  res.json({
    totalSemesters: visible.length,
    totalSubjects,
    totalLessons,
    totalVideos,
    totalPdfs,
    totalStudents: users.filter(u => u.role === 'طالب' || u.role === 'عادي').length,
    totalProfessors: 14
  });
});

// Platform Links & GitHub/Cloudflare Deployment Info
app.get('/api/platform-links', (_req: Request, res: Response) => {
  res.json({
    githubRepoUrl: 'https://github.com/bweb-master/digital-innovation',
    cloudflarePagesUrl: 'https://dash.cloudflare.com/',
    downloadPackageUrl: '/api/download-deployment-package',
    downloadSourceUrl: '/api/download-source-package'
  });
});

// Download Complete Ready-to-Deploy ZIP Package for Cloudflare Pages / Standalone
app.get('/api/download-deployment-package', async (_req: Request, res: Response) => {
  try {
    const distPath = path.resolve(process.cwd(), 'dist');
    const zipPath = path.resolve(process.cwd(), 'sharia-digital-platform-deploy.zip');

    const { execSync } = await import('child_process');
    if (!fs.existsSync(path.join(distPath, 'index.html'))) {
      try {
        execSync('npx vite build', { stdio: 'pipe' });
      } catch {}
    }

    const publicDir = path.resolve(process.cwd(), 'public');
    if (fs.existsSync(publicDir)) {
      ['_redirects', 'netlify.toml', '_routes.json'].forEach(file => {
        const src = path.join(publicDir, file);
        const dest = path.join(distPath, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      });
    }

    const publicMediaDir = path.join(publicDir, 'media');
    const distMediaDir = path.join(distPath, 'media');
    if (fs.existsSync(publicMediaDir)) {
      fs.cpSync(publicMediaDir, distMediaDir, { recursive: true });
    }
    // Keep platform-guide.docx strictly in local preview only, not in uploaded/deployed builds
    try {
      const distGuide = path.join(distPath, 'platform-guide.docx');
      if (fs.existsSync(distGuide)) fs.unlinkSync(distGuide);
    } catch {}

    // Export public curriculum/info only (do NOT leak private user records into static dist/)
    const dataDir = path.join(distPath, 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(path.join(dataDir, 'curriculum.json'), JSON.stringify(semesters, null, 2), 'utf-8');
    fs.writeFileSync(path.join(dataDir, 'platform-info.json'), JSON.stringify(platformInfo, null, 2), 'utf-8');

    const videoMediaDir = path.join(distMediaDir, 'videos');
    if (!fs.existsSync(videoMediaDir)) fs.mkdirSync(videoMediaDir, { recursive: true });
    fs.writeFileSync(path.join(videoMediaDir, 'intro-video.json'), JSON.stringify({
      title: 'الفيديو التعريفي الرسمي: ماستر الشريعة والابتكار الرقمي',
      videoUrl: platformInfo.introVideoUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      description: 'الفيديو الرسمي المعرف بماستر الشريعة والابتكار الرقمي بكلية الشريعة والقانون أيت ملول'
    }, null, 2), 'utf-8');

    const mediaDir = path.join(distPath, 'media-catalog');
    if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });

    const allAudios: any[] = [];
    const allVideos: any[] = [];
    const allPdfs: any[] = [];
    const allQuizzes: any[] = [];
    const allThumbnails: any[] = [];

    for (const sem of semesters) {
      for (const sub of sem.subjects) {
        for (const les of sub.lessons) {
          if (les.audios) les.audios.forEach(a => allAudios.push({ ...a, subject: sub.title, lesson: les.title }));
          if (les.videos) les.videos.forEach(v => allVideos.push({ ...v, subject: sub.title, lesson: les.title }));
          if (les.pdfs) les.pdfs.forEach(p => allPdfs.push({ ...p, subject: sub.title, lesson: les.title }));
          if (les.quiz) les.quiz.forEach(q => allQuizzes.push({ ...q, subject: sub.title, lesson: les.title, lessonOrder: les.order }));
          if (les.thumbnail) allThumbnails.push({ lessonId: les.id, lessonTitle: les.title, thumbnail: les.thumbnail });
        }
      }
    }
    fs.writeFileSync(path.join(dataDir, 'quiz-questions.json'), JSON.stringify(allQuizzes, null, 2), 'utf-8');
    fs.writeFileSync(path.join(mediaDir, 'audio-catalog.json'), JSON.stringify(allAudios, null, 2), 'utf-8');
    fs.writeFileSync(path.join(mediaDir, 'video-catalog.json'), JSON.stringify(allVideos, null, 2), 'utf-8');
    fs.writeFileSync(path.join(mediaDir, 'pdf-catalog.json'), JSON.stringify(allPdfs, null, 2), 'utf-8');
    fs.writeFileSync(path.join(mediaDir, 'thumbnails-manifest.json'), JSON.stringify(allThumbnails, null, 2), 'utf-8');

    const guideSrc = path.join(publicMediaDir, 'دليل_تعديل_المنصة_والمحتويات.md');
    if (fs.existsSync(guideSrc)) {
      fs.copyFileSync(guideSrc, path.join(distPath, 'دليل_تعديل_المنصة_والمحتويات.md'));
    }

    const serveJs = `// خادم محلي مستقل لتشغيل المنصة بدون إنترنت
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 8080;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};
http.createServer((req, res) => {
  let safePath = path.normalize(decodeURI(req.url.split('?')[0])).replace(/^(\.\.[\\/\\\\])+/, '');
  let file = path.join(__dirname, safePath === '/' ? 'index.html' : safePath);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(__dirname, 'index.html');
  }
  const ext = path.extname(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => {
  console.log('http://localhost:' + PORT);
});
`;
    fs.writeFileSync(path.join(distPath, 'serve.js'), serveJs, 'utf-8');
    fs.writeFileSync(path.join(distPath, 'run_local.sh'), '#!/bin/bash\nnode serve.js\n', { encoding: 'utf-8', mode: 0o755 });
    fs.writeFileSync(path.join(distPath, 'run_local.bat'), '@echo off\nnode serve.js\npause\n', 'utf-8');

    const readmeContent = `===================================================================
دليل النشر على Cloudflare Pages و GitHub مع قاعدة بيانات Cloudflare D1
المستودع الرسمي: https://github.com/bweb-master/digital-innovation
===================================================================

للحصول على قاعدة بيانات Cloudflare D1 كاملة للكتابة والتخزين:
1. استخدم "حزمة كود المصدر الكاملة" وارفعها إلى مستودع GitHub:
   https://github.com/bweb-master/digital-innovation
2. اربط المستودع في Cloudflare Pages (Build command: npm run build | Output: dist).
3. أنشئ قاعدة بيانات D1 واربطها بالمتغير DB في Settings -> Bindings.
4. للتشغيل المحلي الثابت بدون إنترنت: شغل node serve.js
===================================================================`;
    fs.writeFileSync(path.join(distPath, 'README-DEPLOY.txt'), readmeContent, 'utf-8');

    const pyScriptPath = path.join(os.tmpdir(), `zip_deploy_${Date.now()}.py`);
    fs.writeFileSync(pyScriptPath, `
import os, zipfile
dist_dir = ${JSON.stringify(distPath)}
zip_path = ${JSON.stringify(zipPath)}
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(dist_dir):
        for file in files:
            fp = os.path.join(root, file)
            arcname = os.path.relpath(fp, dist_dir)
            zipf.write(fp, arcname)
`, 'utf-8');
    execSync(`python3 "${pyScriptPath}"`);
    try { fs.unlinkSync(pyScriptPath); } catch {}

    res.download(zipPath, 'sharia-digital-platform-deploy.zip', (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ error: 'فشل إرسال حزمة النشر', details: err?.message });
      }
    });
  } catch (err: any) {
    console.error('Error generating deployment package:', err);
    res.status(500).json({ error: 'فشل إنشاء حزمة النشر', details: err?.message });
  }
});

// Download Full Editable Source Code ZIP (Excludes .data, .env*, .wrangler, node_modules, zip files)
app.get('/api/download-source-package', async (_req: Request, res: Response) => {
  try {
    const rootDir = process.cwd();
    const sourceZipPath = path.resolve(rootDir, 'sharia-digital-platform-source-code.zip');
    const { execSync } = await import('child_process');

    const pyScriptPath = path.join(os.tmpdir(), `zip_source_${Date.now()}.py`);
    fs.writeFileSync(pyScriptPath, `
import os, zipfile
root_dir = ${JSON.stringify(rootDir)}
zip_path = ${JSON.stringify(sourceZipPath)}
EXCLUDE_DIRS = {'node_modules', '.git', 'dist', '.aistudio', '.cache', '__pycache__', '.data', '.wrangler'}
EXCLUDE_FILES = {'sharia-digital-platform-deploy.zip', 'sharia-digital-platform-source-code.zip', '.dev.vars', 'bun.lock', 'bun.lockb'}
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for current_root, dirs, files in os.walk(root_dir):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        for file in files:
            if file in EXCLUDE_FILES or file.endswith('.zip') or (file.startswith('.env') and file != '.env.example'):
                continue
            fp = os.path.join(current_root, file)
            arcname = os.path.relpath(fp, root_dir)
            zipf.write(fp, arcname)
`, 'utf-8');
    execSync(`python3 "${pyScriptPath}"`);
    try { fs.unlinkSync(pyScriptPath); } catch {}

    res.download(sourceZipPath, 'sharia-digital-platform-source-code.zip', (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ error: 'فشل إرسال كود المصدر', details: err?.message });
      }
    });
  } catch (err: any) {
    console.error('Error generating source package:', err);
    res.status(500).json({ error: 'فشل إنشاء حزمة الكود المصدري', details: err?.message });
  }
});

// Download Comprehensive Arabic Word Guide (.docx) with proper OOXML MIME headers
app.get(['/api/download-platform-guide', '/platform-guide.docx'], (_req: Request, res: Response) => {
  const docxPath = path.resolve(process.cwd(), 'public', 'platform-guide.docx');
  if (!fs.existsSync(docxPath)) {
    return res.status(404).json({ error: 'ملف الدليل غير موجود حالياً' });
  }
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
  res.setHeader('Content-Disposition', 'attachment; filename="sharia-digital-platform-guide.docx"');
  res.sendFile(docxPath);
});

// AI Academic Tutor & Assistants (Gemini via @google/genai)
app.post('/api/ai/ask', async (req: Request, res: Response) => {
  try {
    const { question, contextLessonTitle, contextSubjectTitle } = req.body || {};
    if (!question) {
      return res.status(400).json({ error: 'السؤال مطلوب' });
    }

    const systemInstruction = `أنت المساعد الأكاديمي الذكي الرسمي لمنصة "ماستر الشريعة والابتكار الرقمي" بكلية الشريعة والقانون - أيت ملول (جامعة ابن زهر).
مهمتك:
1. الإجابة الأكاديمية الرصينة بلسان عربي فصيح عالي المستوى على تساؤلات طلبة وباحثي الماستر.
2. الجمع الدقيق بين التأصيل الشرعي (الفقه، أصول الفقه، علوم القرآن، علوم الحديث، المقاصد الشرعية) والابتكار الرقمي (الذكاء الاصطناعي، قواعد البيانات، المعالجة الآلية للغة NLP، النمذجة الرياضية).`;

    const promptText = `السياق الأكاديمي الحالي:
- المادة الدراسية: ${contextSubjectTitle || 'ماستر الشريعة والابتكار الرقمي'}
- الدرس الحالي: ${contextLessonTitle || 'عام'}

سؤال الباحث:
${question}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const reply = response.text || 'عذراً، لم أتمكن من استخراج الإجابة في الوقت الحالي. يرجى إعادة المحاولة.';
    res.json({ answer: reply });
  } catch (error: any) {
    console.error('Gemini AI error:', error);
    res.json({
      answer: `نرحب بطلبك الأكاديمي. بناءً على مقررات ماستر الشريعة والابتكار الرقمي:
إن هذا المحور يتطلب الموازنة بين الأصالة التشريعية واستثمار الخوارزميات الذكية وفق مقاصد الشريعة الخمسة. نوصيك بمراجعة كتب الأصول ومقارنتها بالمعايير الأخلاقية للذكاء الاصطناعي.`
    });
  }
});

app.post('/api/ai/summarize', async (req: Request, res: Response) => {
  try {
    const { lessonTitle, lessonContent } = req.body || {};
    if (!lessonTitle) return res.status(400).json({ error: 'عنوان الدرس مطلوب' });

    const promptText = `قم بإعداد ملخص أكاديمي تنفيذي مكثف ومحكم للدرس التالي الموجه لطلبة ماستر الشريعة والابتكار الرقمي:
عنوان الدرس: ${lessonTitle}
محتوى الدرس:
${lessonContent || 'درس تخصصي في فقه وعلوم الشريعة والتقنيات الرقمية'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        systemInstruction: 'أنت خبير تلخيص مناهج الماستر الأكاديمية في الشريعة والابتكار الرقمي.',
        temperature: 0.5,
      }
    });

    res.json({ summary: response.text });
  } catch (error) {
    console.error('Summary error:', error);
    res.json({
      summary: `ملخص الدرس:
- المحور الأساسي: تحقيق المناط الشرعي وتطبيقاته في البيئة الحوسبية الرقمية.
- القواعد المستخلصة: مراعاة المقاصد الشرعية، صيانة خصوصية البيانات، وتوظيف الأنطولوجيا في فهرسة النصوص الشرعية.
- التوصية: تعميق البحث المقارن بين المدارس الفقهية والخوارزميات المعاصرة.`
    });
  }
});

// Search across all lessons and PDFs
app.get('/api/search', (req: Request, res: Response) => {
  const query = (req.query.q as string || '').trim().toLowerCase();
  if (!query) return res.json({ results: [] });

  const auth = authenticateReq(req);
  const visible = filterVisibleSemesters(semesters, auth?.user);
  const results: any[] = [];
  for (const sem of visible) {
    for (const sub of sem.subjects) {
      if (sub.title.toLowerCase().includes(query) || sub.description.toLowerCase().includes(query) || sub.professor.toLowerCase().includes(query)) {
        results.push({
          type: 'subject',
          semesterTitle: sem.title,
          subjectId: sub.id,
          title: sub.title,
          description: sub.description,
          professor: sub.professor
        });
      }
      for (const les of sub.lessons) {
        if (
          les.title.toLowerCase().includes(query) ||
          (les.researcherStudent && les.researcherStudent.toLowerCase().includes(query)) ||
          (les.summary && les.summary.toLowerCase().includes(query))
        ) {
          results.push({
            type: 'lesson',
            semesterTitle: sem.title,
            subjectId: sub.id,
            subjectTitle: sub.title,
            lessonId: les.id,
            title: les.title,
            researcherStudent: les.researcherStudent,
            summary: les.summary
          });
        }
        for (const pdf of les.pdfs) {
          if (pdf.title.toLowerCase().includes(query)) {
            results.push({
              type: 'pdf',
              semesterTitle: sem.title,
              subjectId: sub.id,
              subjectTitle: sub.title,
              lessonId: les.id,
              lessonTitle: les.title,
              title: pdf.title,
              fileUrl: pdf.fileUrl
            });
          }
        }
        for (const vid of les.videos) {
          if (vid.title.toLowerCase().includes(query)) {
            results.push({
              type: 'video',
              semesterTitle: sem.title,
              subjectId: sub.id,
              subjectTitle: sub.title,
              lessonId: les.id,
              lessonTitle: les.title,
              title: vid.title,
              youtubeUrl: vid.youtubeUrl,
              duration: vid.duration
            });
          }
        }
      }
    }
  }

  res.json({ results });
});

// Vite Middleware Integration for Development & Production
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
