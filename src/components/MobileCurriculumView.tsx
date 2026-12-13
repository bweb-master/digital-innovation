import React, { useState, useEffect } from 'react';
import { Semester, Subject, Lesson, PDFDocument, VideoItem } from '../types';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { AudioPlayerSection } from './AudioPlayerSection';
import { resolveImageUrl } from '../utils/mediaUrl';
import { getProfessorCreditLabel, hasValidResearcherName } from '../utils/shareLink';
import confetti from 'canvas-confetti';
import { 
  FileText, 
  Video, 
  UserCheck, 
  CheckCircle2, 
  Share2, 
  Sparkles, 
  BookOpen, 
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Menu,
  X
} from 'lucide-react';

interface MobileCurriculumViewProps {
  currentSemester: Semester;
  displayedSubjects: Subject[];
  contentTypeFilter: 'all' | 'audio' | 'video' | 'pdf' | 'quiz';
  progress: any;
  toggleLessonCompleted: (lessonId: string, subjectId: string) => Promise<void>;
  onOpenPdf: (pdf: PDFDocument) => void;
  onOpenVideo: (video: VideoItem) => void;
  onLessonVisit?: (lessonId: string, subjectId: string) => void;
  onNotify: (msg: string) => void;
  handleShareSubject: (e: React.MouseEvent, subject: Subject) => void;
  handleShareLesson: (e: React.MouseEvent, lesson: Lesson) => void;
  focusedSubjectId: string | null;
  setFocusedSubjectId: (id: string | null) => void;
  focusedLessonId: string | null;
  setFocusedLessonId: (id: string | null) => void;
}

export const MobileCurriculumView: React.FC<MobileCurriculumViewProps> = ({
  currentSemester,
  displayedSubjects,
  contentTypeFilter,
  progress,
  toggleLessonCompleted,
  onOpenPdf,
  onOpenVideo,
  onLessonVisit,
  onNotify,
  handleShareSubject,
  handleShareLesson,
  focusedSubjectId,
  setFocusedSubjectId,
  focusedLessonId,
  setFocusedLessonId
}) => {
  const [activeLessonTabs, setActiveLessonTabs] = useState<Record<string, 'text' | 'audio' | 'video' | 'pdf' | 'quiz'>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<string, number>>>({});
  const [quizSubmittedMap, setQuizSubmittedMap] = useState<Record<string, boolean>>({});
  const [showMobileLessonMenu, setShowMobileLessonMenu] = useState(false);

  const focusedSubject = focusedSubjectId 
    ? currentSemester.subjects.find(s => s.id === focusedSubjectId) || null 
    : null;

  const focusedLesson = (focusedSubject && focusedLessonId)
    ? focusedSubject.lessons.find(l => l.id === focusedLessonId) || null
    : null;

  useEffect(() => {
    setShowMobileLessonMenu(false);
    if (focusedLesson?.id && focusedSubject?.id && onLessonVisit) {
      onLessonVisit(focusedLesson.id, focusedSubject.id);
    }
  }, [focusedLesson?.id, focusedSubject?.id, onLessonVisit]);

  const handleAnswerSelect = (lessonId: string, questionId: string, optionIdx: number) => {
    setQuizAnswers(prev => ({
      ...prev,
      [lessonId]: {
        ...(prev[lessonId] || {}),
        [questionId]: optionIdx
      }
    }));
  };

  const setLessonTab = (lessonId: string, tab: 'text' | 'audio' | 'video' | 'pdf' | 'quiz') => {
    setActiveLessonTabs(prev => ({
      ...prev,
      [lessonId]: tab
    }));
  };

  /* ========================================================================= */
  /* CASE A: FOCUSED LESSON (وضع ملء الشاشة للدرس مع زر تنقل مجمّع في الزاوية)   */
  /* ========================================================================= */
  if (focusedLesson && focusedSubject) {
    const currentTab = activeLessonTabs[focusedLesson.id] || 'text';
    const isCompleted = Boolean(progress?.completedLessonIds?.includes(focusedLesson.id));
    const currentIndex = focusedSubject.lessons.findIndex(l => l.id === focusedLesson.id);
    const prevLesson = currentIndex > 0 ? focusedSubject.lessons[currentIndex - 1] : null;
    const nextLesson = currentIndex < focusedSubject.lessons.length - 1 ? focusedSubject.lessons[currentIndex + 1] : null;

    const lessonNavTabs = [
      { key: 'text' as const, label: '📝 الملخص النصي' },
      { key: 'audio' as const, label: `🎧 صوتي (${focusedLesson.audios?.length || 0})` },
      { key: 'video' as const, label: `🎥 مرئي (${focusedLesson.videos?.length || 0})` },
      { key: 'pdf' as const, label: `📑 مراجع PDF (${focusedLesson.pdfs?.length || 0})` },
      { key: 'quiz' as const, label: `❓ الاختبار (${focusedLesson.quiz?.length || 0})` }
    ];

    return (
      <div className="fixed inset-0 z-50 bg-[#faf8f5] overflow-y-auto px-4 pt-5 pb-24">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Minimal Distraction-Free Lesson Header */}
          <div className="space-y-1.5 border-b border-stone-200/80 pb-3.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-amber-800 truncate">{focusedSubject.title}</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-900 font-black font-mono shrink-0">
                المحور {focusedLesson.order} / {focusedSubject.lessons.length}
              </span>
            </div>

            <h3 className="text-lg font-black text-slate-900 leading-snug">
              {focusedLesson.title}
            </h3>
            {focusedLesson.titleEn && (
              <p className="text-xs text-slate-500 font-sans">{focusedLesson.titleEn}</p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px] text-slate-600">
              {hasValidResearcherName(focusedLesson.researcherStudent) && (
                <>
                  <span className="flex items-center gap-1 font-semibold text-amber-800">
                    <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>إعداد: {focusedLesson.researcherStudent}</span>
                  </span>
                  <span className="text-slate-400">·</span>
                </>
              )}
              <span>
                {getProfessorCreditLabel(focusedSubject.professor, focusedSubject.professorTitle)}{' '}
                {focusedSubject.professor}
              </span>
            </div>
          </div>

          {/* Active Lesson Content */}
          <div className="space-y-4">
            {/* TAB 1: TEXT SUMMARY */}
            {currentTab === 'text' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs text-slate-700 leading-relaxed space-y-2">
                  <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>تأصيل ومحاور المحاضرة</span>
                  </h4>
                  <p>{focusedLesson.summary || 'ملخص شامل يجمع بين الأحكام الشرعية والتطبيقات الرقمية المعاصرة.'}</p>
                </div>
              </div>
            )}

            {/* TAB 2: AUDIOS */}
            {currentTab === 'audio' && (
              <div className="space-y-3">
                {focusedLesson.audios && focusedLesson.audios.length > 0 ? (
                  <AudioPlayerSection
                    audios={focusedLesson.audios}
                    defaultSpeaker={focusedSubject.professor}
                    lessonTitle={focusedLesson.title}
                    canEdit={false}
                    mobileNavigationItems={lessonNavTabs.map(t => ({
                      id: t.key,
                      label: t.label,
                      active: currentTab === t.key,
                      onClick: () => setLessonTab(focusedLesson.id, t.key)
                    }))}
                    onExitMobileAudio={() => setLessonTab(focusedLesson.id, 'text')}
                  />
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">
                    لا توجد محاضرات صوتية مسجلة لهذا الدرس حالياً.
                  </p>
                )}
              </div>
            )}

            {/* TAB 3: VIDEOS */}
            {currentTab === 'video' && (
              <div className="space-y-2.5">
                {focusedLesson.videos && focusedLesson.videos.length > 0 ? (
                  focusedLesson.videos.map(vid => (
                    <div
                      key={vid.id}
                      onClick={() => onOpenVideo(vid)}
                      className="p-3 rounded-xl bg-white border border-stone-200 hover:border-amber-400 cursor-pointer flex items-center justify-between gap-2.5 transition-colors shadow-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 shrink-0">
                          <Video className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{vid.title}</p>
                          <p className="text-[10px] text-slate-500">{vid.duration || '05:00'}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-amber-900 bg-amber-400/90 px-2.5 py-1 rounded-lg shrink-0">
                        تشغيل ◀
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">
                    لا توجد محاضرات مرئية مسجلة لهذا الدرس حالياً.
                  </p>
                )}
              </div>
            )}

            {/* TAB 4: PDF (NO DOWNLOAD BUTTONS - ONLY IN-APP READING) */}
            {currentTab === 'pdf' && (
              <div className="space-y-2.5">
                {focusedLesson.pdfs && focusedLesson.pdfs.length > 0 ? (
                  focusedLesson.pdfs.map(pdf => (
                    <div
                      key={pdf.id}
                      className="p-3.5 rounded-xl bg-white border border-stone-200 flex items-center justify-between gap-2.5 shadow-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{pdf.title}</p>
                          <p className="text-[10px] text-slate-500">{pdf.size || 'PDF'} {pdf.pageCount ? `· ${pdf.pageCount} صفحة` : ''}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPdf(pdf)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>قراءة المرجع</span>
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">
                    لا توجد وثائق ومذكرات PDF مرفوعة لهذا الدرس.
                  </p>
                )}
              </div>
            )}

            {/* TAB 5: QUIZ */}
            {currentTab === 'quiz' && (
              <div className="space-y-3">
                {focusedLesson.quiz && focusedLesson.quiz.length > 0 ? (
                  <div className="space-y-3">
                    {focusedLesson.quiz.map((q, qIdx) => {
                      const selectedAnswer = quizAnswers[focusedLesson.id]?.[q.id];
                      const isSubmitted = Boolean(quizSubmittedMap[focusedLesson.id]);

                      return (
                        <div key={q.id} className="p-3.5 rounded-xl bg-white border border-stone-200 space-y-2 shadow-xs">
                          <p className="text-xs font-bold text-slate-900">
                            {qIdx + 1}. {q.question}
                          </p>
                          <div className="space-y-1.5">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = selectedAnswer === optIdx;
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={isSubmitted}
                                  onClick={() => handleAnswerSelect(focusedLesson.id, q.id, optIdx)}
                                  className={`w-full text-start p-2 rounded-lg text-xs font-medium transition-colors ${
                                    isSelected
                                      ? 'bg-amber-500 text-slate-950 font-bold'
                                      : 'bg-stone-50 border border-stone-200 text-slate-700'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">
                    لا توجد أسئلة اختبار مضافة لهذا الدرس.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Consolidated Corner Floating Menu Button & Navigation Drawer */}
        {(currentTab !== 'audio' || !(focusedLesson.audios && focusedLesson.audios.length > 0)) && (
          <>
            {showMobileLessonMenu && (
              <>
                <div
                  className="fixed inset-0 z-[58] bg-slate-950/50 backdrop-blur-xs"
                  onClick={() => setShowMobileLessonMenu(false)}
                />
                <div className="fixed bottom-20 left-4 right-4 max-w-sm z-[60] bg-white border border-stone-200 rounded-3xl shadow-2xl p-4 space-y-3 animate-in slide-in-from-bottom-4 duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                    <span className="text-xs font-extrabold text-slate-900 truncate max-w-[230px]">
                      {focusedLesson.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMobileLessonMenu(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Section Switcher */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {lessonNavTabs.map(t => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          setLessonTab(focusedLesson.id, t.key);
                          setShowMobileLessonMenu(false);
                        }}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-bold text-start transition-colors cursor-pointer ${
                          currentTab === t.key
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-stone-100 text-slate-700'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Actions: Complete + Share */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleLessonCompleted(focusedLesson.id, focusedSubject.id);
                        if (!isCompleted) {
                          confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
                          onNotify(`تهانينا! أتممت بنجاح درس "${focusedLesson.title}"`);
                        }
                        setShowMobileLessonMenu(false);
                      }}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-500/30'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{isCompleted ? 'مكتمل بنجاح' : 'تحديد كمكتمل'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        setShowMobileLessonMenu(false);
                        handleShareLesson(e, focusedLesson);
                      }}
                      className="px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-500/30 text-amber-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>مشاركة الدرس</span>
                    </button>
                  </div>

                  {/* Prev / Next */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={!prevLesson}
                      onClick={() => {
                        if (prevLesson) {
                          setShowMobileLessonMenu(false);
                          setFocusedLessonId(prevLesson.id);
                        }
                      }}
                      className="px-2.5 py-2 rounded-xl bg-stone-100 disabled:opacity-40 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>الدرس السابق</span>
                    </button>

                    <button
                      type="button"
                      disabled={!nextLesson}
                      onClick={() => {
                        if (nextLesson) {
                          setShowMobileLessonMenu(false);
                          setFocusedLessonId(nextLesson.id);
                        }
                      }}
                      className="px-2.5 py-2 rounded-xl bg-amber-500 disabled:opacity-40 text-slate-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>الدرس التالي</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Back to Subject */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileLessonMenu(false);
                      setFocusedLessonId(null);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-amber-400 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4 shrink-0" />
                    <span className="truncate">العودة لمحاور: {focusedSubject.title}</span>
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowMobileLessonMenu(prev => !prev)}
              className="fixed bottom-4 left-4 z-[61] w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 shadow-2xl border border-amber-500/40 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              title="قائمة التنقل والخيارات"
            >
              {showMobileLessonMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>
    );
  }

  /* ========================================================================= */
  /* CASE B: FOCUSED SUBJECT (عرض المادة وحدها حصرياً مع محاورها)               */
  /* ========================================================================= */
  if (focusedSubject) {
    const totalLessons = focusedSubject.lessons.length;
    const completedCount = focusedSubject.lessons.filter(l => progress?.completedLessonIds?.includes(l.id)).length;
    const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return (
      <div className="space-y-4">
        {/* Back to All Subjects Button */}
        <button
          type="button"
          onClick={() => {
            setFocusedSubjectId(null);
            setFocusedLessonId(null);
            window.scrollTo({ top: 220, behavior: 'smooth' });
          }}
          className="w-full py-2.5 px-3.5 rounded-2xl bg-white border border-stone-200 hover:border-amber-400 text-slate-800 font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2 truncate">
            <ArrowRight className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate">العودة إلى جميع مواد: {currentSemester.title.split(':')[0]}</span>
          </div>
          <span className="text-[10px] text-amber-800 bg-amber-500/15 px-2 py-0.5 rounded-full font-mono shrink-0">
            {focusedSubject.code}
          </span>
        </button>

        {/* Subject Overview Card */}
        <div className="rounded-2xl border border-stone-200/90 bg-white shadow-xs overflow-hidden p-4 space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-200 bg-stone-100 relative">
              {focusedSubject.image ? (
                <img src={resolveImageUrl(focusedSubject.image)} alt={focusedSubject.title} className="w-full h-full object-cover" />
              ) : (
                <IslamicTechThumbnail code={focusedSubject.code} title={focusedSubject.title} index={0} size="sm" />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold font-mono text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                  {focusedSubject.code}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleShareSubject(e, focusedSubject)}
                  className="p-1 rounded-md text-slate-400 hover:text-amber-700 hover:bg-stone-100 transition-colors cursor-pointer"
                  title="مشاركة رابط المادة"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">
                {focusedSubject.title}
              </h3>

              <p className="text-[11px] text-amber-800 font-semibold truncate flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-amber-600 shrink-0" />
                <span>{focusedSubject.professor}</span>
              </p>
            </div>
          </div>

          {focusedSubject.description && (
            <p className="text-xs text-slate-600 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-150">
              {focusedSubject.description}
            </p>
          )}

          {/* Subject Progress */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>نسبة الإنجاز في المادة:</span>
              <span className="text-emerald-700 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Lessons of this Subject List */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-slate-700 px-1">
            محاور ودروس المادة ({focusedSubject.lessons.length} محاور):
          </h4>

          {focusedSubject.lessons.map(lesson => {
            const isCompleted = Boolean(progress?.completedLessonIds?.includes(lesson.id));
            return (
              <div
                key={lesson.id}
                onClick={() => {
                  setFocusedLessonId(lesson.id);
                  window.scrollTo({ top: 220, behavior: 'smooth' });
                }}
                className="p-3.5 rounded-2xl bg-white border border-stone-200 hover:border-amber-400 shadow-xs flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-98"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-800 font-mono text-xs font-black flex items-center justify-center shrink-0 border border-amber-200">
                    {lesson.order}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h5 className="text-xs font-bold text-slate-900 truncate">
                        {lesson.title}
                      </h5>
                      {isCompleted && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                    </div>
                    {hasValidResearcherName(lesson.researcherStudent) && (
                      <p className="text-[10px] text-slate-500 truncate">
                        إعداد: {lesson.researcherStudent}
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-[10px] font-bold text-amber-900 bg-amber-400/90 px-2.5 py-1 rounded-xl shrink-0 flex items-center gap-1">
                  <span>دخول</span>
                  <ArrowLeft className="w-3 h-3" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ========================================================================= */
  /* CASE C: ALL SUBJECTS OF CURRENT SEMESTER OVERVIEW                         */
  /* ========================================================================= */
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          قائمة المواد ({displayedSubjects.length} مواد)
        </h3>
        <span className="text-[11px] text-amber-700 font-bold">
          انقر على المادة لعرضها وحدها
        </span>
      </div>

      {displayedSubjects.map((subject, sIdx) => {
        const totalLessons = subject.lessons.length;
        const completedCount = subject.lessons.filter(l => progress?.completedLessonIds?.includes(l.id)).length;
        const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        return (
          <div
            key={subject.id}
            onClick={() => {
              setFocusedSubjectId(subject.id);
              setFocusedLessonId(null);
              window.scrollTo({ top: 220, behavior: 'smooth' });
            }}
            className="rounded-2xl border border-stone-200/90 bg-white shadow-xs overflow-hidden transition-all hover:border-amber-400 cursor-pointer p-3.5 space-y-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-200 bg-stone-100 relative">
                {subject.image ? (
                  <img src={resolveImageUrl(subject.image)} alt={subject.title} className="w-full h-full object-cover" />
                ) : (
                  <IslamicTechThumbnail code={subject.code} title={subject.title} index={sIdx} size="sm" />
                )}
                <span className="absolute bottom-1 right-1 text-[9px] font-mono font-bold text-amber-900 bg-amber-100/90 px-1 rounded">
                  {subject.code}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate leading-snug">
                    {subject.title}
                  </h4>
                  <button
                    type="button"
                    onClick={(e) => handleShareSubject(e, subject)}
                    className="p-1 rounded-md text-slate-400 hover:text-amber-700 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
                    title="مشاركة رابط المادة"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-amber-800 font-semibold truncate flex items-center gap-1">
                  <UserCheck className="w-3 h-3 text-amber-600 shrink-0" />
                  <span>{subject.professor}</span>
                </p>

                <div className="flex items-center gap-2 pt-0.5 text-[10px] text-slate-500">
                  <span>{totalLessons} دروس</span>
                  <span>·</span>
                  <span className="text-emerald-700 font-bold">{progressPercent}% مكتمل</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <span className="text-[10px] text-slate-400">
                كلية الشريعة والقانون · أيت ملول
              </span>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-500/15 px-3 py-1 rounded-xl flex items-center gap-1">
                <span>دخول وتصفح المادة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
