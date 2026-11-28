import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, UserRole, StudentProgress } from '../types';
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
  canEditCurriculum: boolean;
  canManageUsers: boolean;
  isProjectEnvironment: boolean;
  progress: StudentProgress | null;
  login: (email: string, password?: string) => Promise<AuthActionResult>;
  bootstrapAdmin: (email: string, password: string, confirmPassword: string) => Promise<AuthActionResult>;
  checkAdminNeedsSetup: (email: string) => Promise<boolean>;
  register: (data: { firstName: string; lastName: string; gender: 'ذكر' | 'أنثى'; email: string; password?: string }) => Promise<AuthActionResult>;
  logout: () => void;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  toggleLessonCompleted: (lessonId: string, subjectId?: string) => Promise<void>;
  submitQuizScore: (lessonId: string, score: number) => Promise<void>;
  switchUserRoleDemo: (role: UserRole) => void;
  refreshProgress: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const isSupervisorEmail = (email?: string): boolean => {
  return isRootSupervisorEmail(email);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isProjectEnvironment =
    typeof window !== 'undefined' && (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.includes('webcontainer') ||
      window.location.hostname.includes('ais-dev-') ||
      window.location.hostname.includes('ais-pre-') ||
      window.location.hostname.includes('run.app') ||
      window.location.hostname.includes('googleusercontent.com') ||
      (!window.location.hostname.includes('pages.dev') &&
       !window.location.hostname.includes('netlify.app') &&
       !window.location.hostname.includes('vercel.app'))
    );

  // Security: Keep authenticated user & Bearer token strictly in memory (never in localStorage)
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);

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

  const canEditCurriculum = Boolean(user && (isAdmin || isAssistant));
  const canManageUsers = Boolean(user && isAdmin);

  const fetchProgress = useCallback(async (userId: string, token: string | null) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/progress/${encodeURIComponent(userId)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProgress(data.progress);
      }
    } catch {
      setProgress(prev => prev || {
        userId,
        completedLessonIds: [],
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
      setProgress(null);
    }
  }, [user, authToken, fetchProgress]);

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
    setProgress(null);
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
    if (!user) return;
    try {
      const res = await fetch('/api/progress/toggle-lesson', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ lessonId, subjectId })
      });
      if (res.ok) {
        const data = await res.json();
        setProgress(data.progress);
        return;
      }
    } catch {}

    setProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const exists = current.completedLessonIds.includes(lessonId);
      const updatedList = exists
        ? current.completedLessonIds.filter(id => id !== lessonId)
        : [...current.completedLessonIds, lessonId];
      return {
        ...current,
        completedLessonIds: updatedList,
        lastLessonId: lessonId,
        lastSubjectId: subjectId || current.lastSubjectId,
        updatedAt: new Date().toISOString()
      };
    });
  };

  const submitQuizScore = async (lessonId: string, score: number) => {
    if (!user) return;
    try {
      const res = await fetch('/api/progress/quiz-result', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ lessonId, score })
      });
      if (res.ok) {
        const data = await res.json();
        setProgress(data.progress);
        return;
      }
    } catch {}

    setProgress(prev => {
      const current = prev || {
        userId: user.id,
        completedLessonIds: [],
        quizScores: {},
        downloadedPdfs: [],
        updatedAt: new Date().toISOString()
      };
      const newScores = { ...current.quizScores, [lessonId]: score };
      const completed = score >= 60 && !current.completedLessonIds.includes(lessonId)
        ? [...current.completedLessonIds, lessonId]
        : current.completedLessonIds;
      return {
        ...current,
        quizScores: newScores,
        completedLessonIds: completed,
        updatedAt: new Date().toISOString()
      };
    });
  };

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
        canEditCurriculum,
        canManageUsers,
        isProjectEnvironment,
        progress,
        login,
        bootstrapAdmin,
        checkAdminNeedsSetup,
        register,
        logout,
        resetPassword,
        toggleLessonCompleted,
        submitQuizScore,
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
