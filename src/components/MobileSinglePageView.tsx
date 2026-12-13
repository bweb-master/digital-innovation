import React, { useState, useMemo } from 'react';
import { Semester, Subject, Lesson, PDFDocument, VideoItem, AudioItem, PlatformInfo, QuizQuestion } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { SilhouetteAvatar } from './SilhouetteAvatar';
import { AudioPlayerSection } from './AudioPlayerSection';
import { MobileCurriculumView } from './MobileCurriculumView';
import { ShareModal } from './ShareModal';
import { resolveImageUrl } from '../utils/mediaUrl';
import { getCleanSemesterPath, getLessonSharePath } from '../utils/shareLink';
import confetti from 'canvas-confetti';
import { 
  BookOpen, 
  FileText, 
  Video, 
  Headphones, 
  UserCheck, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Share2, 
  Sparkles, 
  Play, 
  Download, 
  HelpCircle, 
  Award, 
  Search, 
  Edit3, 
  Eye, 
  Clock, 
  Layers,
  GraduationCap,
  Building2,
  Users,
  Compass,
  ArrowRight,
  ArrowLeft,
  Check,
  Filter,
  ShieldCheck,
  FolderDown,
  X,
  LogOut,
  SlidersHorizontal
} from 'lucide-react';

interface MobileSinglePageViewProps {
  semesters: Semester[];
  platformInfo: PlatformInfo;
  activeSemesterId: string;
  onSelectSemester: (id: string) => void;
  onOpenIntroVideo: () => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onOpenPdf: (pdf: PDFDocument) => void;
  onOpenVideo: (video: VideoItem) => void;
  onLessonVisit?: (lessonId: string, subjectId: string) => void;
  onUpdateLesson?: (updatedLesson: Lesson, previousLessonId?: string) => Promise<void>;
  onUpdateSemesters?: (newSemesters: Semester[]) => Promise<void>;
  onEditHeroImage?: () => void;
  onOpenSettings?: () => void;
  onNotify: (msg: string) => void;
  stats: {
    totalSubjects: number;
    totalLessons: number;
    totalVideos: number;
    totalPdfs: number;
  };
  onNavigate: (view: string) => void;
}

export const MobileSinglePageView: React.FC<MobileSinglePageViewProps> = ({
  semesters,
  platformInfo,
  activeSemesterId,
  onSelectSemester,
  onOpenIntroVideo,
  onOpenSearch,
  onOpenAuth,
  onOpenPdf,
  onOpenVideo,
  onLessonVisit,
  onUpdateLesson,
  onUpdateSemesters,
  onEditHeroImage,
  onOpenSettings,
  onNotify,
  stats,
  onNavigate
}) => {
  const {
    user,
    progress,
    toggleLessonCompleted,
    submitQuizScore,
    canEditCurriculum,
    canManagePlatformSettings,
    hasAnyAdminPermission,
    isAdmin,
    logout
  } = useAuth();
  const { t, isRtl } = useLanguage();
  const isAuthorizedRoot = Boolean(
    user?.email && ['bwebtice@gmail.com', 'classevirtuelle6@gmail.com'].includes(user.email.toLowerCase())
  );
  const vis = platformInfo.componentsVisibility;
  const showHeroStats = vis?.showHeroStats !== false;
  const showResearchersBanner = vis?.showResearchersBanner !== false;
  const showSearchBar = vis?.showSearchBar !== false;

  // Navigation Dropdown State
  const [activeSection, setActiveSection] = useState<'all' | 'curriculum' | 'library' | 'researchers'>('all');
  
  // Subject Filter Dropdown
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  
  // Content Type Filter Dropdown
  const [contentTypeFilter, setContentTypeFilter] = useState<'all' | 'audio' | 'video' | 'pdf' | 'quiz'>('all');

  // Supervisor Mobile Action Sheet Modal
  const [showSupervisorMenu, setShowSupervisorMenu] = useState(false);

  // Accordion Expand/Collapse States for Single Page Browsing
  const [expandedSubjectIds, setExpandedSubjectIds] = useState<Record<string, boolean>>(() => {
    const firstSubId = semesters[0]?.subjects[0]?.id;
    return firstSubId ? { [firstSubId]: true } : {};
  });

  const [expandedLessonIds, setExpandedLessonIds] = useState<Record<string, boolean>>({});
  const [activeLessonTabs, setActiveLessonTabs] = useState<Record<string, 'text' | 'audio' | 'video' | 'pdf' | 'quiz'>>({});
  
  // In-line Quiz States for mobile
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<string, number>>>({});
  const [quizSubmittedMap, setQuizSubmittedMap] = useState<Record<string, boolean>>({});

  // Focused View for Mobile: Display only single unit or lesson when opened
  const [focusedSubjectId, setFocusedSubjectId] = useState<string | null>(null);
  const [focusedLessonId, setFocusedLessonId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<{ path: string; title: string; subtitle?: string } | null>(null);

  const currentSemester = semesters.find(s => s.id === activeSemesterId) || semesters[0];

  const focusedSubject = useMemo(() => {
    if (!focusedSubjectId) return null;
    return currentSemester.subjects.find(s => s.id === focusedSubjectId) || null;
  }, [currentSemester, focusedSubjectId]);

  const focusedLesson = useMemo(() => {
    if (!focusedSubject || !focusedLessonId) return null;
    return focusedSubject.lessons.find(l => l.id === focusedLessonId) || null;
  }, [focusedSubject, focusedLessonId]);

  const toggleSubjectExpanded = (subjectId: string) => {
    setExpandedSubjectIds(prev => ({
      ...prev,
      [subjectId]: !prev[subjectId]
    }));
  };

  const toggleLessonExpanded = (lessonId: string) => {
    setExpandedLessonIds(prev => ({
      ...prev,
      [lessonId]: !prev[lessonId]
    }));
  };

  const setLessonTab = (lessonId: string, tab: 'text' | 'audio' | 'video' | 'pdf' | 'quiz') => {
    setActiveLessonTabs(prev => ({
      ...prev,
      [lessonId]: tab
    }));
  };

  const handleShareSemester = () => {
    if (!currentSemester) return;
    const path = getCleanSemesterPath(currentSemester.code);
    setShareTarget({ path, title: currentSemester.title.split(':')[0], subtitle: currentSemester.code });
  };

  const handleShareSubject = (e: React.MouseEvent, subject: Subject) => {
    e.stopPropagation();
    setShareTarget({ path: `/subject/${subject.id}`, title: subject.title, subtitle: currentSemester?.title.split(':')[0] });
  };

  const handleShareLesson = (e: React.MouseEvent, lesson: Lesson) => {
    e.stopPropagation();
    setShareTarget({ path: getLessonSharePath(lesson), title: lesson.title, subtitle: focusedSubject?.title });
  };

  const handleAnswerSelect = (lessonId: string, questionId: string, optionIdx: number) => {
    if (quizSubmittedMap[lessonId]) return;
    setQuizAnswers(prev => ({
      ...prev,
      [lessonId]: {
        ...(prev[lessonId] || {}),
        [questionId]: optionIdx
      }
    }));
  };

  const handleQuizSubmit = async (lesson: Lesson) => {
    if (!lesson.quiz || lesson.quiz.length === 0) return;
    const answers = quizAnswers[lesson.id] || {};
    let correct = 0;
    lesson.quiz.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correct++;
    });
    const score = Math.round((correct / lesson.quiz.length) * 100);
    setQuizSubmittedMap(prev => ({ ...prev, [lesson.id]: true }));
    await submitQuizScore(lesson.id, score);
    if (score >= 60) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      onNotify(`أحسنت! نتيجتك في الاختبار: ${score}% 🎉`);
    } else {
      onNotify(`نتيجتك: ${score}%. يمكنك مراجعة الدرس وإعادة المحاولة.`);
    }
  };

  // Filtered Subjects in Current Semester
  const displayedSubjects = useMemo(() => {
    if (!currentSemester) return [];
    if (selectedSubjectFilter === 'all') return currentSemester.subjects;
    return currentSemester.subjects.filter(s => s.id === selectedSubjectFilter);
  }, [currentSemester, selectedSubjectFilter]);

  // Overall completed count in semester
  const semesterStats = useMemo(() => {
    if (!currentSemester) return { totalLessons: 0, completedLessons: 0, percent: 0 };
    let total = 0;
    let completed = 0;
    currentSemester.subjects.forEach(sub => {
      total += sub.lessons.length;
      sub.lessons.forEach(l => {
        if (progress?.completedLessonIds.includes(l.id)) completed++;
      });
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { totalLessons: total, completedLessons: completed, percent };
  }, [currentSemester, progress]);

  const displayHeroImage = resolveImageUrl(platformInfo.heroImage) || '/media/images/hero/hero-banner.jpg';

  return (
    <div className="md:hidden min-h-screen bg-[#faf8f5] text-slate-800 pb-24 font-sans antialiased relative">
      
      {/* Subtle Islamic Geometric Pattern Background Overlay (Light & Gentle) */}
      <div className="fixed inset-0 bg-islamic-pattern opacity-[0.035] pointer-events-none" />

      {/* 1. CLEAN SECTION TABS SWITCHER (بدون تكرار أو ازدحام) */}
      <div className="px-3.5 pt-3 flex items-center gap-2">
        <div className="flex-1 flex items-center gap-1 p-1 bg-stone-200/80 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setActiveSection('all');
              setFocusedSubjectId(null);
              setFocusedLessonId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer text-center ${
              activeSection === 'all' || activeSection === 'curriculum'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📚 المقررات
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSection('library');
              setFocusedSubjectId(null);
              setFocusedLessonId(null);
              const el = document.getElementById('mobile-library-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer text-center ${
              activeSection === 'library'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📖 المكتبة
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSection('researchers');
              setFocusedSubjectId(null);
              setFocusedLessonId(null);
              const el = document.getElementById('mobile-researchers-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer text-center ${
              activeSection === 'researchers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🏛️ حول المنصة
          </button>
        </div>

        {user && canManagePlatformSettings && onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2.5 rounded-2xl bg-white border border-stone-200 text-amber-700 hover:bg-amber-50 shadow-xs cursor-pointer shrink-0"
            title="بطاقات التحكم وإعدادات القراءة"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="relative px-3.5 pt-2 space-y-4">

        {/* 2. COMPACT MOBILE HERO CARD With Auto Zoom Motion */}
        <div className="relative rounded-2xl overflow-hidden border border-stone-200/90 bg-white shadow-xs">
          <div className="relative h-44 w-full overflow-hidden bg-stone-100">
            <img
              src={displayHeroImage}
              alt="ماستر الشريعة والابتكار الرقمي"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/media/images/hero/hero-banner.jpg';
              }}
              className="w-full h-full object-cover animate-hero-kenburns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent pointer-events-none" />
            
            {/* Supervisor Image Edit Button */}
            {(canManagePlatformSettings || canEditCurriculum) && onEditHeroImage && (
              <button
                type="button"
                onClick={onEditHeroImage}
                className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-amber-300 border border-amber-500/40 text-[10px] font-bold backdrop-blur-xs cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>تعديل الصورة</span>
              </button>
            )}

            <div className="absolute bottom-2.5 inset-x-3 text-white space-y-1">
              <span className="inline-block px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px]">
                {platformInfo.facultyName || 'كلية الشريعة والقانون - أيت ملول'}
              </span>
              <h1 className="text-base font-extrabold text-white leading-tight">
                {platformInfo.platformName || 'ماستر الشريعة والابتكار الرقمي'}
              </h1>
            </div>
          </div>

          <div className="p-3.5 space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              {platformInfo.heroDescription ||
                'منصة جامعية متطورة تجمع بين التأصيل الفقهي الشرعي وأحدث تقنيات الذكاء الاصطناعي والحوسبة اللغوية.'}
            </p>

            {/* Quick Action Buttons Row */}
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenIntroVideo}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>الفيديو التعريفي الرسمي</span>
              </button>
            </div>

            {/* Clean, quiet summary line */}
            {showHeroStats && (
              <div className="pt-2 border-t border-stone-100 flex items-center justify-around text-center text-[11px] font-bold text-slate-700">
                <span>📚 {stats.totalSubjects} مواد</span>
                <span className="text-stone-300">·</span>
                <span>📖 {stats.totalLessons} محاور</span>
                <span className="text-stone-300">·</span>
                <span>🏛️ {semesters.length} فصول</span>
              </div>
            )}
          </div>
        </div>

        {/* 3. MOBILE CURRICULUM CONTROLLER WITH SLEEK TABS (مبسط وعملي بدون تعقيد) */}
        <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
          
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-extrabold text-slate-900">المقررات والدروس الدراسية</h2>
            </div>
            <button
              onClick={handleShareSemester}
              className="text-[10px] text-amber-700 hover:text-amber-800 flex items-center gap-1 font-semibold cursor-pointer"
              title="مشاركة رابط الفصل"
            >
              <Share2 className="w-3 h-3" />
              <span>مشاركة ({getCleanSemesterPath(currentSemester?.code || 'S1')})</span>
            </button>
          </div>

          {/* 4 Sleek Semester Touch Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-stone-100 rounded-xl">
            {semesters.map(sem => {
              const isActive = sem.id === activeSemesterId;
              return (
                <button
                  key={sem.id}
                  onClick={() => {
                    onSelectSemester(sem.id);
                    setSelectedSubjectFilter('all');
                    setFocusedSubjectId(null);
                    setFocusedLessonId(null);
                  }}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sem.code}
                </button>
              );
            })}
          </div>

          {/* Active Semester Brief */}
          {currentSemester && (
            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/60 text-xs flex items-center justify-between">
              <div className="truncate max-w-[220px]">
                <span className="font-bold text-slate-900">{currentSemester.title.split(':')[0]}</span>
                <span className="text-[10px] text-slate-500 block truncate">{currentSemester.description}</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
                {semesterStats.percent}% مكتمل
              </span>
            </div>
          )}
        </div>

        {/* 4. MOBILE CURRICULUM DISPLAY (FOCUSED STANDALONE UNIT/LESSON SUPPORT) */}
        <MobileCurriculumView
          currentSemester={currentSemester}
          displayedSubjects={displayedSubjects}
          contentTypeFilter={contentTypeFilter}
          progress={progress}
          toggleLessonCompleted={toggleLessonCompleted}
          onOpenPdf={onOpenPdf}
          onOpenVideo={onOpenVideo}
          onLessonVisit={onLessonVisit}
          onNotify={onNotify}
          handleShareSubject={handleShareSubject}
          handleShareLesson={handleShareLesson}
          focusedSubjectId={focusedSubjectId}
          setFocusedSubjectId={setFocusedSubjectId}
          focusedLessonId={focusedLessonId}
          setFocusedLessonId={setFocusedLessonId}
        />

        {/* 5. IN-PAGE DIGITAL LIBRARY (خلفية فاتحة أنيقة) */}
        <div id="mobile-library-section" className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-extrabold text-slate-900">المكتبة الرقمية والمراجع المعتمدة</h3>
            </div>
            <button
              onClick={() => onNavigate('library')}
              className="text-[10px] text-amber-800 hover:underline font-bold cursor-pointer"
            >
              فتح المكتبة الكاملة
            </button>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            مستودع إلكتروني يضم كتب ومذكرات التأصيل الشرعي والذكاء الاصطناعي بصيغة PDF.
          </p>
          <button
            onClick={() => onNavigate('library')}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>تصفح وقراءة مراجع ومذكرات الماستر ({stats.totalPdfs} ملف)</span>
          </button>
        </div>

        {/* 6. IN-PAGE RESEARCHERS & ABOUT SECTION */}
        {showResearchersBanner && (
          <div id="mobile-researchers-section" className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs font-extrabold text-slate-900">الطلبة الباحثون وهيئة الإشراف</h3>
            </div>
            <button
              onClick={() => onNavigate('about')}
              className="text-[10px] text-amber-800 hover:underline font-bold cursor-pointer"
            >
              عرض السير الذاتية
            </button>
          </div>

          {/* Supervisor Card */}
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-500/30 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-amber-800 font-bold block">
                الأستاذ المشرف الأكاديمي
              </span>
              <p className="text-xs font-bold text-slate-900 truncate">{platformInfo.supervisor.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{platformInfo.supervisor.affiliation}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {platformInfo.researchers.slice(0, 4).map(res => (
              <div key={res.id} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2">
                <SilhouetteAvatar gender={res.gender} size="sm" className="w-8 h-8 rounded-lg shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-900 truncate">{res.name}</p>
                  <p className="text-[9px] text-slate-500 truncate">{res.roleTitle}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigate('about')}
            className="w-full py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer border border-stone-200"
          >
            عرض جميع الطلبة الباحثين ({platformInfo.researchers.length} باحث)
          </button>
          </div>
        )}

        {/* Small discreet Login Button at the very bottom for unauthenticated visitors */}
        {!user && (
          <div className="pt-2 pb-1 flex justify-center">
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-stone-300/80 bg-white/80 hover:bg-white text-[11px] font-semibold text-slate-600 hover:text-amber-800 shadow-2xs transition-colors cursor-pointer"
            >
              <UserCheck className="w-3 h-3 text-amber-600" />
              <span>دخول</span>
            </button>
          </div>
        )}

      </div>

      {/* 7. STICKY MOBILE BOTTOM BAR (مخفي في وضع الدرس الكامل لتوفير قراءة صافية) */}
      {!focusedLessonId && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 px-3 py-2 flex items-center justify-around shadow-lg overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-[0.04] pointer-events-none" />

          <button
            onClick={() => {
              setActiveSection('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col items-center gap-0.5 text-amber-700 active:scale-95 transition-transform cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span className="text-[10px] font-bold">الرئيسية</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('mobile-library-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-amber-700 active:scale-95 transition-transform cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span className="text-[10px] font-bold">المكتبة</span>
          </button>

          {showSearchBar && (
            <button
              onClick={onOpenSearch}
              className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-amber-700 active:scale-95 transition-transform cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="text-[10px] font-bold">بحث</span>
            </button>
          )}

          {/* Student Dashboard (always available locally for visitors & students) OR Admin Sheet */}
          {user && hasAnyAdminPermission ? (
            <button
              onClick={() => setShowSupervisorMenu(true)}
              className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-amber-700 active:scale-95 transition-transform cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span className="text-[10px] font-bold truncate max-w-[60px]">الإدارة</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigate('student-dashboard')}
              className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-amber-700 active:scale-95 transition-transform cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-amber-600" />
              <span className="text-[10px] font-bold truncate max-w-[70px]">لوحة الطالب</span>
            </button>
          )}
        </div>
      )}

      {/* SUPERVISOR & PERMITTED ASSISTANT MOBILE ACTION SHEET MODAL */}
      {user && hasAnyAdminPermission && showSupervisorMenu && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm max-h-[88vh] overflow-y-auto bg-white rounded-3xl border border-stone-200 shadow-2xl p-4 sm:p-5 space-y-3.5 animate-in slide-in-from-bottom-5 duration-200">
            
            <div className="flex items-center justify-between pb-2.5 border-b border-stone-100">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 truncate">
                    {isAdmin ? 'إدارة المشرف العام' : 'لوحة الصلاحيات الممنوحة'}
                  </h3>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>

              <button
                onClick={() => setShowSupervisorMenu(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-stone-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  setShowSupervisorMenu(false);
                  onNavigate('admin-dashboard');
                }}
                className="w-full p-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center justify-between cursor-pointer shadow-xs transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0 pr-1">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">{isAdmin ? 'فتح لوحة تحكم المشرف الكاملة' : 'فتح المهام الإدارية المصرح بها'}</span>
                </div>
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              </button>

              <button
                onClick={() => {
                  setShowSupervisorMenu(false);
                  onNavigate('student-dashboard');
                }}
                className="w-full p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <GraduationCap className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">لوحة تحكم الطالب وتقدمي</span>
              </button>

              {canManagePlatformSettings && onOpenSettings && (
                <button
                  onClick={() => {
                    setShowSupervisorMenu(false);
                    onOpenSettings();
                  }}
                  className="w-full p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="truncate">بطاقات التحكم (الخط والصوت)</span>
                </button>
              )}

              {(canManagePlatformSettings || canEditCurriculum) && onEditHeroImage && (
                <button
                  onClick={() => {
                    setShowSupervisorMenu(false);
                    onEditHeroImage();
                  }}
                  className="w-full p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Edit3 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="truncate">تعديل صورة الواجهة الرئيسية</span>
                </button>
              )}

              {isAuthorizedRoot && (
                <>
                  <a
                    href="/api/download-deployment-package"
                    download="sharia-digital-platform-deploy.zip"
                    className="w-full p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-800 font-bold text-xs flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-1">
                      <FolderDown className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">تحميل حزمة النشر لـ Cloudflare</span>
                    </div>
                    <Download className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
                  </a>

                  <a
                    href="/api/download-source-package"
                    download="sharia-digital-platform-source-code.zip"
                    className="w-full p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-800 font-bold text-xs flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-1">
                      <FolderDown className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate">تحميل كود المصدر الكامل للمنصة</span>
                    </div>
                    <Download className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
                  </a>
                </>
              )}

              <button
                onClick={() => {
                  setShowSupervisorMenu(false);
                  logout();
                }}
                className="w-full p-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors pt-2 border-t border-stone-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>تسجيل الخروج</span>
              </button>
            </div>

          </div>
        </div>
      )}

      <ShareModal
        isOpen={Boolean(shareTarget)}
        onClose={() => setShareTarget(null)}
        path={shareTarget?.path || '/'}
        title={shareTarget?.title || ''}
        subtitle={shareTarget?.subtitle}
        onCopied={onNotify}
      />

    </div>
  );
};
