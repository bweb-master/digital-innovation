import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initialSemesters, initialPlatformInfo } from './data/initialData';
import { Semester, Subject, Lesson, PDFDocument, VideoItem, PlatformInfo, PlatformUiSettings } from './types';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlatformSettingsProvider, usePlatformSettings } from './context/PlatformSettingsContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SemesterSection } from './components/SemesterSection';
import { SubjectPage } from './components/SubjectPage';
import { LessonPage } from './components/LessonPage';
import { AboutPage } from './components/AboutPage';
import { PDFViewerModal } from './components/PDFViewerModal';
import { VideoModal } from './components/VideoModal';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { SearchModal } from './components/SearchModal';
import { DigitalLibrary } from './components/DigitalLibrary';
import { Footer } from './components/Footer';
import { DeploymentModal } from './components/DeploymentModal';
import { resolveVideoEmbedUrl } from './utils/mediaUrl';
import { IslamicTechThumbnail } from './components/IslamicTechThumbnail';
import { MobileSinglePageView } from './components/MobileSinglePageView';
import { HeroImageModal } from './components/HeroImageModal';
import { UserSettingsModal } from './components/UserSettingsModal';
import { PageBackgroundLayer } from './utils/backgrounds';
import {
  getCleanSemesterPath,
  getLessonSharePath,
  sanitizeCustomSlug,
  safeDecodeUri,
  safeDecodeUriComponent,
  hasValidResearcherName
} from './utils/shareLink';
import { 
  Sparkles, 
  FileText, 
  Video, 
  ArrowLeft, 
  ArrowRight, 
  UserCheck, 
  Building2, 
  Users, 
  CheckCircle2
} from 'lucide-react';

const NavigationSoundObserver: React.FC<{
  currentView: string;
  selectedSemesterId: string;
  selectedSubjectId?: string;
  selectedLessonId?: string;
}> = ({ currentView, selectedSemesterId, selectedSubjectId, selectedLessonId }) => {
  const { playNavigationSound } = usePlatformSettings();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    playNavigationSound();
  }, [currentView, selectedSemesterId, selectedSubjectId, selectedLessonId, playNavigationSound]);

  return null;
};

const MainApp: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const {
    user,
    authToken,
    isAdmin,
    canManagePlatformSettings,
    hasAnyAdminPermission,
    recordLessonVisited,
    recordPdfOpened,
    getAuthHeaders
  } = useAuth();

  // Platform Curriculum State - Synced to Cloudflare D1 / Backend with resilient local backup
  const [semesters, setSemesters] = useState<Semester[]>(() => {
    try {
      const saved = localStorage.getItem('sdi_semesters_backup');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 4) {
          return parsed;
        } else if (Array.isArray(parsed) && parsed.length > 0) {
          // Auto-heal: If backup contains only a subset (e.g. 1 semester), merge so other semesters are never lost!
          return initialSemesters.map(initSem => {
            const found = parsed.find((p: any) => p && p.id === initSem.id);
            return found || initSem;
          });
        }
      }
    } catch {}
    return initialSemesters;
  });

  // Platform About & Supervisor State - Synced to Cloudflare D1 / Backend with resilient local backup
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>(() => {
    try {
      const saved = localStorage.getItem('sdi_platform_info_backup');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return initialPlatformInfo;
  });

  // Current In-Page Navigation View
  // Values: 'home' | 'about' | 'semesters' | 'subject' | 'lesson' | 'library' | 'student-dashboard' | 'admin-dashboard'
  const [currentView, setCurrentView] = useState<string>('home');

  // Currently active subject and lesson for large in-page display
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonContextSubject, setLessonContextSubject] = useState<Subject | null>(null);
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>('sem-1');

  // Auxiliary Viewers (PDF & YouTube modal players)
  const [selectedPdf, setSelectedPdf] = useState<PDFDocument | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  // Global Dialogs
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isDeploymentOpen, setIsDeploymentOpen] = useState(false);
  const [isHeroImageOpen, setIsHeroImageOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<'curriculum' | 'about_info' | 'platform_settings' | 'users' | 'analytics'>('curriculum');
  const [isSavingGlobalDefaults, setIsSavingGlobalDefaults] = useState(false);

  // Global Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Refs to avoid stale closures during sequential updates and initial async fetches
  const semestersRef = useRef<Semester[]>(semesters);
  semestersRef.current = semesters;
  const hasLocalCurriculumMutationRef = useRef(false);
  const initialRouteResolvedRef = useRef(false);
  const currentViewRef = useRef(currentView);
  currentViewRef.current = currentView;

  // Fetch live semesters & platform info from backend / Cloudflare D1 with static JSON fallback
  useEffect(() => {
    let cancelled = false;
    const headers: Record<string, string> = {};
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    const mutationCountAtStart = hasLocalCurriculumMutationRef.current;

    fetch('/api/semesters', { headers })
      .then(res => {
        if (!res.ok) throw new Error('API not reachable');
        return res.json();
      })
      .then(data => {
        if (cancelled) return;
        if (hasLocalCurriculumMutationRef.current && !mutationCountAtStart) return;
        if (data.semesters && data.semesters.length > 0) {
          semestersRef.current = data.semesters;
          if (!hasLocalCurriculumMutationRef.current) {
            initialRouteResolvedRef.current = false;
          }
          setSemesters(data.semesters);
        }
      })
      .catch(() => {
        if (cancelled || hasLocalCurriculumMutationRef.current) return;
        // Fallback for static hosts (Cloudflare Pages, Netlify)
        fetch('/data/curriculum.json')
          .then(res => res.json())
          .then(data => {
            if (!cancelled && !hasLocalCurriculumMutationRef.current && Array.isArray(data) && data.length > 0) {
              semestersRef.current = data;
              setSemesters(data);
            }
          })
          .catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, [authToken]);

  useEffect(() => {
    fetch('/api/platform-info')
      .then(res => {
        if (!res.ok) throw new Error('API not reachable');
        return res.json();
      })
      .then(data => {
        if (data.platformInfo) {
          setPlatformInfo(data.platformInfo);
        }
      })
      .catch(() => {
        fetch('/data/platform-info.json')
          .then(res => res.json())
          .then(data => {
            if (data && typeof data === 'object') {
              setPlatformInfo(data);
            }
          })
          .catch(() => {});
      });
  }, []);

  // Visible semesters: exclude pending items for visitors and non-submitters
  const visibleSemesters = useMemo<Semester[]>(() => {
    if (isAdmin) return semesters;
    const currentEmail = user?.email?.toLowerCase();
    const currentUserId = user?.id;
    const isOwnPending = (item: { approvalStatus?: string; submittedByUserId?: string; submittedByEmail?: string }) => {
      if (item.approvalStatus !== 'pending') return true;
      if (currentUserId && item.submittedByUserId === currentUserId) return true;
      return Boolean(currentEmail && item.submittedByEmail?.toLowerCase() === currentEmail);
    };
    return semesters.map(sem => ({
      ...sem,
      subjects: sem.subjects
        .filter(isOwnPending)
        .map(sub => ({
          ...sub,
          lessons: sub.lessons.filter(isOwnPending)
        }))
    }));
  }, [semesters, isAdmin, user?.id, user?.email]);

  // Live platform statistics derived directly from visible curriculum data
  const stats = useMemo(() => {
    let totalSubjects = 0;
    let totalLessons = 0;
    let totalVideos = 0;
    let totalPdfs = 0;
    visibleSemesters.forEach(sem => {
      totalSubjects += sem.subjects.length;
      sem.subjects.forEach(sub => {
        totalLessons += sub.lessons.length;
        sub.lessons.forEach(les => {
          totalVideos += les.videos?.length || 0;
          totalPdfs += les.pdfs?.length || 0;
        });
      });
    });
    return { totalSubjects, totalLessons, totalVideos, totalPdfs };
  }, [visibleSemesters]);

  const handleOpenPdf = (pdf: PDFDocument) => {
    setSelectedPdf(pdf);
    recordPdfOpened(pdf.id);
  };

  // Update Semesters Handler (for admin / supervisor) - Saves to Cloudflare D1 / Local Server + local backup
  const handleUpdateSemesters = async (newSemesters: Semester[]): Promise<any> => {
    hasLocalCurriculumMutationRef.current = true;
    const latestSemesters = semestersRef.current;
    let fullSemesters = newSemesters;
    if (newSemesters.length < 4) {
      fullSemesters = initialSemesters.map(baseSem => {
        const updatedOne = newSemesters.find(s => s.id === baseSem.id);
        if (updatedOne) return updatedOne;
        const currentOne = latestSemesters.find(s => s.id === baseSem.id);
        return currentOne || baseSem;
      });
    }

    semestersRef.current = fullSemesters;
    setSemesters(fullSemesters);
    try {
      localStorage.setItem('sdi_semesters_backup', JSON.stringify(fullSemesters));
    } catch {}

    try {
      const res = await fetch('/api/semesters', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ data: fullSemesters })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: true,
          cloudSynced: false,
          error: data.error || 'تعذر المزامنة مع قاعدة البيانات',
          message: `تم الحفظ مؤقتاً في المتصفح، لكن تعذر الحفظ في الخادم/D1: ${data.error || 'يرجى تسجيل الدخول بحساب مشرف أو مساعد'}`
        };
      }
      if (Array.isArray(data.semesters) && data.semesters.length > 0) {
        semestersRef.current = data.semesters;
        setSemesters(data.semesters);
        try {
          localStorage.setItem('sdi_semesters_backup', JSON.stringify(data.semesters));
        } catch {}
      }
      return {
        success: true,
        cloudSynced: true,
        message: data.message || 'تم الحفظ في قاعدة البيانات بنجاح (سيظهر لجميع الزوار).'
      };
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      return {
        success: true,
        cloudSynced: false,
        message: `تم الحفظ في متصفحك محلياً فقط (تعذر الوصول إلى خادم قاعدة البيانات)${detail}.`
      };
    }
  };

  // Direct lesson updater ensuring state persistence across views and backend
  const handleUpdateLesson = async (updatedLesson: Lesson, previousLessonId?: string): Promise<any> => {
    const targetId = previousLessonId || updatedLesson.id;
    const stampedLesson: Lesson = {
      ...updatedLesson,
      pdfs: (updatedLesson.pdfs || []).map(p => ({ ...p, lessonId: updatedLesson.id })),
      videos: (updatedLesson.videos || []).map(v => ({ ...v, lessonId: updatedLesson.id })),
      audios: (updatedLesson.audios || []).map(a => ({ ...a, lessonId: updatedLesson.id })),
      updatedAt: new Date().toISOString()
    };

    if (currentViewRef.current === 'lesson') {
      setSelectedLesson(prev => {
        if (!prev) return stampedLesson;
        return prev.id === targetId || prev.id === stampedLesson.id ? stampedLesson : prev;
      });
    }

    const syncSubjectLessons = (prev: Subject | null): Subject | null => {
      if (!prev) return prev;
      const exists = prev.lessons.some(l => l.id === targetId);
      if (!exists && prev.id !== stampedLesson.subjectId) return prev;
      return {
        ...prev,
        lessons: exists
          ? prev.lessons.map(l => (l.id === targetId ? stampedLesson : l))
          : [...prev.lessons, stampedLesson]
      };
    };

    setSelectedSubject(syncSubjectLessons);
    setLessonContextSubject(syncSubjectLessons);

    const latestSemesters = semestersRef.current;
    const updatedSemesters = latestSemesters.map(sem => ({
      ...sem,
      subjects: sem.subjects.map(sub => {
        const exists = sub.lessons.some(l => l.id === targetId);
        if (!exists && sub.id !== stampedLesson.subjectId) return sub;
        return {
          ...sub,
          lessons: exists
            ? sub.lessons.map(l => (l.id === targetId ? stampedLesson : l))
            : [...sub.lessons, stampedLesson]
        };
      })
    }));

    hasLocalCurriculumMutationRef.current = true;
    semestersRef.current = updatedSemesters;
    setSemesters(updatedSemesters);
    try {
      localStorage.setItem('sdi_semesters_backup', JSON.stringify(updatedSemesters));
    } catch {}

    if (currentViewRef.current === 'lesson' && typeof window !== 'undefined') {
      const nextUrl = encodeURI(getLessonSharePath(stampedLesson));
      if (window.location.pathname !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    }

    // Use lightweight per-lesson endpoint first (~2 KB payload instead of full curriculum)
    try {
      const res = await fetch('/api/lessons/save', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          lesson: stampedLesson,
          subjectId: stampedLesson.subjectId,
          previousLessonId: targetId
        })
      });
      if (res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            success: true,
            cloudSynced: false,
            error: data.error || 'تعذر المزامنة مع قاعدة البيانات',
            message: `تم الحفظ مؤقتاً في المتصفح، لكن تعذر الحفظ في الخادم/D1: ${data.error || 'يرجى تسجيل الدخول بحساب مشرف أو مساعد'}`
          };
        }
        if (Array.isArray(data.semesters) && data.semesters.length > 0) {
          semestersRef.current = data.semesters;
          setSemesters(data.semesters);
          try {
            localStorage.setItem('sdi_semesters_backup', JSON.stringify(data.semesters));
          } catch {}
        }
        return {
          success: true,
          cloudSynced: true,
          message: data.message || 'تم حفظ تعديلات الدرس في قاعدة البيانات بنجاح ✅'
        };
      }
    } catch {
      // Fall through to full curriculum save fallback
    }

    return await handleUpdateSemesters(updatedSemesters);
  };

  // Update Platform Info & Supervisor Handler - Saves to Cloudflare D1 / Local Server
  const handleUpdatePlatformInfo = async (newInfo: PlatformInfo): Promise<any> => {
    setPlatformInfo(newInfo);
    try {
      localStorage.setItem('sdi_platform_info_backup', JSON.stringify(newInfo));
    } catch {}

    try {
      const res = await fetch('/api/platform-info', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ data: newInfo })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: true,
          cloudSynced: false,
          error: data.error || 'تعذر الحفظ في قاعدة البيانات',
          message: `تم الحفظ مؤقتاً في المتصفح، لكن تعذر الحفظ في الخادم/D1: ${data.error || 'يرجى تسجيل الدخول كمشرف'}`
        };
      }
      return {
        success: true,
        cloudSynced: true,
        message: data.message || 'تم حفظ بيانات المنصة في قاعدة البيانات بنجاح.'
      };
    } catch {
      return {
        success: true,
        cloudSynced: false,
        message: 'تم الحفظ محلياً في المتصفح فقط (تعذر الوصول إلى خادم قاعدة البيانات).'
      };
    }
  };

  // Helper to get parent semester for a subject
  const getSubjectSemester = (subject: Subject): Semester => {
    return (
      semesters.find(s => s.id === subject.semesterId || s.subjects.some(sub => sub.id === subject.id)) ||
      semesters[0]
    );
  };

  // Browser History & Clean URL Deep-Linking
  const updateBrowserUrl = (path: string) => {
    if (typeof window !== 'undefined') {
      const normalizedCurrent = safeDecodeUri(window.location.pathname).replace(/\/+$/, '') || '/';
      const normalizedTarget = safeDecodeUri(path).replace(/\/+$/, '') || '/';
      if (normalizedCurrent !== normalizedTarget) {
        window.history.pushState(null, '', encodeURI(safeDecodeUri(path)));
      }
    }
  };

  const navigateToView = (view: string, pathOverride?: string) => {
    setCurrentView(view);
    const path = pathOverride || (view === 'home' ? '/' : `/${view}`);
    updateBrowserUrl(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate to Semester smoothly without jarring scroll jumps
  const handleSelectSemester = (semId: string, shouldScroll = false, forceSemestersView = false) => {
    setSelectedSemesterId(semId);
    if (forceSemestersView || currentView !== 'home') {
      setCurrentView('semesters');
    }
    const path = getCleanSemesterPath(semId);
    updateBrowserUrl(path);
    if (shouldScroll || forceSemestersView) {
      window.scrollTo({ top: 0, behavior: shouldScroll ? 'smooth' : 'instant' });
    }
  };

  // Navigate to Subject as a large full-page view inside the main layout
  const handleOpenSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setSelectedSemesterId(subject.semesterId);
    setCurrentView('subject');
    updateBrowserUrl(`/subject/${subject.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate to Lesson as a large full-page view inside the main layout
  const handleOpenLesson = (lesson: Lesson, subject?: Subject) => {
    let parentSub = subject;
    if (!parentSub) {
      if (selectedSubject && selectedSubject.lessons.some(l => l.id === lesson.id)) {
        parentSub = selectedSubject;
      } else {
        for (const sem of visibleSemesters) {
          const found = sem.subjects.find(s => s.lessons.some(l => l.id === lesson.id));
          if (found) {
            parentSub = found;
            break;
          }
        }
      }
    }
    const finalSub = parentSub || visibleSemesters[0]?.subjects[0];
    setSelectedSubject(finalSub);
    setLessonContextSubject(finalSub);
    setSelectedLesson(lesson);
    if (finalSub?.semesterId) {
      setSelectedSemesterId(finalSub.semesterId);
    }
    if (finalSub?.id) {
      recordLessonVisited(lesson.id, finalSub.id);
    }
    setCurrentView('lesson');
    updateBrowserUrl(getLessonSharePath(lesson));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Parse and activate deep-link from current browser URL
  const resolveCurrentUrlRoute = (currentSemesters: Semester[]) => {
    if (typeof window === 'undefined') return;
    const rawPathname = window.location.pathname || '/';
    const decodedPathname = safeDecodeUri(rawPathname).trim().replace(/\/+$/, '') || '/';
    const pathname = decodedPathname.toLowerCase();

    // 1. Semester routes: /semestre1, /semestre2, /semestre3, /semestre4 or /s1, /s2...
    if (pathname === '/semestre1' || pathname === '/s1' || pathname === '/semester1') {
      setSelectedSemesterId('sem-1');
      setCurrentView('semesters');
      return;
    }
    if (pathname === '/semestre2' || pathname === '/s2' || pathname === '/semester2') {
      setSelectedSemesterId('sem-2');
      setCurrentView('semesters');
      return;
    }
    if (pathname === '/semestre3' || pathname === '/s3' || pathname === '/semester3') {
      setSelectedSemesterId('sem-3');
      setCurrentView('semesters');
      return;
    }
    if (pathname === '/semestre4' || pathname === '/s4' || pathname === '/semester4') {
      setSelectedSemesterId('sem-4');
      setCurrentView('semesters');
      return;
    }

    // 2. Lesson route: /lesson/:idOrName
    if (pathname.startsWith('/lesson/')) {
      const lessonParam = safeDecodeUriComponent(decodedPathname.slice('/lesson/'.length))
        .trim()
        .replace(/\/+$/, '');
      const lowerParam = lessonParam.toLowerCase();
      const sanitizedParam = sanitizeCustomSlug(lessonParam).toLowerCase();
      for (const sem of currentSemesters) {
        for (const sub of sem.subjects) {
          const les = sub.lessons.find(
            l =>
              l.id.toLowerCase() === lowerParam ||
              l.title.trim().toLowerCase() === lowerParam ||
              sanitizeCustomSlug(l.title).toLowerCase() === lowerParam ||
              (sanitizedParam && sanitizeCustomSlug(l.title).toLowerCase() === sanitizedParam)
          );
          if (les) {
            setSelectedSubject(sub);
            setLessonContextSubject(sub);
            setSelectedLesson(les);
            setSelectedSemesterId(sem.id);
            setCurrentView('lesson');
            return;
          }
        }
      }
    }

    // 3. Subject route: /subject/:id
    if (pathname.startsWith('/subject/')) {
      const subjectParam = safeDecodeUriComponent(decodedPathname.slice('/subject/'.length))
        .trim()
        .replace(/\/+$/, '');
      const lowerParam = subjectParam.toLowerCase();
      for (const sem of currentSemesters) {
        const sub = sem.subjects.find(
          s =>
            s.id.toLowerCase() === lowerParam ||
            s.code.toLowerCase() === lowerParam ||
            s.title.trim().toLowerCase() === lowerParam
        );
        if (sub) {
          setSelectedSubject(sub);
          setSelectedSemesterId(sem.id);
          setCurrentView('subject');
          return;
        }
      }
    }

    // 4. Other pages
    if (pathname === '/about') {
      setCurrentView('about');
      return;
    }
    if (pathname === '/library') {
      setCurrentView('library');
      return;
    }
    if (pathname === '/student-dashboard') {
      setCurrentView('student-dashboard');
      return;
    }
    if (pathname === '/admin-dashboard') {
      if (user && hasAnyAdminPermission) {
        setCurrentView('admin-dashboard');
      } else {
        setCurrentView('home');
      }
      return;
    }
    if (pathname === '/' || pathname === '') {
      setCurrentView('home');
      return;
    }
  };

  // Initial URL route resolution & popstate listener (without clobbering active in-page lesson/subject edits)
  useEffect(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    if (!initialRouteResolvedRef.current || pathname.startsWith('/lesson/') || pathname.startsWith('/subject/')) {
      // Only auto-resolve from URL on boot OR when not already inside a specific active lesson/subject view
      if (!initialRouteResolvedRef.current) {
        resolveCurrentUrlRoute(visibleSemesters);
        initialRouteResolvedRef.current = true;
      }
    }
    if (pathname.toLowerCase().replace(/\/+$/, '') === '/admin-dashboard') {
      resolveCurrentUrlRoute(visibleSemesters);
    }
    const onPopState = () => {
      resolveCurrentUrlRoute(visibleSemesters);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [visibleSemesters, user, hasAnyAdminPermission]);

  // Keep selectedSubject, lessonContextSubject, and selectedLesson synchronized by exact ID when semesters updates
  useEffect(() => {
    if (visibleSemesters.length === 0) return;

    if (selectedSubject) {
      const targetSubId = selectedSubject.id;
      for (const sem of visibleSemesters) {
        const freshSub: Subject | undefined = sem.subjects.find(s => s.id === targetSubId);
        if (freshSub && freshSub !== selectedSubject) {
          setSelectedSubject(freshSub);
          break;
        }
      }
    }

    if (lessonContextSubject) {
      const targetCtxSubId = lessonContextSubject.id;
      const targetLesId = selectedLesson?.id;
      for (const sem of visibleSemesters) {
        const freshCtxSub: Subject | undefined = sem.subjects.find(s => s.id === targetCtxSubId);
        if (freshCtxSub) {
          if (freshCtxSub !== lessonContextSubject) {
            setLessonContextSubject(freshCtxSub);
          }
          if (targetLesId && selectedLesson) {
            const freshLes: Lesson | undefined = freshCtxSub.lessons.find(l => l.id === targetLesId);
            if (freshLes && freshLes !== selectedLesson) {
              setSelectedLesson(freshLes);
            }
          }
          break;
        }
      }
    }
  }, [visibleSemesters]);

  // Intro Video Modal
  const handleOpenIntroVideo = () => {
    setSelectedVideo({
      id: 'vid-intro',
      lessonId: 'intro',
      title: 'الفيديو التعريفي الرسمي: ماستر الشريعة والابتكار الرقمي',
      youtubeUrl: platformInfo.introVideoUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '04:30',
      speaker: 'منسق ماستر الشريعة والابتكار الرقمي'
    });
  };

  const handleUpdateIntroVideoUrl = async (newUrl: string) => {
    const finalUrl = resolveVideoEmbedUrl(newUrl).embedUrl;

    const updated = {
      ...platformInfo,
      introVideoUrl: finalUrl
    };
    await handleUpdatePlatformInfo(updated);
    if (selectedVideo && selectedVideo.id === 'vid-intro') {
      setSelectedVideo(prev => prev ? { ...prev, youtubeUrl: finalUrl } : null);
    }
  };

  // Find latest uploaded or edited lessons dynamically across all visible semesters
  const allCurriculumLessons: Array<{ lesson: Lesson; subject: Subject; semester: Semester }> = [];
  visibleSemesters.forEach(sem => {
    sem.subjects.forEach(sub => {
      sub.lessons.forEach(les => {
        allCurriculumLessons.push({ lesson: les, subject: sub, semester: sem });
      });
    });
  });

  // Sort by updatedAt descending (latest modified/added first), then fallback to order
  allCurriculumLessons.sort((a, b) => {
    const timeA = a.lesson.updatedAt ? new Date(a.lesson.updatedAt).getTime() : 0;
    const timeB = b.lesson.updatedAt ? new Date(b.lesson.updatedAt).getTime() : 0;
    if (timeB !== timeA) return timeB - timeA;
    const createA = a.lesson.createdAt ? new Date(a.lesson.createdAt).getTime() : 0;
    const createB = b.lesson.createdAt ? new Date(b.lesson.createdAt).getTime() : 0;
    if (createB !== createA) return createB - createA;
    return (b.lesson.order || 0) - (a.lesson.order || 0);
  });
  const latestLessons = allCurriculumLessons;

  const handleSaveGlobalUiDefaults = async (defaults: PlatformUiSettings) => {
    setIsSavingGlobalDefaults(true);
    try {
      const updated: PlatformInfo = {
        ...platformInfo,
        defaultUiSettings: defaults,
      };
      const res = await handleUpdatePlatformInfo(updated);
      if (res && res.cloudSynced === false) {
        showToast(res.message);
      } else {
        showToast('تم حفظ وتفعيل الإعدادات الافتراضية لجميع زوار المنصة ✅');
      }
    } finally {
      setIsSavingGlobalDefaults(false);
    }
  };

  const vis = platformInfo.componentsVisibility;
  const showLatestLessons = vis?.showLatestLessons !== false;
  const showResearchersBanner = vis?.showResearchersBanner !== false;

  return (
    <PlatformSettingsProvider userId={user?.id} platformDefaults={platformInfo.defaultUiSettings}>
      <NavigationSoundObserver
        currentView={currentView}
        selectedSemesterId={selectedSemesterId}
        selectedSubjectId={selectedSubject?.id}
        selectedLessonId={selectedLesson?.id}
      />
      <div
        className="relative min-h-screen flex flex-col text-slate-900 transition-colors"
        style={{ backgroundColor: 'var(--app-bg-color, #faf8f5)' }}
      >
        <PageBackgroundLayer
          background={
            currentView === 'lesson'
              ? platformInfo.pageBackgrounds?.lessons
              : platformInfo.pageBackgrounds?.platform
          }
        />
        
        {/* Top Bar Contract Navigation (hidden on mobile during fullscreen lesson view) */}
        <div className={currentView === 'lesson' ? 'hidden md:block' : 'block'}>
          <Navbar
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenPlatformControl={() => {
              setAdminInitialTab('platform_settings');
              navigateToView('admin-dashboard');
            }}
            platformInfo={platformInfo}
            currentView={currentView}
            setCurrentView={view => {
              if (view === 'admin-dashboard') setAdminInitialTab('curriculum');
              navigateToView(view);
            }}
          />
        </div>

        {/* Main View In-Page Router */}
        <main className="relative z-10 flex-1">
          {/* 1. HOME VIEW */}
          {currentView === 'home' && (
            <>
              {/* Desktop Full Layout */}
              <div className="hidden md:block space-y-12">
              {/* Hero Section */}
              <Hero
                onSearchClick={() => setIsSearchOpen(true)}
                onExploreSemesters={() => {
                  const el = document.getElementById('semesters-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else {
                    handleSelectSemester('sem-1');
                  }
                }}
                onOpenVideoIntro={handleOpenIntroVideo}
                onEditIntroVideo={handleOpenIntroVideo}
                onOpenDeployment={() => setIsDeploymentOpen(true)}
                heroImage={platformInfo.heroImage}
                onEditHeroImage={() => setIsHeroImageOpen(true)}
                platformInfo={platformInfo}
                stats={stats}
              />

              {/* Program Credential & "About Platform" Feature Banner */}
              {showResearchersBanner && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#fcfbf9] via-[#f7f4ec] to-[#fbf9f3] text-slate-900 border border-amber-600/25 shadow-md overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6 card-hover-3d">
                    <div className="absolute inset-0 bg-islamic-pattern opacity-[0.04] pointer-events-none" />
                    <div className="relative space-y-2 text-center lg:text-start max-w-2xl">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 text-xs font-bold border border-amber-500/30">
                        <Building2 className="w-3.5 h-3.5 text-amber-700" />
                        <span>{platformInfo.facultyName || 'كلية الشريعة والقانون - أيت ملول'} | {platformInfo.universityName || 'جامعة ابن زهر'}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                        إعداد طلبة {platformInfo.platformName || 'ماستر الشريعة والابتكار الرقمي'}
                      </h3>
                      <p className="text-xs sm:text-sm text-amber-800 font-bold">
                        تحت إشراف الأستاذ المشرف: {platformInfo.supervisor.name}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        منصة جامعية متطورة تجسد أحدث أبحاث ومساهمات الطلبة الباحثين في التأصيل الشرعي والابتكار الرقمي، مع بطاقات تعريفية مفصلة لكل طالب باحث.
                      </p>
                    </div>

                    <div className="relative flex flex-col sm:flex-row items-center gap-3 shrink-0">
                      <button
                        onClick={() => {
                          setCurrentView('about');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/15 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Users className="w-4 h-4" />
                        <span>التعريف الشامل بالمنصة والطلبة الباحثين</span>
                        {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* Latest Uploaded Lessons Spotlight */}
              {showLatestLessons && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>{t('latestLessons')}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    أحدث الدروس والمحاضرات في السداسيات الأربع
                  </p>
                </div>

                <button
                  onClick={() => {
                    setCurrentView('semesters');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center gap-1"
                >
                  <span>عرض جميع الفصول والمقررات</span>
                  {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* 3D Interactive Lesson Cards */}
              {/* 3D Interactive Lesson Cards with Islamic & Digital Geometric Thumbnails */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {latestLessons.slice(0, 3).map(({ lesson, subject, semester }, idx) => (
                  <div
                    key={lesson.id}
                    onClick={() => handleOpenLesson(lesson, subject)}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-amber-400/70 hover:shadow-xl cursor-pointer transition-all duration-200 flex flex-col justify-between overflow-hidden card-hover-3d group"
                  >
                    {/* Islamic & Digital Geometric Ornament Thumbnail */}
                    <div className="relative h-36 w-full overflow-hidden bg-slate-900 border-b border-amber-500/20">
                      <IslamicTechThumbnail
                        code={semester.code}
                        title={lesson.title}
                        index={idx}
                        size="sm"
                      />
                      <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-xs text-[10px] font-mono text-amber-300 font-bold border border-amber-500/30 shadow-xs">
                        {semester.code}
                      </div>
                      {idx === 0 && (
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-emerald-600/90 text-white text-[10px] font-bold shadow-md flex items-center gap-1 border border-emerald-400/40">
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>آخر درس تم تحديثه</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold block truncate">
                          {subject.title}
                        </span>

                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug">
                          {lesson.title}
                        </h4>

                        {lesson.summary && (
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {lesson.summary}
                          </p>
                        )}

                        {hasValidResearcherName(lesson.researcherStudent) && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                            <UserCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span className="truncate">{lesson.researcherStudent}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{lesson.pdfs.length} ملفات</span>
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Video className="w-3.5 h-3.5 text-rose-500" />
                            <span>{lesson.videos.length} فيديو</span>
                          </span>
                        </div>

                        <span className="text-amber-600 dark:text-amber-400 font-bold group-hover:translate-x-1 transition-transform">
                          فتح الدرس كاملاً
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
              )}

            {/* Comprehensive Semesters Section (opens full page on subject click) */}
            <SemesterSection
              semesters={visibleSemesters}
              platformInfo={platformInfo}
              onSelectSubject={handleOpenSubject}
              activeSemesterId={selectedSemesterId}
              onSelectSemesterTab={handleSelectSemester}
              onNotify={showToast}
            />
            </div>

            {/* Mobile Specialized Single-Page View (وضع الهاتف بصفحة شاملة واحدة وقوائم منسدلة) */}
            <div className="block md:hidden">
              <MobileSinglePageView
                semesters={visibleSemesters}
                platformInfo={platformInfo}
                activeSemesterId={selectedSemesterId}
                onSelectSemester={handleSelectSemester}
                onOpenIntroVideo={handleOpenIntroVideo}
                onOpenSearch={() => setIsSearchOpen(true)}
                onOpenAuth={() => setIsAuthOpen(true)}
                onOpenPdf={handleOpenPdf}
                onOpenVideo={vid => setSelectedVideo(vid)}
                onLessonVisit={recordLessonVisited}
                onUpdateLesson={handleUpdateLesson}
                onUpdateSemesters={handleUpdateSemesters}
                onEditHeroImage={() => setIsHeroImageOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onNotify={showToast}
                stats={stats}
                onNavigate={view => navigateToView(view)}
              />
            </div>
          </>
        )}

        {/* 2. ABOUT PLATFORM FULL PAGE */}
        {currentView === 'about' && (
          <AboutPage
            platformInfo={platformInfo}
            onUpdatePlatformInfo={handleUpdatePlatformInfo}
            onNavigateToAdmin={() => {
              setAdminInitialTab('curriculum');
              navigateToView('admin-dashboard');
            }}
            onExploreSemesters={() => handleSelectSemester('sem-1', true, true)}
          />
        )}

        {/* 3. SEMESTERS LIST VIEW */}
        {currentView === 'semesters' && (
          <>
            <div className="hidden md:block">
              <SemesterSection
                semesters={visibleSemesters}
                platformInfo={platformInfo}
                onSelectSubject={handleOpenSubject}
                activeSemesterId={selectedSemesterId}
                onSelectSemesterTab={handleSelectSemester}
                onNotify={showToast}
              />
            </div>
            <div className="block md:hidden">
              <MobileSinglePageView
                semesters={visibleSemesters}
                platformInfo={platformInfo}
                activeSemesterId={selectedSemesterId}
                onSelectSemester={handleSelectSemester}
                onOpenIntroVideo={handleOpenIntroVideo}
                onOpenSearch={() => setIsSearchOpen(true)}
                onOpenAuth={() => setIsAuthOpen(true)}
                onOpenPdf={handleOpenPdf}
                onOpenVideo={vid => setSelectedVideo(vid)}
                onLessonVisit={recordLessonVisited}
                onUpdateLesson={handleUpdateLesson}
                onUpdateSemesters={handleUpdateSemesters}
                onEditHeroImage={() => setIsHeroImageOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onNotify={showToast}
                stats={stats}
                onNavigate={view => navigateToView(view)}
              />
            </div>
          </>
        )}

        {/* 4. LARGE IN-PAGE SUBJECT VIEW (صفحة كبيرة للمادة والدروس) */}
        {currentView === 'subject' && selectedSubject && (
          <SubjectPage
            subject={selectedSubject}
            semester={getSubjectSemester(selectedSubject)}
            allSemesters={semesters}
            onNavigateHome={() => navigateToView('home')}
            onBack={() => {
              handleSelectSemester(getSubjectSemester(selectedSubject).id, true, true);
            }}
            onBackToSemester={() => {
              handleSelectSemester(getSubjectSemester(selectedSubject).id, true, true);
            }}
            onSelectLesson={les => handleOpenLesson(les, selectedSubject)}
            onUpdateLesson={handleUpdateLesson}
            onUpdateSemesters={handleUpdateSemesters}
          />
        )}

        {/* 5. LARGE IN-PAGE LESSON VIEW (صفحة كاملة تفاعلية للدرس) */}
        {currentView === 'lesson' && selectedLesson && lessonContextSubject && (
          <LessonPage
            lesson={selectedLesson}
            subject={lessonContextSubject}
            semester={getSubjectSemester(lessonContextSubject)}
            allSemesters={semesters}
            onNavigateHome={() => navigateToView('home')}
            onBackToSubject={() => {
              handleOpenSubject(lessonContextSubject);
            }}
            onBackToSemester={() => {
              handleSelectSemester(getSubjectSemester(lessonContextSubject).id, true, true);
            }}
            onBackToSemesters={() => {
              handleSelectSemester(getSubjectSemester(lessonContextSubject).id, true, true);
            }}
            onSelectLesson={les => handleOpenLesson(les, lessonContextSubject)}
            onOpenPdf={handleOpenPdf}
            onOpenVideo={vid => setSelectedVideo(vid)}
            onUpdateLesson={handleUpdateLesson}
            onUpdateSemesters={handleUpdateSemesters}
          />
        )}

        {/* 6. DIGITAL LIBRARY VIEW */}
        {currentView === 'library' && (
          <DigitalLibrary
            semesters={visibleSemesters}
            platformInfo={platformInfo}
            onOpenPdf={handleOpenPdf}
          />
        )}

        {/* 7. STUDENT DASHBOARD VIEW */}
        {currentView === 'student-dashboard' && (
          <StudentDashboard
            semesters={visibleSemesters}
            platformInfo={platformInfo}
            onSelectLesson={(lesson, subject) => handleOpenLesson(lesson, subject)}
            onOpenPdf={handleOpenPdf}
            onExploreSemesters={() => {
              setCurrentView('semesters');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 8. ADMIN & SUPERVISOR DASHBOARD VIEW (Strictly restricted to authenticated supervisor or permitted assistants) */}
        {currentView === 'admin-dashboard' && user && hasAnyAdminPermission && (
          <AdminDashboard
            semesters={semesters}
            onUpdateSemesters={handleUpdateSemesters}
            platformInfo={platformInfo}
            onUpdatePlatformInfo={handleUpdatePlatformInfo}
            onBack={() => navigateToView('home')}
            initialTab={adminInitialTab}
          />
        )}
      </main>

      {/* User Control Cards & Platform Settings Modal */}
      <UserSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        canManagePlatform={canManagePlatformSettings}
        onOpenPlatformComponentsControl={() => {
          setAdminInitialTab('platform_settings');
          navigateToView('admin-dashboard');
        }}
        onSaveGlobalDefaults={handleSaveGlobalUiDefaults}
        isSavingDefaults={isSavingGlobalDefaults}
      />

      {/* Deployment & Download Modal */}
      <DeploymentModal
        isOpen={isDeploymentOpen}
        onClose={() => setIsDeploymentOpen(false)}
      />

      {/* Auxiliary Document & Video Player Modals */}
      <PDFViewerModal
        pdf={selectedPdf}
        onClose={() => setSelectedPdf(null)}
      />

      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
        onUpdateVideoUrl={handleUpdateIntroVideoUrl}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Quick Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        semesters={visibleSemesters}
        onSelectSubject={handleOpenSubject}
        onSelectLesson={(les, sub) => handleOpenLesson(les, sub)}
        onOpenPdf={handleOpenPdf}
        onOpenVideo={vid => setSelectedVideo(vid)}
      />

      {/* Academic Footer (hidden on mobile during home, semesters, and fullscreen lesson views) */}
      <div className={currentView === 'home' || currentView === 'semesters' || currentView === 'lesson' ? 'hidden md:block' : 'block'}>
        <Footer 
          onNavigate={view => navigateToView(view)}
          onOpenAuth={() => setIsAuthOpen(true)}
          platformInfo={platformInfo}
        />
      </div>

      {/* Hero Image Editor Modal (Supervisor / Assistant) */}
      <HeroImageModal
        isOpen={isHeroImageOpen}
        currentImage={platformInfo.heroImage}
        onClose={() => setIsHeroImageOpen(false)}
        onSave={async (newUrl) => {
          const updated = { ...platformInfo, heroImage: newUrl };
          await handleUpdatePlatformInfo(updated);
          showToast('تم تحديث وحفظ صورة الواجهة سحابياً بنجاح ✅');
        }}
      />

      {/* Floating Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/95 dark:bg-white text-white dark:text-slate-950 font-bold text-xs shadow-2xl border border-amber-500/40 backdrop-blur-md animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      </div>
    </PlatformSettingsProvider>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
