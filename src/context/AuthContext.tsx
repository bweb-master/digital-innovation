import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, UserRole, StudentProgress, GuestProfile } from '../types';
import { isRootSupervisorEmail } from '../utils/passwordCrypto';

export interface AuthActionResult {
  success: boolean;
  message: string;
  needsAdminSetup?: boolean;
}

interface AuthContextType {
  user: User | null;
  authToken: string | null;
  getAuthHeaders: () => Record<string, string>;
  isAdmin: boolean;
  isAssistant: boolean;
  isStudent: boolean;
  isAuthorizedRoot: boolean;
  hasPermission: (permId: string) => boolean;
  hasAnyAdminPermission: boolean;
  canEditCurriculum: boolean;
  canAddSubjectOrActivity: boolean;
  canManageMedia: boolean;
  canManagePdfs: boolean;
  canManageQuizzes: boolean;
  canManageResearchers: boolean;
  canViewAnalytics: boolean;
  canManagePlatformSettings: boolean;
  requiresSupervisorApproval: boolean;
  canManageUsers: boolean;
  isProjectEnvironment: boolean;
  progress: StudentProgress | null;
  guestProfile: GuestProfile;
  updateGuestProfile: (data: Partial<GuestProfile>) => void;
  clearGuestProgress: () => void;
  login: (email: string, password?: string) => Promise<AuthActionResult>;
  bootstrapAdmin: (email: string, password: string, confirmPassword: string) => Promise<AuthActionResult>;
  checkAdminNeedsSetup: (email: string) => Promise<boolean>;
  register: (data: { firstName: string; lastName: string; gender: 'ذكر' | 'أنثى'; email: string; password?: string }) => Promise<AuthActionResult>;
  logout: () => void;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  toggleLessonCompleted: (lessonId: string, subjectId?: string) => Promise<void>;
  submitQuizScore: (lessonId: string, score: number) => Promise<void>;
  recordLessonVisited: (lessonId: string, subjectId?: string) => Promise<void>;
  recordPdfOpened: (pdfId: string) => Promise<void>;
  toggleBookmarkLesson: (lessonId: string) => Promise<void>;
  toggleBookmarkPdf: (pdfId: string) => Promise<void>;
  saveLessonNote: (lessonId: string, text: string) => Promise<void>;
  saveMediaPosition: (type: 'audio' | 'video', mediaId: string, seconds: number) => void;
  savePdfPosition: (pdfId: string, pos: { pageNote?: string; zoom?: number }) => void;
  switchUserRoleDemo: (role: UserRole) => void;
  refreshProgress: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GUEST_PROGRESS_STORAGE_KEY = 'sdi_guest_progress_v1';
const GUEST_PROFILE_STORAGE_KEY = 'sdi_guest_profile_v1';

const createDefaultGuestProgress = (): StudentProgress => ({
  userId: 'guest-local',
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
});

const createDefaultGuestProfile = (): GuestProfile => ({
  firstName: 'زائر',
  lastName: 'باحث',
  gender: 'ذكر',
  trackNote: 'دراسة ذاتية حرة — محفوظة محلياً على جهازك',
  updatedAt: new Date().toISOString()
});

function loadGuestProgress(): StudentProgress {
  if (typeof window === 'undefined') return createDefaultGuestProgress();
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultGuestProgress();
    const parsed = JSON.parse(raw);
    const completed = Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [];
    const visited = Array.isArray(parsed.visitedLessonIds) ? parsed.visitedLessonIds : [...completed];
    const quizScores = parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {};
    const bestQuizScores = parsed.bestQuizScores && typeof parsed.bestQuizScores === 'object' ? parsed.bestQuizScores : { ...quizScores };
    return {
      userId: 'guest-local',
      completedLessonIds: completed,
      visitedLessonIds: visited,
      lastLessonId: typeof parsed.lastLessonId === 'string' ? parsed.lastLessonId : undefined,
      lastSubjectId: typeof parsed.lastSubjectId === 'string' ? parsed.lastSubjectId : undefined,
      quizScores,
      bestQuizScores,
      bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds) ? parsed.bookmarkedLessonIds : [],
      bookmarkedPdfIds: Array.isArray(parsed.bookmarkedPdfIds) ? parsed.bookmarkedPdfIds : [],
      lessonNotes: parsed.lessonNotes && typeof parsed.lessonNotes === 'object' ? parsed.lessonNotes : {},
      audioPositions: parsed.audioPositions && typeof parsed.audioPositions === 'object' ? parsed.audioPositions : {},
      videoPositions: parsed.videoPositions && typeof parsed.videoPositions === 'object' ? parsed.videoPositions : {},
      pdfPositions: parsed.pdfPositions && typeof parsed.pdfPositions === 'object' ? parsed.pdfPositions : {},
      downloadedPdfs: Array.isArray(parsed.downloadedPdfs) ? parsed.downloadedPdfs : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
    };
  } catch {
    return createDefaultGuestProgress();
  }
}

function saveGuestProgress(prog: StudentProgress) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GUEST_PROGRESS_STORAGE_KEY, JSON.stringify(prog));
  } catch {}
}

function loadGuestProfile(): GuestProfile {
  if (typeof window === 'undefined') return createDefaultGuestProfile();
  try {
    const raw = localStorage.getItem(GUEST_PROFILE_STORAGE_KEY);
    if (!raw) return createDefaultGuestProfile();
    const parsed = JSON.parse(raw);
    return {
      firstName: typeof parsed.firstName === 'string' && parsed.firstName.trim() ? parsed.firstName : 'زائر',
      lastName: typeof parsed.lastName === 'string' ? parsed.lastName : 'باحث',
      gender: parsed.gender === 'أنثى' ? 'أنثى' : 'ذكر',
      trackNote: typeof parsed.trackNote === 'string' ? parsed.trackNote : 'دراسة ذاتية حرة — محفوظة محلياً على جهازك',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
    };
  } catch {
    return createDefaultGuestProfile();
  }
}

export const isSupervisorEmail = (email?: string): boolean => {
  return isRootSupervisorEmail(email);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Strictly true only inside local dev / AI Studio preview frames (never in deployed/uploaded builds)
  const isProjectEnvironment =
    typeof window !== 'undefined' && (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.includes('webcontainer') ||
      window.location.hostname.includes('ais-dev-') ||
      window.location.hostname.includes('ais-pre-') ||
      window.location.hostname.includes('scf.usercontent.goog') ||
      window.location.hostname.includes('aistudio') ||
      window.location.hostname.includes('run.app')
    );

  // Security: Keep authenticated user & Bearer token strictly in memory (never in localStorage)
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [userProgress, setUserProgress] = useState<StudentProgress | null>(null);
  const [guestProgress, setGuestProgress] = useState<StudentProgress>(() => loadGuestProgress());
  const [guestProfile, setGuestProfile] = useState<GuestProfile>(() => loadGuestProfile());

  const userRef = useRef<User | null>(user);
  userRef.current = user;
  const lastTrackedVisitRef = useRef<{ key: string; ts: number }>({ key: '', ts: 0 });

  const getAuthHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  }, [authToken]);

  // Clear legacy unauthenticated localStorage key if present
  useEffect(() => {
    try {
      localStorage.removeItem('sdi_current_user');
    } catch {}
  }, []);

  const isAdmin = Boolean(user && (user.role === 'مشرف' || isSupervisorEmail(user.email)));
  const isAssistant = Boolean(user && user.role === 'مساعد');
  const isStudent = Boolean(user && (user.role === 'طالب' || user.role === 'عادي'));
  const isAuthorizedRoot = Boolean(
    user?.email && (
      user.email.toLowerCase().trim() === 'bwebtice@gmail.com' ||
      user.email.toLowerCase().trim() === 'classevirtuelle6@gmail.com'
    )
  );

  // Strict RBAC permission evaluation: unauthenticated users always get false,
  // supervisors get full access, and assistants get ONLY the exact permissions granted by supervisor
  const hasPermission = useCallback((permId: string): boolean => {
    if (!user) return false;
    if (isAdmin) return true;
    if (!isAssistant) return false;
    const roles = Array.isArray(user.assignedRoles) ? user.assignedRoles : [];
    return roles.includes(permId);
  }, [user, isAdmin, isAssistant]);

  const hasAnyAdminPermission = Boolean(
    user && (isAdmin || (isAssistant && Array.isArray(user.assignedRoles) && user.assignedRoles.length > 0))
  );

  const canEditCurriculum = hasPermission('edit_curriculum');
  const canAddSubjectOrActivity = hasPermission('add_subject_or_activity') || hasPermission('edit_curriculum');
  const canManageMedia = hasPermission('manage_media') || hasPermission('edit_curriculum');
  const canManagePdfs = hasPermission('manage_pdfs') || hasPermission('edit_curriculum');
  const canManageQuizzes = hasPermission('manage_quizzes') || hasPermission('edit_curriculum');
  const canManageResearchers = hasPermission('manage_researchers');
  const canViewAnalytics = hasPermission('view_analytics');
  const canManagePlatformSettings = hasPermission('manage_platform_settings');
  const requiresSupervisorApproval = Boolean(!isAdmin && isAssistant && user?.publishMode === 'requires_approval');
  const canManageUsers = Boolean(user && isAdmin && isAuthorizedRoot);

  const progress = user ? userProgress : guestProgress;

  const fetchProgress = useCallback(async (userId: string, token: string | null) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/progress/${encodeURIComponent(userId)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserProgress(data.progress);
      }
    } catch {
      setUserProgress(prev => prev || {
        userId,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      });
    }
  }, []);

  useEffect(() => {
    if (user && authToken) {
      fetchProgress(user.id, authToken);
    } else {
      setUserProgress(null);
    }
  }, [user, authToken, fetchProgress]);

  const updateGuestProfile = (data: Partial<GuestProfile>) => {
    setGuestProfile(prev => {
      const next: GuestProfile = {
        ...prev,
        ...data,
        updatedAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(GUEST_PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const clearGuestProgress = () => {
    const resetProg = createDefaultGuestProgress();
    setGuestProgress(resetProg);
    saveGuestProgress(resetProg);
  };

  const checkAdminNeedsSetup = async (email: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/auth/admin-status?email=${encodeURIComponent(email.trim().toLowerCase())}`);
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data.needsAdminSetup);
    } catch {
      return false;
    }
  };

  const bootstrapAdmin = async (
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/auth/bootstrap-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirmPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.error || 'تعذر إعداد كلمة مرور المشرف' };
      }
      setUser(data.user);
      setAuthToken(data.token);
      return { success: true, message: data.message || 'تم إعداد كلمة المرور وتفعيل حساب المشرف بنجاح' };
    } catch {
      return { success: false, message: 'تعذر الاتصال بخادم المنصة وقاعدة البيانات' };
    }
  };

  const login = async (email: string, password = ''): Promise<AuthActionResult> => {
    if (!email.trim() || !password) {
      return { success: false, message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          message: data.error || 'فشل تسجيل الدخول',
          needsAdminSetup: Boolean(data.needsAdminSetup)
        };
      }
      setUser(data.user);
      setAuthToken(data.token || null);
      return { success: true, message: data.message || 'تم تسجيل الدخول بنجاح' };
    } catch {
      return {
        success: false,
        message: 'تعذر الاتصال بقاعدة البيانات أو الخادم. تأكد من ربط Cloudflare D1 أو تشغيل الخادم.'
      };
    }
  };

  const register = async (data: {
    firstName: string;
    lastName: string;
    gender: 'ذكر' | 'أنثى';
    email: string;
    password?: string;
  }): Promise<AuthActionResult> => {
    if (!data.password || data.password.length < 6) {
      return { success: false, message: 'كلمة المرور مطلوبة (6 أحرف على الأقل)' };
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          gender: data.gender,
          email: data.email.trim().toLowerCase(),
          password: data.password
        })
      });
      const resData = await res.json();
      if (!res.ok) {
        return { success: false, message: resData.error || 'تعذر إنشاء الحساب' };
      }
      setUser(resData.user);
      setAuthToken(resData.token || null);
      return { success: true, message: resData.message || 'تم إنشاء حسابك وحفظه في قاعدة البيانات بنجاح!' };
    } catch {
      return { success: false, message: 'تعذر الاتصال بالخادم أثناء إنشاء الحساب' };
    }
  };

  const logout = () => {
    if (authToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      }).catch(() => {});
    }
    setUser(null);
    setAuthToken(null);
    setUserProgress(null);
  };

  const resetPassword = async (email: string): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      return {
        success: res.ok,
        message: data.message || data.error || 'تم تسجيل طلب استرجاع كلمة المرور بنجاح'
      };
    } catch {
      return { success: false, message: 'تعذر الاتصال بالخادم' };
    }
  };

  const toggleLessonCompleted = async (lessonId: string, subjectId?: string) => {
    if (!user) {
      setGuestProgress(prev => {
        const exists = prev.completedLessonIds.includes(lessonId);
        const updatedList = exists
          ? prev.completedLessonIds.filter(id => id !== lessonId)
          : [...prev.completedLessonIds, lessonId];
        const curVisited = Array.isArray(prev.visitedLessonIds) ? prev.visitedLessonIds : [];
        const updatedVisited = curVisited.includes(lessonId) ? curVisited : [...curVisited, lessonId];
        const next: StudentProgress = {
          ...prev,
          completedLessonIds: updatedList,
          visitedLessonIds: updatedVisited,
          lastLessonId: lessonId,
          lastSubjectId: subjectId || prev.lastSubjectId,
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    try {
      const res = await fetch('/api/progress/toggle-lesson', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ lessonId, subjectId })
      });
      if (res.ok) {
        const data = await res.json();
        setUserProgress(data.progress);
        return;
      }
    } catch {}

    setUserProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const exists = current.completedLessonIds.includes(lessonId);
      const updatedList = exists
        ? current.completedLessonIds.filter(id => id !== lessonId)
        : [...current.completedLessonIds, lessonId];
      const curVisited = Array.isArray(current.visitedLessonIds) ? current.visitedLessonIds : [];
      const updatedVisited = curVisited.includes(lessonId) ? curVisited : [...curVisited, lessonId];
      return {
        ...current,
        completedLessonIds: updatedList,
        visitedLessonIds: updatedVisited,
        lastLessonId: lessonId,
        lastSubjectId: subjectId || current.lastSubjectId,
        updatedAt: new Date().toISOString()
      };
    });
  };

  const submitQuizScore = async (lessonId: string, score: number) => {
    if (!user) {
      setGuestProgress(prev => {
        const newScores = { ...prev.quizScores, [lessonId]: score };
        const prevBest = prev.bestQuizScores?.[lessonId] ?? prev.quizScores?.[lessonId] ?? 0;
        const newBestScores = { ...(prev.bestQuizScores || {}), [lessonId]: Math.max(prevBest, score) };
        const completed = score >= 60 && !prev.completedLessonIds.includes(lessonId)
          ? [...prev.completedLessonIds, lessonId]
          : prev.completedLessonIds;
        const curVisited = Array.isArray(prev.visitedLessonIds) ? prev.visitedLessonIds : [];
        const updatedVisited = curVisited.includes(lessonId) ? curVisited : [...curVisited, lessonId];
        const next: StudentProgress = {
          ...prev,
          quizScores: newScores,
          bestQuizScores: newBestScores,
          completedLessonIds: completed,
          visitedLessonIds: updatedVisited,
          lastLessonId: lessonId,
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    try {
      const res = await fetch('/api/progress/quiz-result', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ lessonId, score })
      });
      if (res.ok) {
        const data = await res.json();
        setUserProgress(data.progress);
        return;
      }
    } catch {}

    setUserProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        bestQuizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const newScores = { ...current.quizScores, [lessonId]: score };
      const prevBest = current.bestQuizScores?.[lessonId] ?? current.quizScores?.[lessonId] ?? 0;
      const newBestScores = { ...(current.bestQuizScores || {}), [lessonId]: Math.max(prevBest, score) };
      const completed = score >= 60 && !current.completedLessonIds.includes(lessonId)
        ? [...current.completedLessonIds, lessonId]
        : current.completedLessonIds;
      const curVisited = Array.isArray(current.visitedLessonIds) ? current.visitedLessonIds : [];
      const updatedVisited = curVisited.includes(lessonId) ? curVisited : [...curVisited, lessonId];
      return {
        ...current,
        quizScores: newScores,
        bestQuizScores: newBestScores,
        completedLessonIds: completed,
        visitedLessonIds: updatedVisited,
        updatedAt: new Date().toISOString()
      };
    });
  };

  const recordLessonVisited = useCallback(async (lessonId: string, subjectId?: string) => {
    if (!lessonId) return;
    const activeUser = userRef.current;
    const visitKey = `${activeUser?.id || 'guest'}:${lessonId}:${subjectId || ''}`;
    const nowMs = Date.now();
    if (lastTrackedVisitRef.current.key === visitKey && nowMs - lastTrackedVisitRef.current.ts < 5000) {
      return;
    }
    lastTrackedVisitRef.current = { key: visitKey, ts: nowMs };

    if (!activeUser) {
      setGuestProgress(prev => {
        const curVisited = Array.isArray(prev.visitedLessonIds) ? prev.visitedLessonIds : [];
        const alreadyVisited = curVisited.includes(lessonId);
        if (alreadyVisited && prev.lastLessonId === lessonId && (!subjectId || prev.lastSubjectId === subjectId)) {
          return prev;
        }
        const next: StudentProgress = {
          ...prev,
          visitedLessonIds: alreadyVisited ? curVisited : [...curVisited, lessonId],
          lastLessonId: lessonId,
          lastSubjectId: subjectId || prev.lastSubjectId,
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      if (prev) {
        const curVisited = Array.isArray(prev.visitedLessonIds) ? prev.visitedLessonIds : [];
        const alreadyVisited = curVisited.includes(lessonId);
        if (alreadyVisited && prev.lastLessonId === lessonId && (!subjectId || prev.lastSubjectId === subjectId)) {
          return prev;
        }
        return {
          ...prev,
          visitedLessonIds: alreadyVisited ? curVisited : [...curVisited, lessonId],
          lastLessonId: lessonId,
          lastSubjectId: subjectId || prev.lastSubjectId,
          updatedAt: new Date().toISOString()
        };
      }
      return {
        userId: activeUser.id,
        completedLessonIds: [],
        visitedLessonIds: [lessonId],
        quizScores: {},
        downloadedPdfs: [],
        lastLessonId: lessonId,
        lastSubjectId: subjectId,
        updatedAt: new Date().toISOString()
      };
    });

    try {
      const res = await fetch('/api/progress/track', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ lessonId, subjectId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.progress) setUserProgress(data.progress);
      }
    } catch {}
  }, [getAuthHeaders]);

  const recordPdfOpened = useCallback(async (pdfId: string) => {
    if (!pdfId) return;
    const activeUser = userRef.current;
    if (!activeUser) {
      setGuestProgress(prev => {
        if (prev.downloadedPdfs.includes(pdfId)) return prev;
        const next: StudentProgress = {
          ...prev,
          downloadedPdfs: [...prev.downloadedPdfs, pdfId],
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: activeUser.id,
        completedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      if (current.downloadedPdfs.includes(pdfId)) return current;
      return {
        ...current,
        downloadedPdfs: [...current.downloadedPdfs, pdfId],
        updatedAt: new Date().toISOString()
      };
    });

    try {
      const res = await fetch('/api/progress/track', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ pdfId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.progress) setUserProgress(data.progress);
      }
    } catch {}
  }, [getAuthHeaders]);

  const toggleBookmarkLesson = useCallback(async (lessonId: string) => {
    if (!lessonId) return;
    const activeUser = userRef.current;
    if (!activeUser) {
      setGuestProgress(prev => {
        const list = Array.isArray(prev.bookmarkedLessonIds) ? prev.bookmarkedLessonIds : [];
        const exists = list.includes(lessonId);
        const next: StudentProgress = {
          ...prev,
          bookmarkedLessonIds: exists ? list.filter(id => id !== lessonId) : [lessonId, ...list],
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: activeUser.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const list = Array.isArray(current.bookmarkedLessonIds) ? current.bookmarkedLessonIds : [];
      const exists = list.includes(lessonId);
      return {
        ...current,
        bookmarkedLessonIds: exists ? list.filter(id => id !== lessonId) : [lessonId, ...list],
        updatedAt: new Date().toISOString()
      };
    });

    try {
      const res = await fetch('/api/progress/track', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ bookmarkLessonId: lessonId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.progress) setUserProgress(data.progress);
      }
    } catch {}
  }, [getAuthHeaders]);

  const toggleBookmarkPdf = useCallback(async (pdfId: string) => {
    if (!pdfId) return;
    const activeUser = userRef.current;
    if (!activeUser) {
      setGuestProgress(prev => {
        const list = Array.isArray(prev.bookmarkedPdfIds) ? prev.bookmarkedPdfIds : [];
        const exists = list.includes(pdfId);
        const next: StudentProgress = {
          ...prev,
          bookmarkedPdfIds: exists ? list.filter(id => id !== pdfId) : [pdfId, ...list],
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: activeUser.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const list = Array.isArray(current.bookmarkedPdfIds) ? current.bookmarkedPdfIds : [];
      const exists = list.includes(pdfId);
      return {
        ...current,
        bookmarkedPdfIds: exists ? list.filter(id => id !== pdfId) : [pdfId, ...list],
        updatedAt: new Date().toISOString()
      };
    });

    try {
      const res = await fetch('/api/progress/track', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ bookmarkPdfId: pdfId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.progress) setUserProgress(data.progress);
      }
    } catch {}
  }, [getAuthHeaders]);

  const saveLessonNote = useCallback(async (lessonId: string, text: string) => {
    if (!lessonId) return;
    const activeUser = userRef.current;
    const now = new Date().toISOString();
    const cleaned = text.trim();
    if (!activeUser) {
      setGuestProgress(prev => {
        const notes = { ...(prev.lessonNotes || {}) };
        if (cleaned) {
          notes[lessonId] = { text: cleaned, updatedAt: now };
        } else {
          delete notes[lessonId];
        }
        const next: StudentProgress = {
          ...prev,
          lessonNotes: notes,
          updatedAt: now
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: activeUser.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: now
      };
      const notes = { ...(current.lessonNotes || {}) };
      if (cleaned) {
        notes[lessonId] = { text: cleaned, updatedAt: now };
      } else {
        delete notes[lessonId];
      }
      return { ...current, lessonNotes: notes, updatedAt: now };
    });

    try {
      const res = await fetch('/api/progress/track', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ noteLessonId: lessonId, noteText: cleaned })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.progress) setUserProgress(data.progress);
      }
    } catch {}
  }, [getAuthHeaders]);

  const saveMediaPosition = useCallback((type: 'audio' | 'video', mediaId: string, seconds: number) => {
    if (!mediaId || !Number.isFinite(seconds) || seconds < 0) return;
    const cleanSeconds = Math.floor(seconds);
    if (!user) {
      setGuestProgress(prev => {
        const field = type === 'audio' ? 'audioPositions' : 'videoPositions';
        const next: StudentProgress = {
          ...prev,
          [field]: { ...(prev[field] || {}), [mediaId]: cleanSeconds },
          updatedAt: new Date().toISOString()
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const field = type === 'audio' ? 'audioPositions' : 'videoPositions';
      return {
        ...current,
        [field]: { ...(current[field] || {}), [mediaId]: cleanSeconds },
        updatedAt: new Date().toISOString()
      };
    });

    fetch('/api/progress/track', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(
        type === 'audio'
          ? { audioPosition: { id: mediaId, seconds: cleanSeconds } }
          : { videoPosition: { id: mediaId, seconds: cleanSeconds } }
      )
    }).catch(() => {});
  }, [user, getAuthHeaders]);

  const savePdfPosition = useCallback((pdfId: string, pos: { pageNote?: string; zoom?: number }) => {
    if (!pdfId) return;
    const now = new Date().toISOString();
    if (!user) {
      setGuestProgress(prev => {
        const prevEntry = prev.pdfPositions?.[pdfId] || { updatedAt: now };
        const next: StudentProgress = {
          ...prev,
          pdfPositions: {
            ...(prev.pdfPositions || {}),
            [pdfId]: {
              ...prevEntry,
              ...(pos.pageNote !== undefined ? { pageNote: pos.pageNote } : {}),
              ...(pos.zoom !== undefined ? { zoom: pos.zoom } : {}),
              updatedAt: now
            }
          },
          updatedAt: now
        };
        saveGuestProgress(next);
        return next;
      });
      return;
    }

    setUserProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        visitedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: now
      };
      const prevEntry = current.pdfPositions?.[pdfId] || { updatedAt: now };
      return {
        ...current,
        pdfPositions: {
          ...(current.pdfPositions || {}),
          [pdfId]: {
            ...prevEntry,
            ...(pos.pageNote !== undefined ? { pageNote: pos.pageNote } : {}),
            ...(pos.zoom !== undefined ? { zoom: pos.zoom } : {}),
            updatedAt: now
          }
        },
        updatedAt: now
      };
    });

    fetch('/api/progress/track', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        pdfPosition: {
          id: pdfId,
          pageNote: pos.pageNote,
          zoom: pos.zoom
        }
      })
    }).catch(() => {});
  }, [user, getAuthHeaders]);

  const switchUserRoleDemo = (_role: UserRole) => {
    // Disabled for production security: roles come strictly from server-verified accounts
  };

  const refreshProgress = async () => {
    if (user && authToken) await fetchProgress(user.id, authToken);
  };

  const updateUserProfile = async (data: Partial<User>): Promise<AuthActionResult> => {
    if (!user) return { success: false, message: 'لا يوجد حساب مستخدم مسجل حالياً' };
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const resData = await res.json();
        if (resData.user) {
          setUser(resData.user);
        } else {
          setUser({ ...user, ...data, id: user.id });
        }
        return { success: true, message: 'تم تحديث معلوماتك الشخصية وحفظها في قاعدة البيانات بنجاح' };
      }
      const errData = await res.json().catch(() => ({}));
      return { success: false, message: errData.error || 'تعذر حفظ البيانات' };
    } catch {
      return { success: false, message: 'حدث خطأ أثناء الاتصال بالخادم' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authToken,
        getAuthHeaders,
        isAdmin,
        isAssistant,
        isStudent,
        isAuthorizedRoot,
        hasPermission,
        hasAnyAdminPermission,
        canEditCurriculum,
        canAddSubjectOrActivity,
        canManageMedia,
        canManagePdfs,
        canManageQuizzes,
        canManageResearchers,
        canViewAnalytics,
        canManagePlatformSettings,
        requiresSupervisorApproval,
        canManageUsers,
        isProjectEnvironment,
        progress,
        guestProfile,
        updateGuestProfile,
        clearGuestProgress,
        login,
        bootstrapAdmin,
        checkAdminNeedsSetup,
        register,
        logout,
        resetPassword,
        toggleLessonCompleted,
        submitQuizScore,
        recordLessonVisited,
        recordPdfOpened,
        toggleBookmarkLesson,
        toggleBookmarkPdf,
        saveLessonNote,
        saveMediaPosition,
        savePdfPosition,
        switchUserRoleDemo,
        refreshProgress,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
