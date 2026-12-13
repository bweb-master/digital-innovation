import React, { useState } from 'react';
import { Semester, Lesson, Subject } from '../types';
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
  Eye
} from 'lucide-react';

interface StudentDashboardProps {
  semesters: Semester[];
  onSelectLesson: (lesson: Lesson, subject: Subject) => void;
  onExploreSemesters: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  semesters,
  onSelectLesson,
  onExploreSemesters
}) => {
  const { user, progress, guestProfile, updateGuestProfile, clearGuestProgress } = useAuth();
  const { isRtl } = useLanguage();

  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const [guestFirstInput, setGuestFirstInput] = useState(guestProfile.firstName);
  const [guestLastInput, setGuestLastInput] = useState(guestProfile.lastName);
  const [guestGenderInput, setGuestGenderInput] = useState<'ذكر' | 'أنثى'>(guestProfile.gender);
  const [guestNoteInput, setGuestNoteInput] = useState(guestProfile.trackNote || '');
  const [confirmReset, setConfirmReset] = useState(false);

  // Calculate global statistics dynamically from live curriculum + progress
  let totalLessonsAll = 0;
  let totalSubjectsAll = 0;
  const allLessonsMap: Record<string, { lesson: Lesson; subject: Subject; semester: Semester }> = {};

  semesters.forEach(sem => {
    totalSubjectsAll += sem.subjects.length;
    sem.subjects.forEach(sub => {
      totalLessonsAll += sub.lessons.length;
      sub.lessons.forEach(l => {
        allLessonsMap[l.id] = { lesson: l, subject: sub, semester: sem };
      });
    });
  });

  const completedLessonIds = (progress?.completedLessonIds || []).filter(id => Boolean(allLessonsMap[id]));
  const visitedLessonIds = (progress?.visitedLessonIds || []).filter(id => Boolean(allLessonsMap[id]));
  const downloadedPdfCount = progress?.downloadedPdfs?.length ?? 0;
  const quizEntries = Object.entries(progress?.quizScores || {}).filter(([lessonId]) => Boolean(allLessonsMap[lessonId]));
  const quizCount = quizEntries.length;
  const avgQuizScore = quizCount > 0
    ? Math.round(quizEntries.reduce((sum, [, score]) => sum + Number(score || 0), 0) / quizCount)
    : 0;

  const completedCount = completedLessonIds.length;
  const overallProgressPercent = totalLessonsAll > 0
    ? Math.min(100, Math.round((completedCount / totalLessonsAll) * 100))
    : 0;

  // Find last viewed lesson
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

  return (
    <div className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">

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
                    <span>يتم حفظ تقدمك ومعلوماتك محلياً على جهازك</span>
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
                    <span>تعديل اسمي وملاحظاتي</span>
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
                    : 'كل درس تزوره أو تكمله، وكل ملف PDF أو اختبار تنجزه، يُحتسب فوراً ويُحفظ محلياً في متصفح هذا الجهاز.'}
                </p>
              )}

              {/* Inline Guest Profile Editor */}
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
                      <label className="block text-[11px] text-amber-200 font-bold mb-1">ملاحظة أو هدف دراسي</label>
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

            {/* Quick Progress Dial */}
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

        {/* Quantitative Metric Cards */}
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
                {quizCount} {quizCount > 0 && <span className="text-xs font-bold text-purple-600">({avgQuizScore}%)</span>}
              </p>
              <p className="text-[11px] text-slate-500 font-medium">اختبارات منجزة</p>
            </div>
          </div>
        </div>

        {/* Last Activity Spotlight */}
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
                المقرر: {lastLessonItem.subject.title} · الأستاذ: {lastLessonItem.subject.professor}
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

        {/* Per-Semester Live Progress Breakdown */}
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
                    title="إعادة ضبط التقدم المحفوظ محلياً"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير التقدم المحلي</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {semesters.map(sem => {
              const semLessonIds = sem.subjects.flatMap(sub => sub.lessons.map(l => l.id));
              const semDone = semLessonIds.filter(id => completedLessonIds.includes(id)).length;
              const semTotal = semLessonIds.length;
              const semPct = semTotal > 0 ? Math.round((semDone / semTotal) * 100) : 0;
              return (
                <div key={sem.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                    <span className="truncate">{sem.title.split(':')[0]}</span>
                    <span className="font-mono text-amber-700 dark:text-amber-400">{semPct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                      style={{ width: `${semPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {semDone} / {semTotal} درس مكتمل · {sem.subjects.length} مواد
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completed Lessons List & Academic Achievement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Completed Lessons */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>الدروس المكتملة ({completedCount})</span>
              </h3>
            </div>

            {completedLessonIds.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs space-y-2">
                <p>لم تحدد أياً من الدروس كمكتمل بعد.</p>
                <p>افتح أي درس واضغط على «تحديد الدرس كمكتمل» أو أنجز الاختبار لتحديث نسبة تقدمك مباشرة.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedLessonIds.map(id => {
                  const item = allLessonsMap[id];
                  if (!item) return null;
                  return (
                    <div
                      key={id}
                      onClick={() => onSelectLesson(item.lesson, item.subject)}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400 cursor-pointer transition-all flex items-center justify-between gap-3 shadow-sm card-hover-3d"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {item.lesson.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-500 pr-6">
                          {item.subject.title} · {item.subject.professor}
                        </p>
                      </div>

                      <span className="text-xs text-amber-600 dark:text-amber-400 font-bold shrink-0">
                        مراجعة الدرس
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Quiz Results & Certificate Preview */}
          <div className="lg:col-span-5 space-y-5">
            {quizEntries.length > 0 && (
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span>نتائج الاختبارات التفاعلية ({quizCount})</span>
                </h4>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {quizEntries.map(([lessonId, score]) => {
                    const item = allLessonsMap[lessonId];
                    if (!item) return null;
                    return (
                      <div
                        key={lessonId}
                        onClick={() => onSelectLesson(item.lesson, item.subject)}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-amber-50/60 cursor-pointer transition-colors"
                      >
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {item.lesson.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-purple-800 font-mono text-xs font-bold shrink-0">
                          {score}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    إتمام المساق الأكاديمي
                  </h4>
                  <p className="text-xs text-slate-500">
                    تُفعّل عند إتمام 100% من جميع دروس الماستر
                  </p>
                </div>
              </div>

              {overallProgressPercent >= 100 ? (
                <div className="p-5 rounded-xl border border-amber-300 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 space-y-3 text-center animate-in fade-in duration-300">
                  <p className="text-[10px] text-amber-800 dark:text-amber-300 uppercase tracking-widest font-bold">
                    المملكة المغربية · جامعة ابن زهر
                  </p>
                  <h5 className="font-serif-islamic text-lg font-bold text-slate-900 dark:text-amber-200">
                    كلية الشريعة والقانون - أيت ملول
                  </h5>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    إفادة بإتمام المسار التكويني الرقمي لصاحب(ة) المسار: <strong>{displayName}</strong>
                  </p>
                  <div className="pt-2">
                    <span className="inline-block px-3 py-1 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                      نسبة الإنجاز: 100%
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-slate-800/40 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-500 mx-auto flex items-center justify-center">
                    <Award className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    المسار قيد المتابعة والإنجاز
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto">
                    أكمل جميع الدروس المتاحة لبلوغ نسبة 100% (نسبة إنجازك الحالية: {overallProgressPercent}%).
                  </p>
                </div>
              )}

              <button
                onClick={onExploreSemesters}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                متابعة دراسة المقررات
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
