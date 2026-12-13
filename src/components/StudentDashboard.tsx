import React, { useMemo, useState } from 'react';
import { Semester, Lesson, Subject, PDFDocument, PlatformInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  GraduationCap,
  BookOpen,
  CheckCircle2,
  FileText,
  Clock,
  Award,
  ArrowLeft,
  ArrowRight,
  Layers,
  Edit3,
  Check,
  RotateCcw,
  HardDrive,
  Eye,
  Bookmark,
  BookmarkCheck,
  StickyNote,
  Copy,
  Printer,
  AlertTriangle,
  Trash2,
  BarChart3,
  RefreshCw
} from 'lucide-react';

interface StudentDashboardProps {
  semesters: Semester[];
  platformInfo?: PlatformInfo;
  onSelectLesson: (lesson: Lesson, subject: Subject) => void;
  onOpenPdf?: (pdf: PDFDocument) => void;
  onExploreSemesters: () => void;
}

type DashboardTab = 'overview' | 'bookmarks' | 'notes' | 'quizzes' | 'certificates';

type PrintTarget =
  | { kind: 'notebook' }
  | {
      kind: 'certificate';
      scopeLabel: string;
      title: string;
      subtitle: string;
      completedCount: number;
      totalCount: number;
    }
  | null;

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  semesters,
  platformInfo,
  onSelectLesson,
  onOpenPdf,
  onExploreSemesters
}) => {
  const showMasterCertificate = platformInfo?.componentsVisibility?.showMasterCertificate === true;
  const {
    user,
    progress,
    guestProfile,
    updateGuestProfile,
    clearGuestProgress,
    toggleBookmarkLesson,
    toggleBookmarkPdf,
    saveLessonNote
  } = useAuth();
  const { isRtl } = useLanguage();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const [guestFirstInput, setGuestFirstInput] = useState(guestProfile.firstName);
  const [guestLastInput, setGuestLastInput] = useState(guestProfile.lastName);
  const [guestGenderInput, setGuestGenderInput] = useState<'ذكر' | 'أنثى'>(guestProfile.gender);
  const [guestNoteInput, setGuestNoteInput] = useState(guestProfile.trackNote || '');
  const [confirmReset, setConfirmReset] = useState(false);
  const [printTarget, setPrintTarget] = useState<PrintTarget>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const copyText = async (text: string, msg = 'تم النسخ إلى الحافظة') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        showToast(msg);
      } catch {
        showToast('تعذر النسخ التلقائي');
      }
    }
  };

  const triggerPrint = (target: NonNullable<PrintTarget>) => {
    setPrintTarget(target);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  // Build maps of lessons and PDFs across live curriculum
  const {
    totalLessonsAll,
    totalSubjectsAll,
    allLessonsMap,
    allPdfsMap
  } = useMemo(() => {
    let lessonsCount = 0;
    let subjectsCount = 0;
    const lMap: Record<string, { lesson: Lesson; subject: Subject; semester: Semester }> = {};
    const pMap: Record<string, { pdf: PDFDocument; lesson: Lesson; subject: Subject; semester: Semester }> = {};

    semesters.forEach(sem => {
      subjectsCount += sem.subjects.length;
      sem.subjects.forEach(sub => {
        lessonsCount += sub.lessons.length;
        sub.lessons.forEach(l => {
          lMap[l.id] = { lesson: l, subject: sub, semester: sem };
          (l.pdfs || []).forEach(pdf => {
            pMap[pdf.id] = { pdf, lesson: l, subject: sub, semester: sem };
          });
        });
      });
    });

    return {
      totalLessonsAll: lessonsCount,
      totalSubjectsAll: subjectsCount,
      allLessonsMap: lMap,
      allPdfsMap: pMap
    };
  }, [semesters]);

  const completedLessonIds = (progress?.completedLessonIds || []).filter(id => Boolean(allLessonsMap[id]));
  const visitedLessonIds = (progress?.visitedLessonIds || []).filter(id => Boolean(allLessonsMap[id]));
  const downloadedPdfCount = progress?.downloadedPdfs?.length ?? 0;

  // Bookmarks
  const bookmarkedLessons = (progress?.bookmarkedLessonIds || [])
    .map(id => allLessonsMap[id])
    .filter(Boolean);
  const bookmarkedPdfs = (progress?.bookmarkedPdfIds || [])
    .map(id => allPdfsMap[id])
    .filter(Boolean);
  const totalBookmarksCount = bookmarkedLessons.length + bookmarkedPdfs.length;

  // Personal Academic Notes grouped by Subject -> Lesson
  const groupedNotes = useMemo(() => {
    const rawNotes = progress?.lessonNotes || {};
    const groups: Record<string, {
      subject: Subject;
      semester: Semester;
      items: Array<{ lesson: Lesson; text: string; updatedAt: string }>;
    }> = {};

    Object.entries(rawNotes).forEach(([lessonId, entry]) => {
      const ctx = allLessonsMap[lessonId];
      if (!ctx || !entry?.text?.trim()) return;
      if (!groups[ctx.subject.id]) {
        groups[ctx.subject.id] = {
          subject: ctx.subject,
          semester: ctx.semester,
          items: []
        };
      }
      groups[ctx.subject.id].items.push({
        lesson: ctx.lesson,
        text: entry.text,
        updatedAt: entry.updatedAt
      });
    });

    return Object.values(groups).map(group => ({
      ...group,
      items: group.items.sort((a, b) => a.lesson.order - b.lesson.order)
    }));
  }, [progress?.lessonNotes, allLessonsMap]);

  const totalNotesCount = groupedNotes.reduce((acc, g) => acc + g.items.length, 0);

  // Quiz Analytics: latest + best score + <60% spotlight
  const quizAnalytics = useMemo(() => {
    const latestMap = progress?.quizScores || {};
    const bestMap = progress?.bestQuizScores || {};
    const allIds = Array.from(new Set([...Object.keys(latestMap), ...Object.keys(bestMap)]))
      .filter(id => Boolean(allLessonsMap[id]));

    const items = allIds.map(id => {
      const latest = Number(latestMap[id] ?? bestMap[id] ?? 0);
      const best = Math.max(latest, Number(bestMap[id] ?? 0));
      return {
        lessonId: id,
        ctx: allLessonsMap[id],
        latestScore: latest,
        bestScore: best,
        needsReview: latest < 60 || best < 60
      };
    });

    const reviewRecommended = items.filter(i => i.needsReview);
    const avgBest = items.length > 0
      ? Math.round(items.reduce((s, i) => s + i.bestScore, 0) / items.length)
      : 0;

    return { items, reviewRecommended, avgBest };
  }, [progress?.quizScores, progress?.bestQuizScores, allLessonsMap]);

  // Per-Semester & Per-Subject Completion Certificates
  const completedSemesters = useMemo(() => {
    return semesters
      .map(sem => {
        const lessonIds = sem.subjects.flatMap(sub => sub.lessons.map(l => l.id));
        const doneCount = lessonIds.filter(id => completedLessonIds.includes(id)).length;
        const pct = lessonIds.length > 0 ? Math.round((doneCount / lessonIds.length) * 100) : 0;
        return { sem, totalCount: lessonIds.length, doneCount, pct };
      })
      .filter(item => item.totalCount > 0);
  }, [semesters, completedLessonIds]);

  const completedSubjects = useMemo(() => {
    const list: Array<{ subject: Subject; semester: Semester; totalCount: number; doneCount: number; pct: number }> = [];
    semesters.forEach(sem => {
      sem.subjects.forEach(sub => {
        const total = sub.lessons.length;
        if (total === 0) return;
        const done = sub.lessons.filter(l => completedLessonIds.includes(l.id)).length;
        const pct = Math.round((done / total) * 100);
        list.push({ subject: sub, semester: sem, totalCount: total, doneCount: done, pct });
      });
    });
    return list;
  }, [semesters, completedLessonIds]);

  const unlockedCertificatesCount =
    completedSemesters.filter(s => s.pct >= 100).length +
    completedSubjects.filter(s => s.pct >= 100).length +
    (showMasterCertificate && totalLessonsAll > 0 && completedLessonIds.length >= totalLessonsAll ? 1 : 0);

  const completedCount = completedLessonIds.length;
  const overallProgressPercent = totalLessonsAll > 0
    ? Math.min(100, Math.round((completedCount / totalLessonsAll) * 100))
    : 0;

  const lastLessonItem = progress?.lastLessonId ? allLessonsMap[progress.lastLessonId] : null;
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : (`${guestProfile.firstName} ${guestProfile.lastName}`.trim() || 'زائر باحث');

  const handleSaveGuestProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateGuestProfile({
      firstName: guestFirstInput.trim() || 'زائر',
      lastName: guestLastInput.trim() || 'باحث',
      gender: guestGenderInput,
      trackNote: guestNoteInput.trim()
    });
    setIsEditingGuest(false);
  };

  const handleCopyAllNotes = () => {
    if (groupedNotes.length === 0) return;
    const text = groupedNotes
      .map(g => {
        const header = `=== ${g.subject.title} (${g.semester.title.split(':')[0]}) ===`;
        const body = g.items
          .map(i => `• ${i.lesson.title}:\n${i.text}`)
          .join('\n\n');
        return `${header}\n${body}`;
      })
      .join('\n\n────────────────────────\n\n');
    copyText(text, 'تم نسخ جميع مذكراتك الأكاديمية بنجاح');
  };

  return (
    <div className="py-8 sm:py-12 bg-transparent min-h-screen transition-colors">
      {/* CLEAN PRINT-ONLY SURFACE (for Notebook or Certificates) */}
      {printTarget && (
        <div className="hidden print:block p-8 bg-white text-slate-900 space-y-6" dir="rtl">
          {printTarget.kind === 'notebook' ? (
            <div className="space-y-6">
              <div className="border-b-2 border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-amber-700">ماستر الشريعة والابتكار الرقمي · كلية الشريعة والقانون أيت ملول</p>
                  <h1 className="text-2xl font-black mt-1">مذكراتي الأكاديمية ومراجعاتي الشخصية</h1>
                </div>
                <div className="text-left text-xs">
                  <p className="font-bold">الطالب(ة) / الباحث(ة): {displayName}</p>
                  <p className="font-mono text-slate-500">{new Date().toLocaleDateString('ar-MA')}</p>
                </div>
              </div>

              {groupedNotes.map(group => (
                <div key={group.subject.id} className="space-y-3 pt-2">
                  <h2 className="text-base font-extrabold bg-slate-100 px-3 py-1.5 rounded border-r-4 border-amber-500">
                    {group.subject.title} ({group.semester.title.split(':')[0]})
                  </h2>
                  {group.items.map(item => (
                    <div key={item.lesson.id} className="p-3 border border-slate-200 rounded-lg space-y-1">
                      <p className="text-xs font-bold text-slate-800">{item.lesson.title}</p>
                      <p className="text-xs leading-relaxed whitespace-pre-line text-slate-700">{item.text}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 border-4 border-double border-amber-600 rounded-2xl text-center space-y-5 max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                المملكة المغربية · جامعة ابن زهر · كلية الشريعة والقانون أيت ملول
              </p>
              <h1 className="font-serif-islamic text-3xl font-black text-slate-900">
                إفادة إتمام {printTarget.scopeLabel}
              </h1>
              <p className="text-sm text-slate-600">
                تشهد المنصة التفاعلية لماستر الشريعة والابتكار الرقمي بأن الطالب(ة) الباحث(ة):
              </p>
              <p className="text-2xl font-black text-amber-800 underline underline-offset-8 decoration-amber-400">
                {displayName}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                قد أتمّ بنجاح دراسة واستيعاب جميع محاور ودروس: <strong>{printTarget.title}</strong>
                {printTarget.subtitle ? ` (${printTarget.subtitle})` : ''}.
              </p>
              <div className="flex items-center justify-center gap-6 pt-3 text-xs font-mono text-slate-600">
                <span>الدروس المنجزة: {printTarget.completedCount} / {printTarget.totalCount}</span>
                <span>·</span>
                <span>نسبة الإنجاز: 100%</span>
                <span>·</span>
                <span>التاريخ: {new Date().toLocaleDateString('ar-MA')}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* INTERACTIVE DASHBOARD */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 ${printTarget ? 'no-print' : ''}`}>

        {/* Welcome & Identity Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#1a345e] via-[#152848] to-[#1e3c6d] text-white border border-amber-500/30 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{user ? `${user.role} في ماستر الشريعة والابتكار الرقمي` : 'لوحة متابعة الطالب والزائر'}</span>
                </div>

                {!user && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold">
                    <HardDrive className="w-3 h-3" />
                    <span>يتم حفظ تقدمك ومذكراتك محلياً على جهازك</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  مرحباً بك، {displayName}
                </h1>
                {!user && !isEditingGuest && (
                  <button
                    type="button"
                    onClick={() => {
                      setGuestFirstInput(guestProfile.firstName || 'زائر');
                      setGuestLastInput(guestProfile.lastName || 'باحث');
                      setGuestGenderInput(guestProfile.gender || 'ذكر');
                      setGuestNoteInput(guestProfile.trackNote || '');
                      setIsEditingGuest(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-amber-200 border border-white/15 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>تعديل اسمي وهدفي الدراسي</span>
                  </button>
                )}
              </div>

              {user ? (
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                  رقم التسجيل الأكاديمي: <span className="font-mono text-amber-300">{user.studentId || 'M-SDI-2026'}</span> · كلية الشريعة والقانون أيت ملول
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                  {guestProfile.trackNote
                    ? guestProfile.trackNote
                    : 'كل درس تحفظه، وملاحظة تدونها، واختبار تجتازه، يُحفظ تلقائياً في مساحتك الدراسية المحلية.'}
                </p>
              )}

              {!user && isEditingGuest && (
                <form onSubmit={handleSaveGuestProfile} className="mt-3 p-4 rounded-2xl bg-slate-950/60 border border-amber-500/30 space-y-3 max-w-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-amber-200 font-bold mb-1">الاسم الشخصي</label>
                      <input
                        type="text"
                        value={guestFirstInput}
                        onChange={e => setGuestFirstInput(e.target.value)}
                        placeholder="الاسم"
                        className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-amber-200 font-bold mb-1">الاسم العائلي</label>
                      <input
                        type="text"
                        value={guestLastInput}
                        onChange={e => setGuestLastInput(e.target.value)}
                        placeholder="النسب"
                        className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-amber-200 font-bold mb-1">الصفة</label>
                      <select
                        value={guestGenderInput}
                        onChange={e => setGuestGenderInput(e.target.value === 'أنثى' ? 'أنثى' : 'ذكر')}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="ذكر">طالب باحث</option>
                        <option value="أنثى">طالبة باحثة</option>
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-amber-200 font-bold mb-1">هدف دراسي يظهر في الإفادات والمذكرات</label>
                      <input
                        type="text"
                        value={guestNoteInput}
                        onChange={e => setGuestNoteInput(e.target.value)}
                        placeholder="مثال: مراجعة دروس الفصل الأول"
                        className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingGuest(false)}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 font-semibold cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>حفظ محلياً</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center min-w-[175px] shrink-0 w-full md:w-auto">
              <p className="text-3xl font-black text-amber-400 font-mono tabular-nums">{overallProgressPercent}%</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">
                نسبة الإنجاز ({completedCount} / {totalLessonsAll} درس)
              </p>
              <div className="w-full bg-white/10 h-2 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${overallProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          {[
            { id: 'overview' as const, label: 'نظرة عامة والتقدم', icon: Layers, badge: `${overallProgressPercent}%` },
            { id: 'bookmarks' as const, label: 'المحفوظات للمراجعة', icon: Bookmark, badge: totalBookmarksCount },
            { id: 'notes' as const, label: 'مذكراتي الأكاديمية', icon: StickyNote, badge: totalNotesCount },
            { id: 'quizzes' as const, label: 'تحليلات الاختبارات', icon: BarChart3, badge: quizAnalytics.items.length },
            { id: 'certificates' as const, label: 'إفادات الإتمام والطباعة', icon: Award, badge: unlockedCertificatesCount }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                  active ? 'bg-slate-950/15 text-slate-950' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* TAB 1: OVERVIEW                                               */}
        {/* ============================================================ */}
        {activeTab === 'overview' && (
          <div className="space-y-7">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{totalSubjectsAll}</p>
                  <p className="text-[11px] text-slate-500 font-medium">المواد المتاحة</p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{visitedLessonIds.length}</p>
                  <p className="text-[11px] text-slate-500 font-medium">دروس تمت زيارتها</p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{completedCount}</p>
                  <p className="text-[11px] text-slate-500 font-medium">الدروس المكتملة</p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{downloadedPdfCount}</p>
                  <p className="text-[11px] text-slate-500 font-medium">الوثائق المفتوحة</p>
                </div>
              </div>

              <div className="col-span-2 lg:col-span-1 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                    {quizAnalytics.items.length} {quizAnalytics.items.length > 0 && <span className="text-xs font-bold text-purple-600">({quizAnalytics.avgBest}%)</span>}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">متوسط أعلى الدرجات</p>
                </div>
              </div>
            </div>

            {lastLessonItem && (
              <div className="p-5 sm:p-6 rounded-2xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/60 dark:bg-amber-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>آخر درس تمت مشاهدته وتصفحه</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lastLessonItem.lesson.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    المقرر: {lastLessonItem.subject.title} · {lastLessonItem.subject.professor}
                  </p>
                </div>

                <button
                  onClick={() => onSelectLesson(lastLessonItem.lesson, lastLessonItem.subject)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0 cursor-pointer"
                >
                  <span>متابعة الدرس</span>
                  {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            )}

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-500" />
                  <span>نسبة التقدم حسب الفصول الدراسية</span>
                </h3>
                {!user && (
                  <div className="flex items-center gap-2">
                    {confirmReset ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            clearGuestProgress();
                            setConfirmReset(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          تأكيد المسح
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>تصفير التقدم المحلي</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {completedSemesters.map(({ sem, doneCount, totalCount, pct }) => (
                  <div key={sem.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                      <span className="truncate">{sem.title.split(':')[0]}</span>
                      <span className="font-mono text-amber-700 dark:text-amber-400">{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {doneCount} / {totalCount} درس مكتمل · {sem.subjects.length} مواد
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span>الدروس المكتملة ({completedCount})</span>
                </h3>
                <button
                  type="button"
                  onClick={onExploreSemesters}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  تصفح جميع المقررات
                </button>
              </div>

              {completedLessonIds.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs space-y-2">
                  <p>لم تحدد أياً من الدروس كمكتمل بعد.</p>
                  <p>افتح أي درس واضغط على «تحديد الدرس كمكتمل» لتحديث نسبة تقدمك مباشرة.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {completedLessonIds.map(id => {
                    const item = allLessonsMap[id];
                    if (!item) return null;
                    return (
                      <div
                        key={id}
                        onClick={() => onSelectLesson(item.lesson, item.subject)}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-amber-400 cursor-pointer transition-all flex items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                              {item.lesson.title}
                            </h4>
                          </div>
                          <p className="text-[11px] text-slate-500 pr-6 truncate">
                            {item.subject.title} · {item.subject.professor}
                          </p>
                        </div>
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-bold shrink-0">
                          مراجعة
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: BOOKMARKS                                             */}
        {/* ============================================================ */}
        {activeTab === 'bookmarks' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Saved Lessons */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookmarkCheck className="w-5 h-5 text-amber-500" />
                  <span>الدروس المحفوظة للمراجعة ({bookmarkedLessons.length})</span>
                </h3>
              </div>

              {bookmarkedLessons.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-2">
                  <p>لا توجد دروس محفوظة في قائمتك السريعة بعد.</p>
                  <p>اضغط على زر «حفظ للمراجعة» داخل أي درس لإضافته هنا.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookmarkedLessons.map(({ lesson, subject, semester }) => (
                    <div
                      key={lesson.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                    >
                      <div
                        onClick={() => onSelectLesson(lesson, subject)}
                        className="space-y-1 min-w-0 flex-1 cursor-pointer"
                      >
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-amber-600 truncate">
                          {lesson.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate">
                          {semester.title.split(':')[0]} · {subject.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectLesson(lesson, subject)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                        >
                          فتح
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmarkLesson(lesson.id)}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          title="إزالة من المحفوظات"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Saved PDFs */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-500" />
                  <span>وثائق ومراجع PDF المحفوظة ({bookmarkedPdfs.length})</span>
                </h3>
              </div>

              {bookmarkedPdfs.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-2">
                  <p>لا توجد وثائق PDF محفوظة للمراجعة لاحقاً.</p>
                  <p>استخدم زر الإشارة المرجعية بجانب أي مرجع PDF لحفظه هنا.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookmarkedPdfs.map(({ pdf, lesson, subject }) => {
                    const lastPos = progress?.pdfPositions?.[pdf.id];
                    return (
                      <div
                        key={pdf.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {pdf.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 truncate">
                            {subject.title} · {lesson.title}
                          </p>
                          {lastPos?.pageNote && (
                            <span className="inline-block text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded">
                              توقفت عند: {lastPos.pageNote}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onOpenPdf && (
                            <button
                              type="button"
                              onClick={() => onOpenPdf(pdf)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                            >
                              قراءة
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleBookmarkPdf(pdf.id)}
                            className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="إزالة من المحفوظات"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: PERSONAL ACADEMIC NOTEBOOK                            */}
        {/* ============================================================ */}
        {activeTab === 'notes' && (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <StickyNote className="w-5 h-5 text-amber-500" />
                  <span>مذكراتي الأكاديمية ({totalNotesCount} ملاحظة)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  جميع الخلاصات والفوائد التي دوّنتها داخل الدروس مرتبة حسب المادة والدرس للمراجعة قبل الامتحانات
                </p>
              </div>

              {totalNotesCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyAllNotes}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ جميع المذكرات</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerPrint({ kind: 'notebook' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>طباعة / تصدير PDF</span>
                  </button>
                </div>
              )}
            </div>

            {groupedNotes.length === 0 ? (
              <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-2">
                <p>دفتر ملاحظاتك الأكاديمية فارغ حالياً.</p>
                <p>أثناء قراءة أي درس، استخدم خانة «ملاحظاتي الأكاديمية على هذا الدرس» لتدوين خلاصاتك وحفظها هنا.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {groupedNotes.map(group => (
                  <div key={group.subject.id} className="space-y-3">
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                      <h4 className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300">
                        {group.subject.title}
                      </h4>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {group.semester.title.split(':')[0]}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {group.items.map(item => (
                        <div
                          key={item.lesson.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onSelectLesson(item.lesson, group.subject)}
                                className="text-xs font-extrabold text-slate-900 dark:text-white hover:text-amber-600 text-start cursor-pointer"
                              >
                                {item.lesson.title}
                              </button>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {new Date(item.updatedAt).toLocaleDateString('ar-MA')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/70 dark:border-slate-700/70">
                              {item.text}
                            </p>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => copyText(`${item.lesson.title} (${group.subject.title}):\n${item.text}`, 'تم نسخ الملاحظة بنجاح')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-amber-400 cursor-pointer"
                            >
                              <Copy className="w-3 h-3 text-amber-500" />
                              <span>نسخ</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectLesson(item.lesson, group.subject)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold cursor-pointer"
                            >
                              تعديل في الدرس
                            </button>
                            <button
                              type="button"
                              onClick={() => saveLessonNote(item.lesson.id, '')}
                              className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                              title="حذف الملاحظة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: QUIZ ANALYTICS & SMART RETRY                          */}
        {/* ============================================================ */}
        {activeTab === 'quizzes' && (
          <div className="space-y-6">
            {/* Recommended for review (<60%) */}
            {quizAnalytics.reviewRecommended.length > 0 && (
              <div className="p-6 rounded-2xl border border-rose-300/80 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/25 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-rose-900 dark:text-rose-200">
                      دروس يُنصح بمراجعتها ({quizAnalytics.reviewRecommended.length})
                    </h3>
                    <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                      دروس حصلت فيها على أقل من 60% في إحدى المحاولات — راجع محاورها وأعد المحاولة لرفع متوسطك
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quizAnalytics.reviewRecommended.map(item => (
                    <div
                      key={item.lessonId}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {item.ctx.lesson.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate">{item.ctx.subject.title}</p>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                            آخر نتيجة: {item.latestScore}%
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                            أعلى درجة: {item.bestScore}%
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectLesson(item.ctx.lesson, item.ctx.subject)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>مراجعة وإعادة</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Full Quiz Scoreboard */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                  <span>سجل الاختبارات التفاعلية — أعلى درجة وآخر درجة ({quizAnalytics.items.length})</span>
                </h3>
                {quizAnalytics.items.length > 0 && (
                  <span className="px-3 py-1 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 text-xs font-bold font-mono">
                    متوسط أعلى الدرجات: {quizAnalytics.avgBest}%
                  </span>
                )}
              </div>

              {quizAnalytics.items.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                  لم تجتز أي اختبار تفاعلي بعد. افتح تبويب «الاختبار التفاعلي» داخل أي درس لاختبار فهمك.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quizAnalytics.items.map(item => (
                    <div
                      key={item.lessonId}
                      onClick={() => onSelectLesson(item.ctx.lesson, item.ctx.subject)}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-amber-400 cursor-pointer transition-all flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                          {item.ctx.lesson.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate">{item.ctx.subject.title}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono">
                        <div className="text-center px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          <span className="block text-[9px] font-sans">الأعلى</span>
                          <strong>{item.bestScore}%</strong>
                        </div>
                        <div className={`text-center px-2.5 py-1 rounded-lg ${
                          item.latestScore < 60
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            : 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
                        }`}>
                          <span className="block text-[9px] font-sans">الأخيرة</span>
                          <strong>{item.latestScore}%</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: CERTIFICATES (MASTER, PER-SEMESTER, PER-SUBJECT)      */}
        {/* ============================================================ */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            {/* Master Full Certificate (controlled by Admin Settings) */}
            {showMasterCertificate && (
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        إفادة إتمام المسار الكامل للماستر
                      </h3>
                      <p className="text-xs text-slate-500">
                        تُفتح تلقائياً عند بلوغ 100% من جميع دروس المنصة ({completedCount} / {totalLessonsAll})
                      </p>
                    </div>
                  </div>

                  {overallProgressPercent >= 100 && (
                    <button
                      type="button"
                      onClick={() =>
                        triggerPrint({
                          kind: 'certificate',
                          scopeLabel: 'المسار التكويني الكامل',
                          title: 'ماستر الشريعة والابتكار الرقمي',
                          subtitle: 'الفصول الأربعة كاملة',
                          completedCount,
                          totalCount: totalLessonsAll
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>طباعة / تصدير PDF</span>
                    </button>
                  )}
                </div>

                {overallProgressPercent >= 100 ? (
                  <div className="p-5 rounded-xl border border-amber-300 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 text-center space-y-2">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-300">إفادة جاهزة للتصدير والطباعة باسم: {displayName}</p>
                    <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-mono text-xs font-bold">
                      نسبة الإنجاز: 100%
                    </span>
                  </div>
                ) : (
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${overallProgressPercent}%` }} />
                  </div>
                )}
              </div>
            )}

            {/* Per-Semester Certificates */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-500" />
                <span>إفادات الفصول الدراسية (عند إتمام 100% من الفصل)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedSemesters.map(({ sem, doneCount, totalCount, pct }) => {
                  const unlocked = pct >= 100;
                  return (
                    <div
                      key={sem.id}
                      className={`p-5 rounded-2xl border space-y-3 ${
                        unlocked
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{sem.title}</h4>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">
                            {doneCount} / {totalCount} درس مكتمل ({pct}%)
                          </p>
                        </div>
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() =>
                              triggerPrint({
                                kind: 'certificate',
                                scopeLabel: 'الفصل الدراسي',
                                title: sem.title,
                                subtitle: `${sem.subjects.length} مواد دراسية`,
                                completedCount: doneCount,
                                totalCount
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>طباعة PDF</span>
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                            قيد الإنجاز
                          </span>
                        )}
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${unlocked ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Per-Subject Certificates */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-500" />
                <span>إفادات إتمام المواد الدراسية (لكل مادة مكتملة 100%)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedSubjects.map(({ subject, semester, doneCount, totalCount, pct }) => {
                  const unlocked = pct >= 100;
                  return (
                    <div
                      key={subject.id}
                      className={`p-4 rounded-xl border space-y-2.5 flex flex-col justify-between ${
                        unlocked
                          ? 'border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                          <span>{semester.title.split(':')[0]}</span>
                          <span className="font-mono">{doneCount}/{totalCount}</span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                          {subject.title}
                        </h4>
                        <p className="text-[11px] text-slate-500">{subject.professor}</p>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${unlocked ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() =>
                              triggerPrint({
                                kind: 'certificate',
                                scopeLabel: 'المادة الدراسية',
                                title: subject.title,
                                subtitle: `${semester.title.split(':')[0]} · ${subject.professor}`,
                                completedCount: doneCount,
                                totalCount
                              })
                            }
                            className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>إصدار وطباعة الإفادة (PDF)</span>
                          </button>
                        ) : (
                          <p className="text-[10px] text-slate-400 font-medium text-center">
                            نسبة الإنجاز: {pct}% (تُفتح الإفادة عند 100%)
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {toastMsg && (
        <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-amber-500/40 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
