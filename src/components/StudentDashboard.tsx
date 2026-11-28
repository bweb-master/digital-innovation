import React from 'react';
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
  Sparkles,
  BarChart3,
  Calendar,
  Layers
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
  const { user, progress } = useAuth();
  const { isRtl } = useLanguage();

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-4">
        <GraduationCap className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold">يرجى تسجيل الدخول للوصول إلى لوحة تحكم الطالب</h2>
        <p className="text-xs text-slate-500">سجل الدخول لمتابعة نسبة التقدم، والدروس المكتملة، وشهادات الإنجاز.</p>
      </div>
    );
  }

  // Calculate global statistics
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

  const completedLessonIds = progress?.completedLessonIds || [];
  const completedCount = completedLessonIds.length;
  const overallProgressPercent = totalLessonsAll > 0 
    ? Math.round((completedCount / totalLessonsAll) * 100) 
    : 0;

  // Find last viewed lesson
  const lastLessonItem = progress?.lastLessonId ? allLessonsMap[progress.lastLessonId] : null;

  return (
    <div className="py-12 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Welcome Banner */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-[#1a345e] via-[#152848] to-[#1e3c6d] text-white border border-amber-500/30 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>طالب باحث في ماستر الشريعة والابتكار الرقمي</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                مرحباً بك، {user.firstName} {user.lastName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                رقم التسجيل الأكاديمي: <span className="font-mono text-amber-300">{user.studentId || 'M-SDI-2026-44'}</span> · كلية الشريعة والقانون أيت ملول
              </p>
            </div>

            {/* Quick Progress Dial */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center min-w-[160px] shrink-0">
              <p className="text-3xl font-black text-amber-400 font-mono tabular-nums">{overallProgressPercent}%</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">نسبة الإنجاز الإجمالية</p>
              <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-amber-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${overallProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4 Quantitative Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{totalSubjectsAll}</p>
              <p className="text-xs text-slate-500 font-medium">المواد المسجلة</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{completedCount}</p>
              <p className="text-xs text-slate-500 font-medium">الدروس المكتملة</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">{progress?.downloadedPdfs.length || 3}</p>
              <p className="text-xs text-slate-500 font-medium">الملفات المحملة</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                {Object.keys(progress?.quizScores || {}).length}
              </p>
              <p className="text-xs text-slate-500 font-medium">اختبارات منجزة</p>
            </div>
          </div>
        </div>

        {/* Last Activity Spotlight */}
        {lastLessonItem && (
          <div className="p-6 rounded-2xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
            >
              <span>متابعة الدرس</span>
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* Completed Lessons List & Subject Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Completed Lessons */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>الدروس المكتملة حديثاً ({completedCount})</span>
              </h3>
            </div>

            {completedLessonIds.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                لم تكمل أياً من الدروس بعد. ابدأ الآن بتصفح الفصول الدراسية وحل الاختبارات!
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

          {/* Right Column: Academic Achievement & Certificate Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    شهادة إتمام المساق الأكاديمي
                  </h4>
                  <p className="text-xs text-slate-500">
                    تصدر عند إتمام 100% من جميع فصول ووحدات الماستر
                  </p>
                </div>
              </div>

              {/* Certificate Mockup Visual - Only shown when 100% completed */}
              {overallProgressPercent >= 100 ? (
                <div className="p-5 rounded-xl border border-amber-300 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 space-y-3 text-center animate-in fade-in duration-300">
                  <p className="text-[10px] text-amber-800 dark:text-amber-300 uppercase tracking-widest font-bold">
                    المملكة المغربية · جامعة ابن زهر
                  </p>
                  <h5 className="font-serif-islamic text-lg font-bold text-slate-900 dark:text-amber-200">
                    كلية الشريعة والقانون - أيت ملول
                  </h5>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    يشهد منسق ماستر الشريعة والابتكار الرقمي بأن الطالب(ة): <strong>{user.firstName} {user.lastName}</strong>
                  </p>
                  <div className="pt-2">
                    <span className="inline-block px-3 py-1 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                      حالة الشهادة: جاهزة ومعتمدة رسمياً (إنجاز 100%)
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-slate-800/40 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-500 mx-auto flex items-center justify-center">
                    <Award className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    الشهادة قيد الإنجاز والتكوين
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto">
                    لا يتم إظهار الشهادة إلا عند إتمام الفصول كاملاً بجميع الدروس والوحدات بنسبة 100% (نسبة إنجازك الحالية: {overallProgressPercent}%).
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
