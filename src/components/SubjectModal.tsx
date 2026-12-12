import React from 'react';
import { Subject, Lesson } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  BookOpen, 
  FileText, 
  Video, 
  UserCheck, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight,
  Clock,
  Award,
  Layers
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getProfessorCreditLabel, hasValidResearcherName } from '../utils/shareLink';

interface SubjectModalProps {
  subject: Subject | null;
  onClose: () => void;
  onSelectLesson: (lesson: Lesson) => void;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({
  subject,
  onClose,
  onSelectLesson
}) => {
  const { progress } = useAuth();
  const { isRtl } = useLanguage();

  if (!subject) return null;

  // Calculate statistics
  const totalLessons = subject.lessons.length;
  let totalPdfs = 0;
  let totalVideos = 0;
  let completedCount = 0;

  subject.lessons.forEach(l => {
    totalPdfs += l.pdfs.length;
    totalVideos += l.videos.length;
    if (progress?.completedLessonIds.includes(l.id)) {
      completedCount++;
    }
  });

  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header with Background Pattern & Image */}
        <div className="relative p-6 sm:p-8 bg-slate-950 text-white overflow-hidden shrink-0 border-b border-amber-900/40">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-2xl" />

          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
              <span>رمز المقرر: {subject.code}</span>
              {subject.credits && (
                <>
                  <span className="text-amber-500/40">·</span>
                  <span>{subject.credits} أرصدة أكاديمية</span>
                </>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {subject.title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {subject.description}
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-amber-200">
              <UserCheck className="w-4 h-4 text-amber-400" />
              <span>
                {getProfessorCreditLabel(subject.professor, subject.professorTitle)}{' '}
                <strong className="text-white">{subject.professor}</strong>
              </span>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-6 pt-4 border-t border-slate-800 grid grid-cols-4 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <p className="text-lg font-black text-amber-400 font-mono tabular-nums">{totalLessons}</p>
              <p className="text-[11px] text-slate-300">دروس المقرّر</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <p className="text-lg font-black text-emerald-400 font-mono tabular-nums">{totalPdfs}</p>
              <p className="text-[11px] text-slate-300">ملفات PDF</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <p className="text-lg font-black text-rose-400 font-mono tabular-nums">{totalVideos}</p>
              <p className="text-[11px] text-slate-300">فيديوهات مدمجة</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <p className="text-lg font-black text-sky-400 font-mono tabular-nums">{progressPercent}%</p>
              <p className="text-[11px] text-slate-300">نسبة إنجازك</p>
            </div>
          </div>
        </div>

        {/* Lessons List Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              محاور ودروس المادة الدراسية ({totalLessons} دروس)
            </h3>
            <span className="text-xs text-slate-500">
              اضغط على أي درس لعرض المحتوى النصي والوثائق والفيديوهات
            </span>
          </div>

          <div className="space-y-3">
            {subject.lessons.map(lesson => {
              const isComp = progress?.completedLessonIds.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  onClick={() => onSelectLesson(lesson)}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-amber-400/60 hover:shadow-md cursor-pointer transition-all flex items-center justify-between gap-4 card-hover-3d group"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center shrink-0 font-mono">
                      {lesson.order}
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {lesson.title}
                        </h4>
                        {isComp && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>مكتمل</span>
                          </span>
                        )}
                      </div>

                      {hasValidResearcherName(lesson.researcherStudent) && (
                        <p className="text-xs text-slate-500">
                          إعداد: <strong className="text-slate-700 dark:text-slate-300">{lesson.researcherStudent}</strong>
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                        {lesson.durationMinutes && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500" />
                            <span>{lesson.durationMinutes} دقيقة</span>
                          </span>
                        )}
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3 text-emerald-500" />
                          <span>{lesson.pdfs.length} وثيقة PDF</span>
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Video className="w-3 h-3 text-rose-500" />
                          <span>{lesson.videos.length} فيديو</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1 shrink-0">
                    <span>فتح الدرس</span>
                    {isRtl ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <span>ماستر الشريعة والابتكار الرقمي - كلية الشريعة والقانون أيت ملول</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition-colors"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
