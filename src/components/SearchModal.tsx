import React, { useState, useEffect } from 'react';
import { Semester, Subject, Lesson, PDFDocument, VideoItem } from '../types';
import { 
  X, 
  Search, 
  BookOpen, 
  FileText, 
  Video, 
  GraduationCap, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  semesters: Semester[];
  onSelectSubject: (subject: Subject) => void;
  onSelectLesson: (lesson: Lesson, subject: Subject) => void;
  onOpenPdf: (pdf: PDFDocument) => void;
  onOpenVideo: (video: VideoItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  semesters,
  onSelectSubject,
  onSelectLesson,
  onOpenPdf,
  onOpenVideo
}) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'subjects' | 'lessons' | 'pdfs' | 'videos'>('all');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  // Flatten searchable items
  const allSubjects: Array<{ subject: Subject; semester: Semester }> = [];
  const allLessons: Array<{ lesson: Lesson; subject: Subject; semester: Semester }> = [];
  const allPdfs: Array<{ pdf: PDFDocument; lesson: Lesson; subject: Subject }> = [];
  const allVideos: Array<{ video: VideoItem; lesson: Lesson; subject: Subject }> = [];

  semesters.forEach(sem => {
    sem.subjects.forEach(sub => {
      allSubjects.push({ subject: sub, semester: sem });
      sub.lessons.forEach(les => {
        allLessons.push({ lesson: les, subject: sub, semester: sem });
        les.pdfs.forEach(p => allPdfs.push({ pdf: p, lesson: les, subject: sub }));
        les.videos.forEach(v => allVideos.push({ video: v, lesson: les, subject: sub }));
      });
    });
  });

  const q = query.trim().toLowerCase();

  const filteredSubjects = q ? allSubjects.filter(item => 
    item.subject.title.toLowerCase().includes(q) ||
    item.subject.description.toLowerCase().includes(q) ||
    item.subject.professor.toLowerCase().includes(q)
  ) : [];

  const filteredLessons = q ? allLessons.filter(item => 
    item.lesson.title.toLowerCase().includes(q) ||
    (item.lesson.researcherStudent && item.lesson.researcherStudent.toLowerCase().includes(q)) ||
    (item.lesson.summary && item.lesson.summary.toLowerCase().includes(q))
  ) : [];

  const filteredPdfs = q ? allPdfs.filter(item => 
    item.pdf.title.toLowerCase().includes(q) ||
    (item.pdf.author && item.pdf.author.toLowerCase().includes(q))
  ) : [];

  const filteredVideos = q ? allVideos.filter(item => 
    item.video.title.toLowerCase().includes(q) ||
    (item.video.speaker && item.video.speaker.toLowerCase().includes(q))
  ) : [];

  const totalResults = filteredSubjects.length + filteredLessons.length + filteredPdfs.length + filteredVideos.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-5 pt-8 sm:pt-12 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[88vh] max-h-[90vh]">
        
        {/* Large Search Input Bar */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/25">
            <Search className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث في الدروس، والمقررات، والمصطلحات الفقهية، والملفات، والمحاضرات المرئية..."
            className="flex-1 bg-transparent text-base sm:text-lg md:text-xl font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
              title="مسح البحث"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-xs"
          >
            إغلاق
          </button>
        </div>

        {/* Filter Segmented Control Tabs */}
        <div className="px-5 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'all' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>الكل</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/10 dark:bg-white/10 text-[11px]">
              {totalResults}
            </span>
          </button>
          <button
            onClick={() => setFilterType('subjects')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'subjects' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>المواد الدراسية</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/10 dark:bg-white/10 text-[11px]">
              {filteredSubjects.length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('lessons')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'lessons' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>الدروس والمحاور</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/10 dark:bg-white/10 text-[11px]">
              {filteredLessons.length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('pdfs')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'pdfs' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>ملفات PDF</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/10 dark:bg-white/10 text-[11px]">
              {filteredPdfs.length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('videos')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'videos' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>المحاضرات المرئية</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/10 dark:bg-white/10 text-[11px]">
              {filteredVideos.length}
            </span>
          </button>
        </div>

        {/* Results List Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {!query ? (
            <div className="text-center py-16 space-y-4 max-w-lg mx-auto">
              <div className="w-14 h-14 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                البحث الشامل في محتويات الماستر
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                اكتب أي كلمة أو مفهوم شرعي أو تقني للوصول المباشر إلى المادة، الدرس، وثائق PDF، أو الفيديو التعليمي.
              </p>
              
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-400 mb-2">كلمات مقترحة للبحث:</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {['الذكاء الاصطناعي', 'مقاصد الشريعة', 'تخريج الحديث', 'فقه النوازل', 'الحوسبة اللغوية', 'بداية المجتهد'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => setQuery(tag)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/15 hover:text-amber-600 text-xs text-slate-600 dark:text-slate-300 font-medium transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-20 space-y-3">
              <p className="text-base font-bold text-slate-700 dark:text-slate-300">
                لم يتم العثور على نتائج مطابقة لـ "{query}"
              </p>
              <p className="text-xs text-slate-400">
                يرجى التأكد من صحة الكلمات أو البحث بكلمات عامة مثل اسم المادة أو اسم الأستاذ.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Subjects Results */}
              {(filterType === 'all' || filterType === 'subjects') && filteredSubjects.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>المواد والمقررات الدراسية ({filteredSubjects.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredSubjects.map(({ subject, semester }) => (
                      <div
                        key={subject.id}
                        onClick={() => {
                          onSelectSubject(subject);
                          onClose();
                        }}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 bg-slate-50 dark:bg-slate-800/60 cursor-pointer transition-all hover:shadow-md flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/20">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                              {subject.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              الأستاذ: {subject.professor} · {semester.title.split(':')[0]}
                            </p>
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-amber-500 group-hover:-translate-x-1 transition-all shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lessons Results */}
              {(filterType === 'all' || filterType === 'lessons') && filteredLessons.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>الدروس والمحاور التعليمية ({filteredLessons.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredLessons.map(({ lesson, subject, semester }) => (
                      <div
                        key={lesson.id}
                        onClick={() => {
                          onSelectLesson(lesson, subject);
                          onClose();
                        }}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 bg-slate-50 dark:bg-slate-800/60 cursor-pointer transition-all hover:shadow-md flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 flex items-center justify-center shrink-0 border border-sky-500/20">
                            <GraduationCap className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors truncate">
                              {lesson.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {subject.title} {lesson.researcherStudent ? `· إعداد: ${lesson.researcherStudent}` : ''}
                            </p>
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-sky-500 group-hover:-translate-x-1 transition-all shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PDFs Results */}
              {(filterType === 'all' || filterType === 'pdfs') && filteredPdfs.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>ملفات PDF والبحوث المرفقة ({filteredPdfs.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredPdfs.map(({ pdf, subject }) => (
                      <div
                        key={pdf.id}
                        onClick={() => {
                          onOpenPdf(pdf);
                          onClose();
                        }}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 bg-slate-50 dark:bg-slate-800/60 cursor-pointer transition-all hover:shadow-md flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                              {pdf.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              ضمن مادة: {subject.title}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/10">
                          فتح الوثيقة
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Videos Results */}
              {(filterType === 'all' || filterType === 'videos') && filteredVideos.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" />
                    <span>المحاضرات المرئية ({filteredVideos.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredVideos.map(({ video, subject }) => (
                      <div
                        key={video.id}
                        onClick={() => {
                          onOpenVideo(video);
                          onClose();
                        }}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-rose-500 bg-slate-50 dark:bg-slate-800/60 cursor-pointer transition-all hover:shadow-md flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-600 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <Video className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors truncate">
                              {video.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              المدة: {video.duration} · ضمن: {subject.title}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-rose-600 shrink-0 px-2.5 py-1 rounded-lg bg-rose-500/10">
                          مشاهدة
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className="p-3 sm:px-6 sm:py-3.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>إجمالي النتائج: <strong className="text-slate-900 dark:text-white">{totalResults}</strong></span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">اضغط على أي مادة أو درس لفتحه كاملاً</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>اضغط</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono text-[10px]">Esc</kbd>
            <span>للإغلاق</span>
          </div>
        </div>

      </div>
    </div>
  );
};
