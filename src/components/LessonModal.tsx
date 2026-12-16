import React, { useState, useEffect } from 'react';
import { Lesson, Subject, PDFDocument, VideoItem, LessonComment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import confetti from 'canvas-confetti';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { getVideoThumbnailUrl } from '../utils/mediaUrl';
import {
  X,
  BookOpen,
  FileText,
  Video,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Play,
  Send,
  Star,
  Quote,
  RefreshCw,
  Award,
  Layers,
  UserCheck,
  Copy,
  Check
} from 'lucide-react';

interface LessonModalProps {
  lesson: Lesson | null;
  subject: Subject | null;
  onClose: () => void;
  onOpenPdf: (pdf: PDFDocument) => void;
  onOpenVideo: (video: VideoItem) => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  lesson,
  subject,
  onClose,
  onOpenPdf,
  onOpenVideo
}) => {
  const { user, progress, toggleLessonCompleted, submitQuizScore, getAuthHeaders } = useAuth();
  const { t, isRtl } = useLanguage();

  const [activeTab, setActiveTab] = useState<'content' | 'pdfs' | 'videos' | 'quiz' | 'ai' | 'discussions'>('content');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // AI Assistant state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Comments state
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState<string | null>(null);

  const handleCopyMediaLink = async (key: string, val: string) => {
    if (!val?.trim()) return;
    try {
      await navigator.clipboard.writeText(val.trim());
      setCopiedLinkKey(key);
      setTimeout(() => setCopiedLinkKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const isCompleted = lesson && progress?.completedLessonIds.includes(lesson.id);

  // Initialize open accordions
  useEffect(() => {
    if (lesson?.sections) {
      const initial: Record<string, boolean> = {};
      lesson.sections.forEach((sec, idx) => {
        initial[sec.id] = idx === 0; // First section open by default
      });
      setOpenSections(initial);
    }
  }, [lesson?.id]);

  // Fetch comments & AI pre-population
  useEffect(() => {
    if (!lesson) return;

    fetch(`/api/lessons/${lesson.id}/comments`)
      .then(res => res.json())
      .then(data => {
        if (data.comments) setComments(data.comments);
      })
      .catch(() => {});

    // Set welcome AI message tailored to this specific lesson
    setAiMessages([
      {
        role: 'assistant',
        text: `السلام عليكم ورحمة الله وبركاته، مرحباً بك يا ${user?.firstName || 'طالب العلم'}. أنا المساعد الأكاديمي الذكي المخصص لدرس "${lesson.title}". يمكنك سؤالي عن التأصيل الفقهي، أو القواعد الأصولية، أو الربط بالخوارزميات والذكاء الاصطناعي.`
      }
    ]);
  }, [lesson?.id, user?.firstName]);

  if (!lesson || !subject) return null;

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleComplete = async () => {
    await toggleLessonCompleted(lesson.id, subject.id);
    if (!isCompleted) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    }
  };

  // Quiz submission
  const handleAnswerSelect = (questionId: string, optionIdx: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleQuizSubmit = async () => {
    if (!lesson.quiz || lesson.quiz.length === 0) return;

    let correctCount = 0;
    lesson.quiz.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / lesson.quiz.length) * 100);
    setQuizScore(scorePercentage);
    setQuizSubmitted(true);
    await submitQuizScore(lesson.id, scorePercentage);

    if (scorePercentage >= 60) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  // AI Tutor Ask
  const handleAskAI = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!aiQuestion.trim() || aiLoading) return;

    const query = aiQuestion.trim();
    setAiMessages(prev => [...prev, { role: 'user', text: query }]);
    setAiQuestion('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          contextLessonTitle: lesson.title,
          contextSubjectTitle: subject.title
        })
      });
      const data = await res.json();
      setAiMessages(prev => [...prev, { role: 'assistant', text: data.answer }]);
    } catch {
      setAiMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: 'عذراً، حدث خطأ مؤقت في الاتصال بالمساعد الذكي. يرجى إعادة المحاولة بعد لحظات.'
        }
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // AI Summarize
  const handleGenerateSummary = async () => {
    if (summaryLoading) return;
    setSummaryLoading(true);

    const fullContent = lesson.sections.map(s => `${s.title}: ${s.body}`).join('\n\n');

    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          lessonContent: fullContent
        })
      });
      const data = await res.json();
      setAiSummary(data.summary);
    } catch {
      setAiSummary('تعذر توليد الملخص الآلي حالياً. يرجى المحاولة لاحقاً.');
    } finally {
      setSummaryLoading(false);
    }
  };

  // Add Comment
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || commentSubmitting) return;

    setCommentSubmitting(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: user?.id,
          userName: user ? `${user.firstName} ${user.lastName}` : 'طالب باحث',
          userRole: user?.role || 'طالب',
          content: newComment.trim(),
          rating: commentRating
        })
      });
      if (res.ok) {
        const data = await res.json();
        setComments(prev => [data.comment, ...prev]);
        setNewComment('');
      }
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Top Header Bar */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
              <span>{subject.title}</span>
              <span>·</span>
              <span>الدرس {lesson.order}</span>
              {lesson.durationMinutes && (
                <>
                  <span>·</span>
                  <span>{lesson.durationMinutes} دقيقة</span>
                </>
              )}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              {lesson.title}
            </h2>
            {lesson.researcherStudent && (
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>إعداد الباحث(ة): <strong className="text-white">{lesson.researcherStudent}</strong></span>
                <span className="text-slate-500">|</span>
                <span>إشراف: <strong className="text-amber-300">{subject.professor}</strong></span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleComplete}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isCompleted
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{isCompleted ? 'مكتمل بنجاح' : 'تحديد كمكتمل'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Controls (Interactive Filter Bar) */}
        <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('content')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'content'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>المحتوى النصي الأكاديمي</span>
          </button>

          <button
            onClick={() => setActiveTab('pdfs')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'pdfs'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>ملفات PDF ({lesson.pdfs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'videos'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>المحاضرات المرئية ({lesson.videos.length})</span>
          </button>

          {lesson.quiz && lesson.quiz.length > 0 && (
            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'quiz'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>الاختبار التفاعلي ({lesson.quiz.length} أسئلة)</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'ai'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>المساعد الذكي والملخص</span>
          </button>

          <button
            onClick={() => setActiveTab('discussions')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'discussions'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>المناقشات والتقييم ({comments.length})</span>
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB 1: ACCORDION CONTENT */}
          {activeTab === 'content' && (
            <div className="space-y-5 max-w-4xl mx-auto">
              {lesson.summary && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                    خلاصة المحور الدراسي
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>
              )}

              {/* Accordions */}
              <div className="space-y-3">
                {lesson.sections.map((section, idx) => {
                  const isOpen = openSections[section.id];
                  return (
                    <div 
                      key={section.id} 
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden"
                    >
                      <button
                        onClick={() => toggleSection(section.id)}
                        className="w-full flex items-center justify-between p-4 text-start bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center font-mono">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {section.title}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-5 border-t border-slate-100 dark:border-slate-800 text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-4">
                          
                          {/* Text Body */}
                          <p>{section.body}</p>

                          {/* Table Data */}
                          {section.type === 'table' && section.tableData && (
                            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                              <table className="w-full text-right text-xs">
                                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                                  <tr>
                                    {section.tableData.headers.map((h, hIdx) => (
                                      <th key={hIdx} className="p-3 border-b border-slate-200 dark:border-slate-700">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                  {section.tableData.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="p-3">
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Scholarly Quote */}
                          {section.type === 'quote' && (
                            <blockquote className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-300/40 dark:border-amber-900/40 italic font-serif-islamic text-base text-slate-800 dark:text-amber-200">
                              <div className="flex items-start gap-2">
                                <Quote className="w-5 h-5 text-amber-500 shrink-0 mt-1" />
                                <div>
                                  <p className="leading-relaxed">"{section.body}"</p>
                                  {section.quoteAuthor && (
                                    <footer className="mt-2 text-xs font-sans not-italic text-amber-700 dark:text-amber-400 font-semibold">
                                      — {section.quoteAuthor}
                                    </footer>
                                  )}
                                </div>
                              </div>
                            </blockquote>
                          )}

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: PDFS */}
          {activeTab === 'pdfs' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  الملفات والوثائق الملحقة بالدرس
                </h3>
                <span className="text-xs text-slate-500">
                  تصفح الوثائق داخل المنصة بنقرة واحدة
                </span>
              </div>

              {lesson.pdfs.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  لا توجد ملفات PDF مضافة لهذا الدرس حتى الآن.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lesson.pdfs.map(pdf => (
                    <div 
                      key={pdf.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 shadow-sm flex flex-col justify-between space-y-4 hover:border-amber-400/50 transition-all card-hover-3d"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {pdf.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {pdf.author ? `الباحث: ${pdf.author}` : 'وثيقة مرجعية'} · {pdf.size || '3.1 MB'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => onOpenPdf(pdf)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>عرض داخل المنصة</span>
                        </button>

                        <a
                          href={pdf.fileUrl}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>تحميل</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VIDEOS */}
          {activeTab === 'videos' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  المحاضرات والشروح المرئية المدمجة
                </h3>
                <span className="text-xs text-slate-500">
                  تشغيل فوري عبر مشغل يوتيوب المدمج داخل المنصة
                </span>
              </div>

              {lesson.videos.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  لا توجد فيديوهات مضافة لهذا الدرس حالياً.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {lesson.videos.map((video, vIdx) => {
                    const thumbUrl = getVideoThumbnailUrl(video.youtubeUrl, video.thumbnail);
                    return (
                    <div 
                      key={video.id}
                      onClick={() => onOpenVideo(video)}
                      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:border-amber-400/60 cursor-pointer transition-all card-hover-3d flex flex-col justify-between"
                    >
                      {/* Video Thumbnail */}
                      <div className="relative aspect-video bg-slate-800 overflow-hidden flex items-center justify-center">
                        <IslamicTechThumbnail
                          imageUrl={thumbUrl}
                          title={video.title}
                          code="VIDEO"
                          index={vIdx}
                          size="sm"
                        />
                        <div className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/15 transition-colors flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                          </div>
                        </div>
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-white font-mono text-[11px]">
                          {video.duration}
                        </span>
                      </div>

                      {/* Video Info */}
                      <div className="p-4 space-y-2.5">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {video.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {video.speaker ? `المحاضر: ${video.speaker}` : 'محاضرة أكاديمية مدمجة'}
                          </p>
                        </div>

                        <div
                          onClick={e => e.stopPropagation()}
                          className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800"
                        >
                          <button
                            type="button"
                            onClick={() => handleCopyMediaLink(`vid-${video.id}`, video.youtubeUrl)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/15 text-slate-700 dark:text-slate-300 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            {copiedLinkKey === `vid-${video.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-amber-500" />}
                            <span>{copiedLinkKey === `vid-${video.id}` ? 'تم النسخ' : 'نسخ رابط الفيديو'}</span>
                          </button>
                          {thumbUrl && (
                            <button
                              type="button"
                              onClick={() => handleCopyMediaLink(`vthumb-${video.id}`, thumbUrl)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/15 text-slate-700 dark:text-slate-300 text-[11px] font-bold cursor-pointer transition-colors"
                            >
                              {copiedLinkKey === `vthumb-${video.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-sky-500" />}
                              <span>{copiedLinkKey === `vthumb-${video.id}` ? 'تم النسخ' : 'نسخ رابط المصغرة'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );})}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: INTERACTIVE QUIZ */}
          {activeTab === 'quiz' && lesson.quiz && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    اختبار الفهم والاستيعاب التفاعلي
                  </h3>
                  <p className="text-xs text-slate-500">
                    أجب عن الأسئلة للتحقق من تمكنك من مفاهيم الدرس ومخرجاته الأكاديمية
                  </p>
                </div>

                {quizScore !== null && (
                  <div className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                    quizScore >= 60 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    <Award className="w-4 h-4" />
                    <span>النتيجة: {quizScore}%</span>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {lesson.quiz.map((q, qIdx) => (
                  <div 
                    key={q.id}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                        {qIdx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {q.question}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedAnswers[q.id] === optIdx;
                        const isCorrect = q.correctAnswer === optIdx;
                        
                        let btnStyle = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300';
                        if (isSelected) {
                          btnStyle = 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 font-bold';
                        }
                        if (quizSubmitted) {
                          if (isCorrect) {
                            btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleAnswerSelect(q.id, optIdx)}
                            disabled={quizSubmitted}
                            className={`p-3 rounded-lg border text-start text-xs transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && q.explanation && (
                      <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-800 dark:text-slate-200">التوضيح الأكاديمي: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Submit & Reset Action */}
              <div className="flex items-center gap-3 pt-3">
                {!quizSubmitted ? (
                  <button
                    onClick={handleQuizSubmit}
                    disabled={Object.keys(selectedAnswers).length === 0}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors shadow-sm"
                  >
                    تأكيد الإجابات وحساب النتيجة
                  </button>
                ) : (
                  <button
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>إعادة الاختبار</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: AI TUTOR & SUMMARY */}
          {activeTab === 'ai' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl mx-auto">
              
              {/* Left Column: Interactive Scholarly Chat (Gemini 3.8 Flash) */}
              <div className="lg:col-span-7 flex flex-col h-[520px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="p-3.5 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold">المساعد الأكاديمي الذكي (Gemini 3.8 Flash)</span>
                  </div>
                  <span className="text-[10px] text-amber-300 font-mono">جامعة ابن زهر</span>
                </div>

                {/* Messages stream */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs leading-relaxed">
                  {aiMessages.map((m, idx) => (
                    <div 
                      key={idx}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] p-3.5 rounded-2xl whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-amber-500 text-slate-950 font-medium rounded-br-none'
                          : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-bl-none'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="flex justify-start">
                      <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                        <span>جاري صياغة الإجابة الأكاديمية المدعومة بالأدلة...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input box */}
                <form onSubmit={handleAskAI} className="p-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={e => setAiQuestion(e.target.value)}
                    placeholder="اطرح سؤالك حول هذا الدرس ومفاهيمه الشرعية والحوسبية..."
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={!aiQuestion.trim() || aiLoading}
                    className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Right Column: AI Auto Lesson Summary */}
              <div className="lg:col-span-5 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span>الملخص التنفيذي الآلي للدرس</span>
                    </h4>
                  </div>

                  <p className="text-xs text-slate-500">
                    استخرج ملخصاً فورياً محكماً يتضمن الأصول الفقهية، والقواعد المستخلصة، والتطبيقات الرقمية المعاصرة.
                  </p>

                  {aiSummary ? (
                    <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap max-h-72 overflow-y-auto">
                      {aiSummary}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      اضغط على الزر أدناه لتوليد ملخص الدرس بواسطة الذكاء الاصطناعي.
                    </div>
                  )}
                </div>

                <button
                  onClick={handleGenerateSummary}
                  disabled={summaryLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs border border-amber-500/30 transition-colors shadow-sm disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
                  <span>{summaryLoading ? 'جاري استخراج الملخص...' : 'توليد ملخص الدرس بالذكاء الاصطناعي'}</span>
                </button>
              </div>

            </div>
          )}

          {/* TAB 6: DISCUSSIONS & REVIEWS */}
          {activeTab === 'discussions' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              
              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-sm">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  أضف تعليقاً أو استفساراً أكاديمياً
                </h4>

                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span>تقييمك للدرس:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setCommentRating(star)}
                        className="text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-4 h-4 ${star <= commentRating ? 'fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="اكتب ملاحظاتك العلمية، أو أضف إحالة مفيدة للطلبة الباحثين..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />

                <button
                  type="submit"
                  disabled={!newComment.trim() || commentSubmitting}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors shadow-sm"
                >
                  نشر التعليق
                </button>
              </form>

              {/* Comments List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  تعليقات الزملاء والأساتذة ({comments.length})
                </h4>

                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    كن أول من يشارك بتعليق أو إثراء علمي حول هذا الدرس!
                  </p>
                ) : (
                  comments.map(c => (
                    <div 
                      key={c.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">{c.userName}</span>
                          <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded font-medium">
                            {c.userRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400">
                          {Array.from({ length: c.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {c.content}
                      </p>
                      
                      <p className="text-[10px] text-slate-400 font-mono">
                        {new Date(c.createdAt).toLocaleDateString('ar-MA')}
                      </p>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <span>ماستر الشريعة والابتكار الرقمي · منصة التكوين المستمر</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors font-medium"
          >
            إغلاق النافذة
          </button>
        </div>

      </div>
    </div>
  );
};
