import React, { useState } from 'react';
import { Subject, Lesson, Semester } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { MediaLinkField } from './MediaLinkField';
import { normalizeMediaPath, resolveImageUrl, getGoogleDriveImageFallbackUrl } from '../utils/mediaUrl';
import { copyShareLinkToClipboard } from '../utils/shareLink';
import { 
  ArrowLeft, 
  ArrowRight, 
  BookOpen, 
  FileText, 
  Video, 
  Headphones, 
  UserCheck, 
  CheckCircle2, 
  Clock, 
  Award, 
  ChevronRight, 
  Layers, 
  Sparkles, 
  Play,
  Edit3,
  Image as ImageIcon,
  Upload,
  RotateCcw,
  X,
  Check,
  Plus,
  Trash2,
  Settings,
  Share2,
  Link2,
  Home,
  Copy
} from 'lucide-react';

interface SubjectPageProps {
  subject: Subject;
  semester: Semester;
  allSemesters?: Semester[];
  onNavigateHome?: () => void;
  onBack: () => void;
  onBackToSemester?: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  onUpdateLesson?: (newLesson: Lesson) => Promise<void>;
  onUpdateSemesters?: (newSemesters: Semester[]) => Promise<void>;
}

export const SubjectPage: React.FC<SubjectPageProps> = ({
  subject,
  semester,
  allSemesters,
  onNavigateHome,
  onBack,
  onBackToSemester,
  onSelectLesson,
  onUpdateLesson,
  onUpdateSemesters
}) => {
  const { progress, canEditCurriculum } = useAuth();
  const { isRtl } = useLanguage();

  // Local Subject and Lessons state for immediate updates
  const [currentSubject, setCurrentSubject] = useState<Subject>(subject);
  const [currentLessons, setCurrentLessons] = useState<Lesson[]>(subject.lessons);

  // Edit Subject Modal State
  const [isEditSubjectOpen, setIsEditSubjectOpen] = useState(false);
  const [subTitle, setSubTitle] = useState(subject.title);
  const [subCode, setSubCode] = useState(subject.code);
  const [subDesc, setSubDesc] = useState(subject.description);
  const [subProf, setSubProf] = useState(subject.professor);
  const [subProfTitle, setSubProfTitle] = useState(subject.professorTitle || '');
  const [subImage, setSubImage] = useState(subject.image || '');
  // Add Lesson Modal State
  const [isAddLessonOpen, setIsAddLessonOpen] = useState(false);
  const [newLesTitle, setNewLesTitle] = useState('');
  const [newLesResearcher, setNewLesResearcher] = useState('الطالب(ة) الباحث(ة)');
  const [newLesSummary, setNewLesSummary] = useState('');

  // Delete Lesson Modal State
  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);

  // Edit Lesson Card Modal State
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editResearcher, setEditResearcher] = useState('');
  const [editThumbnail, setEditThumbnail] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenEditLessonCard = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setEditTitle(lesson.title);
    setEditTitleEn(lesson.titleEn || '');
    setEditSummary(lesson.summary || '');
    setEditResearcher(lesson.researcherStudent || 'الطالب(ة) الباحث(ة)');
    setEditThumbnail(lesson.thumbnail || '');
  };

  const handleCopyField = async (text: string) => {
    if (!text) {
      showToast('لا يوجد رابط لنسخه');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ الرابط إلى الحافظة');
    } catch {
      showToast('تعذر نسخ الرابط تلقائياً');
    }
  };

  const handleSaveLessonCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson || !editTitle.trim()) return;

    const cleanThumb = normalizeMediaPath(editThumbnail.trim());
    const updatedLesson: Lesson = {
      ...editingLesson,
      title: editTitle.trim(),
      titleEn: editTitleEn.trim() || undefined,
      summary: editSummary.trim() || undefined,
      researcherStudent: editResearcher.trim() || undefined,
      thumbnail: cleanThumb || undefined
    };

    // Update local lessons
    setCurrentLessons(prev => prev.map(l => l.id === updatedLesson.id ? updatedLesson : l));
    subject.lessons = subject.lessons.map(l => l.id === updatedLesson.id ? updatedLesson : l);

    if (onUpdateLesson) {
      await onUpdateLesson(updatedLesson);
    }

    setEditingLesson(null);
    showToast('تم تحديث بطاقة الدرس والصورة بنجاح');
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim() || !subProf.trim()) return;

    const cleanSubImage = normalizeMediaPath(subImage.trim());
    const updatedSub: Subject = {
      ...currentSubject,
      title: subTitle.trim(),
      code: subCode.trim(),
      description: subDesc.trim(),
      professor: subProf.trim(),
      professorTitle: subProfTitle.trim() || undefined,
      image: cleanSubImage || undefined,
      lessons: currentLessons
    };

    setCurrentSubject(updatedSub);
    subject.title = updatedSub.title;
    subject.code = updatedSub.code;
    subject.description = updatedSub.description;
    subject.professor = updatedSub.professor;
    subject.professorTitle = updatedSub.professorTitle;
    subject.image = updatedSub.image;

    if (onUpdateSemesters) {
      const baseSemesters = allSemesters && allSemesters.length >= 4 ? allSemesters : [semester];
      const updatedSemesters = baseSemesters.map(sem => sem.id === semester.id ? {
        ...sem,
        subjects: sem.subjects.map(s => s.id === updatedSub.id ? updatedSub : s)
      } : sem);
      await onUpdateSemesters(updatedSemesters);
    }

    setIsEditSubjectOpen(false);
    showToast('تم تحديث بيانات المادة والأستاذ المشرف بنجاح');
  };

  const handleCreateNewLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLesTitle.trim()) return;

    const newLes: Lesson = {
      id: `l-${Date.now()}`,
      subjectId: currentSubject.id,
      order: currentLessons.length + 1,
      title: newLesTitle.trim(),
      researcherStudent: newLesResearcher.trim() || 'الطالب(ة) الباحث(ة)',
      summary: newLesSummary.trim() || undefined,
      sections: [
        {
          id: `sec-${Date.now()}-1`,
          title: 'مدخل تأصيلي وتوطئة المحور',
          body: 'نص المحور والمحتوى العلمي والشرعي لهذا الدرس...',
          type: 'text'
        }
      ],
      pdfs: [],
      videos: [],
      audios: [],
      quiz: []
    };

    const updatedLessons = [...currentLessons, newLes];
    setCurrentLessons(updatedLessons);
    currentSubject.lessons = updatedLessons;
    subject.lessons = updatedLessons;

    if (onUpdateLesson) {
      await onUpdateLesson(newLes);
    }

    setNewLesTitle('');
    setNewLesSummary('');
    setNewLesResearcher('الطالب(ة) الباحث(ة)');
    setIsAddLessonOpen(false);
    showToast('تمت إضافة المحور/الدرس الجديد بنجاح');
  };

  const handleConfirmDeleteLesson = async () => {
    if (!lessonToDelete) return;
    const lesId = lessonToDelete.id;
    const filtered = currentLessons.filter(l => l.id !== lesId);
    setCurrentLessons(filtered);
    currentSubject.lessons = filtered;
    subject.lessons = filtered;

    if (onUpdateSemesters) {
      const baseSemesters = allSemesters && allSemesters.length >= 4 ? allSemesters : [semester];
      const updatedSemesters = baseSemesters.map(sem => sem.id === semester.id ? {
        ...sem,
        subjects: sem.subjects.map(s => s.id === currentSubject.id ? { ...s, lessons: filtered } : s)
      } : sem);
      await onUpdateSemesters(updatedSemesters);
    }

    setLessonToDelete(null);
    showToast('تم حذف الدرس بنجاح');
  };

  const totalLessons = currentLessons.length;
  let totalPdfs = 0;
  let totalVideos = 0;
  let totalAudios = 0;
  let completedCount = 0;

  subject.lessons.forEach(l => {
    totalPdfs += l.pdfs.length;
    totalVideos += l.videos.length;
    totalAudios += (l.audios ? l.audios.length : 0);
    if (progress?.completedLessonIds.includes(l.id)) {
      completedCount++;
    }
  });

  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="py-8 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors animate-in fade-in duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Clickable Interactive Breadcrumb Navigation & Back Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <nav className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-xs p-2 bg-slate-200/80 dark:bg-slate-900 rounded-2xl px-3 border border-slate-300/60 dark:border-slate-800 shadow-xs max-w-full">
            <button 
              type="button"
              onClick={onNavigateHome || onBack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-amber-600 dark:hover:text-amber-400 font-bold transition-all cursor-pointer"
              title="العودة إلى الصفحة الرئيسية للمنصة"
            >
              <Home className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>الرئيسية</span>
            </button>

            <span className="text-slate-400 font-bold">/</span>

            <button
              type="button"
              onClick={onBackToSemester || onBack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 font-bold shadow-xs transition-all cursor-pointer"
              title={`العودة إلى ${semester.title}`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              <span>{semester.title.split(':')[0]}</span>
            </button>

            <span className="text-slate-400 font-bold">/</span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-900 dark:text-amber-300 font-extrabold">
              <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{currentSubject.title}</span>
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyShareLinkToClipboard(`/subject/${currentSubject.id}`);
                if (ok) showToast(`تم نسخ رابط مادة "${currentSubject.title}" بنجاح (/subject/${currentSubject.id})`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer shadow-xs"
              title="مشاركة رابط هذه المادة"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>مشاركة رابط المادة</span>
            </button>

            <button
              onClick={onBackToSemester || onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 shadow-xs cursor-pointer"
            >
              {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>العودة إلى مقررات {semester.title.split(':')[0]}</span>
            </button>
          </div>
        </div>

        {/* Large In-Page Hero Banner with Islamic & Digital Ornament Backdrop */}
        <div className="relative p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#1a345e] via-[#152848] to-[#1c3966] text-white border border-amber-500/30 shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Subject Meta & Description */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{semester.title}</span>
                  <span className="text-amber-500/40">·</span>
                  <span className="font-mono">{currentSubject.code}</span>
                </div>

                {canEditCurriculum && (
                  <button
                    type="button"
                    onClick={() => {
                      setSubTitle(currentSubject.title);
                      setSubCode(currentSubject.code);
                      setSubDesc(currentSubject.description);
                      setSubProf(currentSubject.professor);
                      setSubProfTitle(currentSubject.professorTitle || '');
                      setSubImage(currentSubject.image || '');
                      setIsEditSubjectOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل بيانات المادة والأستاذ المشرف</span>
                  </button>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                {currentSubject.title}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {currentSubject.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-amber-300">
                <div className="flex items-center gap-1.5 font-semibold">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <span>الأستاذ المشرف: <strong className="text-white text-sm">{currentSubject.professor}</strong></span>
                </div>
                {currentSubject.professorTitle && (
                  <span className="text-slate-300 font-medium">({currentSubject.professorTitle})</span>
                )}
              </div>
            </div>

            {/* Quick Progress KPI Dial & Islamic Tech Thumbnail */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4 text-center">
              {currentSubject.image && (
                <div className="w-full h-28 rounded-xl overflow-hidden border border-amber-500/30 shadow-md relative group">
                  <img
                    src={resolveImageUrl(currentSubject.image)}
                    alt={currentSubject.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      const driveFallback = getGoogleDriveImageFallbackUrl(currentSubject.image);
                      if (driveFallback && !img.dataset.driveTried) {
                        img.dataset.driveTried = '1';
                        img.src = driveFallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <button
                    type="button"
                    onClick={() => handleCopyField(currentSubject.image || '')}
                    className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-slate-950/80 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1 cursor-pointer transition-colors"
                    title="نسخ رابط الصورة المصغرة للمادة"
                  >
                    <Copy className="w-3 h-3" />
                    <span>نسخ رابط الصورة</span>
                  </button>
                  <span className="absolute bottom-2 right-2.5 text-[11px] font-bold text-amber-300 font-mono px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs border border-amber-500/30">
                    {currentSubject.code}
                  </span>
                </div>
              )}
              <div>
                <p className="text-3xl font-black text-amber-400 font-mono tabular-nums">{progressPercent}%</p>
                <p className="text-xs text-slate-300 font-semibold mt-1">نسبة إنجازك للمقرر</p>
                <div className="w-full bg-white/10 h-2 rounded-full mt-2.5 overflow-hidden">
                  <div 
                    className="bg-amber-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/10 text-center">
                <div>
                  <p className="text-sm font-bold text-white font-mono">{totalLessons}</p>
                  <p className="text-[10px] text-slate-400">دروس</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-400 font-mono">{totalPdfs}</p>
                  <p className="text-[10px] text-slate-400">PDF</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-400 font-mono">{totalVideos}</p>
                  <p className="text-[10px] text-slate-400">مرئي</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-400 font-mono">{totalAudios}</p>
                  <p className="text-[10px] text-slate-400">صوتي</p>
                </div>
              </div>

              {currentLessons[0] && (
                <button
                  onClick={() => onSelectLesson(currentLessons[0])}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  <span>بدء دراسة المحور الأول</span>
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Lessons Large In-Page List */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                محاور ودروس المادة ({totalLessons} دروس تفصيلية)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                اختر الدرس لفتحه في صفحة كاملة ومطالعة المحتوى والوثائق والمحاضرات الصوتية والمرئية
              </p>
            </div>

            {canEditCurriculum && (
              <button
                type="button"
                onClick={() => {
                  setNewLesTitle('');
                  setNewLesSummary('');
                  setNewLesResearcher('الطالب(ة) الباحث(ة)');
                  setIsAddLessonOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة درس/محور جديد للمقرر</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {currentLessons.map(lesson => {
              const isComp = progress?.completedLessonIds.includes(lesson.id);
              const audioCount = lesson.audios ? lesson.audios.length : 0;
              return (
                <div
                  key={lesson.id}
                  onClick={() => onSelectLesson(lesson)}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400/80 hover:shadow-lg cursor-pointer transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-6 card-hover-3d group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 flex-1">
                    {/* Lesson Card Thumbnail with custom image or Islamic & Digital Geometric Ornaments */}
                    <div className="relative w-full sm:w-36 h-28 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-amber-500/25 shadow-xs bg-slate-900 group-hover:border-amber-400/60 transition-colors">
                      <IslamicTechThumbnail
                        code={`D-${lesson.order}`}
                        title={lesson.title}
                        index={lesson.order}
                        size="sm"
                        imageUrl={resolveImageUrl(lesson.thumbnail)}
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-xs text-[10px] font-mono text-amber-300 font-bold border border-amber-500/30 shadow-xs z-10">
                        الدرس {lesson.order}
                      </div>
                    </div>

                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {lesson.title}
                        </h3>
                        {isComp && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>مكتمل</span>
                          </span>
                        )}
                      </div>

                      {lesson.summary && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                          {lesson.summary}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3.5 text-xs text-slate-500 pt-1">
                        {lesson.researcherStudent && (
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            إعداد: <strong>{lesson.researcherStudent}</strong>
                          </span>
                        )}
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{lesson.pdfs.length} PDF</span>
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Video className="w-3.5 h-3.5 text-rose-500" />
                          <span>{lesson.videos.length} مرئي</span>
                        </span>
                        {audioCount > 0 && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                              <Headphones className="w-3.5 h-3.5" />
                              <span>{audioCount} صوتي</span>
                            </span>
                          </>
                        )}
                        {lesson.durationMinutes && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                              <span>{lesson.durationMinutes} دقيقة</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end md:justify-start shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                    {/* Share Lesson Direct Link */}
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        const ok = await copyShareLinkToClipboard(`/lesson/${lesson.id}`);
                        if (ok) showToast(`تم نسخ رابط درس "${lesson.title}" بنجاح (/lesson/${lesson.id})`);
                      }}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-amber-500 text-slate-600 hover:text-slate-950 dark:bg-slate-800 dark:hover:bg-amber-500 dark:text-slate-300 dark:hover:text-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center justify-center cursor-pointer shadow-xs"
                      title="نسخ رابط هذا الدرس للمشاركة المباشرة"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    {canEditCurriculum && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditLessonCard(lesson);
                          }}
                          className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                          title="تعديل عناوين الدرس وتغيير الصورة المصغرة أو استيرادها"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLessonToDelete(lesson);
                          }}
                          className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-500/30 text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                          title="حذف هذا الدرس نهائياً"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                      <span>فتح الدرس</span>
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Edit Lesson Card & Thumbnail Modal */}
      {editingLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  تعديل بطاقة الدرس وعناوينه والصورة المصغرة
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLessonCard} className="space-y-4">
              {/* Thumbnail Section */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-500" />
                    <span>الصورة المصغرة للدرس (Thumbnail)</span>
                  </label>
                  {editThumbnail && (
                    <button
                      type="button"
                      onClick={() => setEditThumbnail('')}
                      className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>استعادة التصميم الهندسي الافتراضي</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Thumbnail Preview */}
                  <div className="w-36 h-24 rounded-xl overflow-hidden shrink-0 border border-amber-500/30 bg-slate-900 shadow-sm relative">
                    <IslamicTechThumbnail
                      code={`D-${editingLesson.order}`}
                      title={editTitle || editingLesson.title}
                      index={editingLesson.order}
                      size="sm"
                      imageUrl={editThumbnail}
                    />
                  </div>

                  {/* Inputs */}
                  <div className="flex-1 w-full">
                    <MediaLinkField
                      label="رابط الصورة المصغرة (Google Drive أو مباشر أو media)"
                      value={editThumbnail}
                      onChange={setEditThumbnail}
                      placeholder="https://drive.google.com/file/d/.../view أو media\images\example.jpg"
                      quickPath="media\images\example.jpg"
                      onCopied={showToast}
                    />
                  </div>
                </div>
              </div>

              {/* Text Content Inputs */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان الدرس الرئيسي *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  العنوان الثانوي / اللاتيني (اختياري)
                </label>
                <input
                  type="text"
                  value={editTitleEn}
                  onChange={e => setEditTitleEn(e.target.value)}
                  placeholder="Secondary / English Title"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  اسم الطالب(ة) الباحث(ة) المعد(ة) للدرس
                </label>
                <input
                  type="text"
                  value={editResearcher}
                  onChange={e => setEditResearcher(e.target.value)}
                  placeholder="مثال: عمر خلود / فاطمة الزهراء أمغار"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الملخص البيداغوجي لبطاقة الدرس
                </label>
                <textarea
                  rows={3}
                  value={editSummary}
                  onChange={e => setEditSummary(e.target.value)}
                  placeholder="ملخص محاور ومضامين الدرس المعروض في البطاقة..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ وتحديث البطاقة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subject Modal */}
      {isEditSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  تعديل بيانات المادة والأستاذ المشرف
                </h3>
              </div>
              <button
                onClick={() => setIsEditSubjectOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    عنوان المادة الدراسية
                  </label>
                  <input
                    type="text"
                    required
                    value={subTitle}
                    onChange={e => setSubTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    كود المادة
                  </label>
                  <input
                    type="text"
                    required
                    value={subCode}
                    onChange={e => setSubCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  اسم الأستاذ المشرف
                </label>
                <input
                  type="text"
                  required
                  value={subProf}
                  onChange={e => setSubProf(e.target.value)}
                  placeholder="مثال: د . مولاي عبد الله قاسمي"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  المادة/التخصص المرتبط بالأستاذ المشرف
                </label>
                <input
                  type="text"
                  value={subProfTitle}
                  onChange={e => setSubProfTitle(e.target.value)}
                  placeholder="مثال: أصول التعامل مع الذكاء الاصطناعي"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Subject Thumbnail Image Picker */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                    <span>الصورة المصغرة أو الخلفية المخصصة للمادة</span>
                  </label>
                  {subImage && (
                    <button
                      type="button"
                      onClick={() => setSubImage('')}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      إزالة الصورة والعودة للزخرفة
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="w-24 h-16 rounded-xl overflow-hidden bg-slate-900 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-xs relative">
                    {subImage ? (
                      <img
                        src={resolveImageUrl(subImage)}
                        alt="معاينة المادة"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          const driveFallback = getGoogleDriveImageFallbackUrl(subImage);
                          if (driveFallback && !img.dataset.driveTried) {
                            img.dataset.driveTried = '1';
                            img.src = driveFallback;
                          }
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <IslamicTechThumbnail
                        code={subCode || 'SDI'}
                        title={subTitle || 'مقرر'}
                        index={1}
                        size="sm"
                      />
                    )}
                  </div>

                  <div className="flex-1 w-full">
                    <MediaLinkField
                      label="رابط صورة المادة (Google Drive أو مباشر أو media)"
                      value={subImage}
                      onChange={setSubImage}
                      placeholder="https://drive.google.com/file/d/.../view أو media\images\example.jpg"
                      quickPath="media\images\example.jpg"
                      onCopied={showToast}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الوصف الأكاديمي للمقرر
                </label>
                <textarea
                  rows={3}
                  value={subDesc}
                  onChange={e => setSubDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditSubjectOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ التعديلات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Lesson Modal */}
      {isAddLessonOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  إضافة درس/محور جديد إلى المقرر
                </h3>
              </div>
              <button
                onClick={() => setIsAddLessonOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان الدرس الجديد
                </label>
                <input
                  type="text"
                  required
                  value={newLesTitle}
                  onChange={e => setNewLesTitle(e.target.value)}
                  placeholder="مثال: هندسة الأوامر وأدوات التحقق العلمي"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  اسم الطالب(ة) الباحث(ة)
                </label>
                <input
                  type="text"
                  value={newLesResearcher}
                  onChange={e => setNewLesResearcher(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ملخص المحور
                </label>
                <textarea
                  rows={3}
                  value={newLesSummary}
                  onChange={e => setNewLesSummary(e.target.value)}
                  placeholder="موجز عن موضوع الدرس ومحاوره الأساسية..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddLessonOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة الدرس</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Lesson Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(lessonToDelete)}
        title="تأكيد حذف الدرس"
        message="هل أنت متأكد من رغبتك في حذف هذا الدرس نهائياً؟ سيتم حذف جميع المحاور والملفات المرتبطة به."
        itemName={lessonToDelete ? `الدرس ${lessonToDelete.order}: ${lessonToDelete.title}` : undefined}
        confirmLabel="نعم، حذف الدرس"
        cancelLabel="إلغاء"
        onConfirm={handleConfirmDeleteLesson}
        onClose={() => setLessonToDelete(null)}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-amber-500/40 text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
