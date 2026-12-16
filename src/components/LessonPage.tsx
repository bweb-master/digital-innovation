import React, { useState, useEffect } from 'react';
import { Lesson, Subject, Semester, PDFDocument, VideoItem, AudioItem, LessonComment, QuizQuestion } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import confetti from 'canvas-confetti';
import { AudioPlayerSection } from './AudioPlayerSection';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { MediaLinkField } from './MediaLinkField';
import { ShareModal } from './ShareModal';
import { ShariaFormattedText } from './ShariaFormattedText';
import { resolveVideoEmbedUrl, resolveAudioSource, getVideoThumbnailUrl, normalizeMediaPath } from '../utils/mediaUrl';
import {
  slugifyLessonId,
  sanitizeCustomSlug,
  getProfessorCreditLabel,
  hasValidResearcherName,
  getLessonSharePath,
  buildAcademicCitation
} from '../utils/shareLink';
import { 
  ArrowLeft, 
  ArrowRight, 
  BookOpen, 
  FileText, 
  Video, 
  Share2, 
  Headphones,
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Download, 
  Eye, 
  Play, 
  Star, 
  Quote, 
  RefreshCw, 
  Award, 
  UserCheck, 
  Layers,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  Edit3,
  Trash2,
  Plus,
  Upload,
  X,
  Check,
  Image as ImageIcon,
  RotateCcw,
  Link,
  Copy,
  Home,
  FileSpreadsheet,
  FileCheck,
  Menu,
  Bookmark,
  BookmarkCheck,
  StickyNote,
  Compass
} from 'lucide-react';

interface LessonPageProps {
  lesson: Lesson;
  subject: Subject;
  semester: Semester;
  onNavigateHome?: () => void;
  onBackToSubject: () => void;
  onBackToSemester?: () => void;
  onBackToSemesters?: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenPdf: (pdf: PDFDocument) => void;
  onOpenVideo: (video: VideoItem) => void;
  onUpdateLesson?: (updatedLesson: Lesson, previousLessonId?: string) => Promise<any>;
  onUpdateSemesters?: (newSemesters: Semester[]) => Promise<any>;
  allSemesters?: Semester[];
}

export const LessonPage: React.FC<LessonPageProps> = ({
  lesson,
  subject,
  semester,
  allSemesters,
  onNavigateHome,
  onBackToSubject,
  onBackToSemester,
  onBackToSemesters,
  onSelectLesson,
  onOpenPdf,
  onOpenVideo,
  onUpdateLesson,
  onUpdateSemesters
}) => {
  const {
    user,
    progress,
    toggleLessonCompleted,
    submitQuizScore,
    canEditCurriculum,
    canManagePdfs,
    canManageMedia,
    canManageQuizzes,
    recordLessonVisited,
    toggleBookmarkLesson,
    toggleBookmarkPdf,
    saveLessonNote,
    getAuthHeaders
  } = useAuth();
  const { t, isRtl } = useLanguage();

  const [currentLesson, setCurrentLesson] = useState<Lesson>(lesson);
  const [currentSubject, setCurrentSubject] = useState<Subject>(subject);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [showMobileCornerMenu, setShowMobileCornerMenu] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const pendingSaveCountRef = React.useRef(0);

  useEffect(() => {
    if (pendingSaveCountRef.current === 0) {
      setCurrentLesson(lesson);
    }
    setShowMobileCornerMenu(false);
  }, [lesson]);

  useEffect(() => {
    if (pendingSaveCountRef.current === 0) {
      setCurrentSubject(subject);
    }
  }, [subject]);

  useEffect(() => {
    setNoteDraft(progress?.lessonNotes?.[currentLesson.id]?.text || '');
  }, [currentLesson.id, progress?.lessonNotes?.[currentLesson.id]?.text]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const saveUpdatedLesson = async (updated: Lesson, msg?: string, previousLessonId?: string) => {
    const stamped: Lesson = {
      ...updated,
      pdfs: (updated.pdfs || []).map(p => ({ ...p, lessonId: updated.id })),
      videos: (updated.videos || []).map(v => ({ ...v, lessonId: updated.id })),
      audios: (updated.audios || []).map(a => ({ ...a, lessonId: updated.id })),
      updatedAt: new Date().toISOString()
    };
    const matchId = previousLessonId || stamped.id;
    pendingSaveCountRef.current += 1;
    setCurrentLesson(stamped);
    setCurrentSubject(prev => ({
      ...prev,
      lessons: prev.lessons.some(l => l.id === matchId)
        ? prev.lessons.map(l => (l.id === matchId ? stamped : l))
        : [...prev.lessons, stamped]
    }));

    try {
      if (onUpdateLesson) {
        const res = await onUpdateLesson(stamped, previousLessonId);
        if (res && res.cloudSynced === false) {
          showToast(res.message || 'تعذر حفظ التعديلات في قاعدة البيانات، يرجى التأكد من تسجيل الدخول.', 'error');
          return res;
        }
      }
      if (msg) showToast(msg, 'success');
      return { success: true, cloudSynced: true };
    } finally {
      pendingSaveCountRef.current = Math.max(0, pendingSaveCountRef.current - 1);
    }
  };

  // Header & Thumbnail State
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const [hdrTitle, setHdrTitle] = useState('');
  const [hdrSlug, setHdrSlug] = useState('');
  const [hdrTitleEn, setHdrTitleEn] = useState('');
  const [hdrSummary, setHdrSummary] = useState('');
  const [hdrResearcher, setHdrResearcher] = useState('');
  const [hdrThumbnail, setHdrThumbnail] = useState('');
  const [hdrProfessor, setHdrProfessor] = useState(subject.professor);
  const [hdrProfessorTitle, setHdrProfessorTitle] = useState(subject.professorTitle || '');

  const handleOpenHeaderModal = () => {
    setHdrTitle(currentLesson.title);
    setHdrSlug(currentLesson.id);
    setHdrTitleEn(currentLesson.titleEn || '');
    setHdrSummary(currentLesson.summary || '');
    setHdrResearcher(hasValidResearcherName(currentLesson.researcherStudent) ? (currentLesson.researcherStudent || '') : '');
    setHdrThumbnail(currentLesson.thumbnail || '');
    setHdrProfessor(currentSubject.professor);
    setHdrProfessorTitle(currentSubject.professorTitle || '');
    setHeaderModalOpen(true);
  };

  const handleCopyField = async (text: string, customToast = 'تم نسخ الرابط إلى الحافظة') => {
    if (!text) {
      showToast('لا يوجد نص لنسخه');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(customToast);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = text;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        showToast(customToast);
      } catch {
        showToast('تعذر النسخ تلقائياً');
      }
    }
  };

  const handleCopyWithCitation = async (excerpt: string) => {
    const formatted = buildAcademicCitation({
      excerpt,
      lessonTitle: currentLesson.title,
      subjectTitle: currentSubject.title,
      professor: currentSubject.professor,
      professorTitle: currentSubject.professorTitle,
      lessonId: currentLesson.id
    });
    await handleCopyField(formatted, 'تم نسخ النص متبوعاً بالتوثيق الأكاديمي الكامل');
  };

  const handleSavePersonalNote = async () => {
    setIsSavingNote(true);
    try {
      await saveLessonNote(currentLesson.id, noteDraft);
      showToast(noteDraft.trim() ? 'تم حفظ ملاحظتك الأكاديمية في دفترك بنجاح' : 'تم مسح الملاحظة');
    } finally {
      setIsSavingNote(false);
    }
  };

  const getOtherLessonIds = () => {
    const base = allSemesters && allSemesters.length > 0 ? allSemesters : [semester];
    return base
      .flatMap(sem => sem.subjects.flatMap(sub => sub.lessons.map(l => l.id)))
      .filter(id => id !== currentLesson.id);
  };

  const handleSaveHeaderModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hdrTitle.trim()) return;

    const otherLessonIds = getOtherLessonIds();
    const cleanedSlug = sanitizeCustomSlug(hdrSlug);
    const nextLessonId = cleanedSlug
      ? (otherLessonIds.some(id => id.toLowerCase() === cleanedSlug.toLowerCase())
          ? slugifyLessonId(cleanedSlug, otherLessonIds)
          : cleanedSlug)
      : currentLesson.id;
    const idChanged = nextLessonId !== currentLesson.id;

    const updated: Lesson = {
      ...currentLesson,
      id: nextLessonId,
      title: hdrTitle.trim(),
      titleEn: hdrTitleEn.trim() || undefined,
      summary: hdrSummary.trim() || undefined,
      researcherStudent: hdrResearcher.trim() || undefined,
      thumbnail: normalizeMediaPath(hdrThumbnail.trim()) || undefined,
      pdfs: (currentLesson.pdfs || []).map(p => ({ ...p, lessonId: nextLessonId })),
      videos: (currentLesson.videos || []).map(v => ({ ...v, lessonId: nextLessonId })),
      audios: (currentLesson.audios || []).map(a => ({ ...a, lessonId: nextLessonId }))
    };
    await saveUpdatedLesson(
      updated,
      'تم تحديث بيانات وعنوان الدرس بنجاح',
      idChanged ? currentLesson.id : undefined
    );

    // Also update supervising professor if changed
    if (hdrProfessor.trim() !== currentSubject.professor || hdrProfessorTitle.trim() !== (currentSubject.professorTitle || '')) {
      const updatedSub: Subject = {
        ...currentSubject,
        professor: hdrProfessor.trim() || currentSubject.professor,
        professorTitle: hdrProfessorTitle.trim() || undefined,
        lessons: currentSubject.lessons.map(l => (l.id === currentLesson.id || l.id === nextLessonId ? updated : l))
      };
      setCurrentSubject(updatedSub);
      if (onUpdateSemesters) {
        const baseSemesters = allSemesters && allSemesters.length >= 4 ? allSemesters : [semester];
        const updatedSemesters = baseSemesters.map(sem => sem.id === semester.id ? {
          ...sem,
          subjects: sem.subjects.map(s => s.id === updatedSub.id ? updatedSub : s)
        } : sem);
        await onUpdateSemesters(updatedSemesters);
      }
    }

    setHeaderModalOpen(false);
  };

  // Content Sections State
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secTitle, setSecTitle] = useState('');
  const [secBody, setSecBody] = useState('');
  const [secType, setSecType] = useState<'text' | 'quote' | 'table'>('text');
  const [secAuthor, setSecAuthor] = useState('');

  const handleOpenAddSection = () => {
    setEditingSectionId(null);
    setSecTitle('');
    setSecBody('');
    setSecType('text');
    setSecAuthor('');
    setSectionModalOpen(true);
  };

  const handleOpenEditSection = (sec: any) => {
    setEditingSectionId(sec.id);
    setSecTitle(sec.title);
    setSecBody(sec.body);
    setSecType(sec.type || 'text');
    setSecAuthor(sec.quoteAuthor || '');
    setSectionModalOpen(true);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim() || !secBody.trim()) return;

    let updatedSections = [...(currentLesson.sections || [])];
    if (editingSectionId) {
      updatedSections = updatedSections.map(s => {
        if (s.id === editingSectionId) {
          return {
            ...s,
            title: secTitle.trim(),
            body: secBody.trim(),
            type: secType,
            quoteAuthor: secType === 'quote' ? secAuthor.trim() || undefined : undefined
          };
        }
        return s;
      });
    } else {
      const newSec = {
        id: `sec-${Date.now()}`,
        lessonId: currentLesson.id,
        title: secTitle.trim(),
        body: secBody.trim(),
        order: updatedSections.length + 1,
        type: secType,
        quoteAuthor: secType === 'quote' ? secAuthor.trim() || undefined : undefined
      };
      updatedSections.push(newSec);
    }
    const updated = { ...currentLesson, sections: updatedSections };
    await saveUpdatedLesson(updated, editingSectionId ? 'تم تعديل المحور النصي بنجاح' : 'تمت إضافة محور نصي جديد');
    setSectionModalOpen(false);
  };

  const handleDeleteSection = (secId: string) => {
    const target = (currentLesson.sections || []).find(s => s.id === secId);
    setDeleteConfirm({
      isOpen: true,
      type: 'section',
      id: secId,
      itemName: target ? target.title : 'المحور النصي'
    });
  };

  // Audio State
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [editingAudioId, setEditingAudioId] = useState<string | null>(null);
  const [audTitle, setAudTitle] = useState('');
  const [audUrl, setAudUrl] = useState('');
  const [audSpeaker, setAudSpeaker] = useState('');
  const [audDuration, setAudDuration] = useState('');

  const handleOpenAddAudio = () => {
    setEditingAudioId(null);
    setAudTitle('');
    setAudUrl('https://example.com/audio.mp3');
    setAudSpeaker(subject.professor || 'أستاذ المادة');
    setAudDuration('15:00');
    setAudioModalOpen(true);
  };

  const handleOpenEditAudio = (aud: AudioItem) => {
    setEditingAudioId(aud.id);
    setAudTitle(aud.title);
    setAudUrl(aud.audioUrl);
    setAudSpeaker(aud.speaker || subject.professor || '');
    setAudDuration(aud.duration || '15:00');
    setAudioModalOpen(true);
  };

  const handleSaveAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audTitle.trim() || !audUrl.trim()) return;

    const finalAudioUrl = normalizeMediaPath(audUrl.trim());
    resolveAudioSource(finalAudioUrl);

    let updatedAudios = [...(currentLesson.audios || [])];
    if (editingAudioId) {
      updatedAudios = updatedAudios.map(a => {
        if (a.id === editingAudioId) {
          return {
            ...a,
            title: audTitle.trim(),
            audioUrl: finalAudioUrl,
            speaker: audSpeaker.trim() || undefined,
            duration: audDuration.trim() || undefined
          };
        }
        return a;
      });
    } else {
      const newAud: AudioItem = {
        id: `aud-${Date.now()}`,
        lessonId: currentLesson.id,
        title: audTitle.trim(),
        audioUrl: finalAudioUrl,
        speaker: audSpeaker.trim() || undefined,
        duration: audDuration.trim() || '15:00'
      };
      updatedAudios.push(newAud);
    }
    const updated = { ...currentLesson, audios: updatedAudios };
    await saveUpdatedLesson(updated, editingAudioId ? 'تم تعديل التسجيل الصوتي بنجاح' : 'تمت إضافة التسجيل الصوتي');
    setAudioModalOpen(false);
  };

  const handleDeleteAudio = (audioId: string) => {
    const target = (currentLesson.audios || []).find(a => a.id === audioId);
    setDeleteConfirm({
      isOpen: true,
      type: 'audio',
      id: audioId,
      itemName: target ? target.title : 'التسجيل الصوتي'
    });
  };

  // Video State
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [vidTitle, setVidTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidSpeaker, setVidSpeaker] = useState('');
  const [vidDuration, setVidDuration] = useState('');
  const [vidThumbnail, setVidThumbnail] = useState('');

  const handleOpenAddVideo = () => {
    setEditingVideoId(null);
    setVidTitle('');
    setVidUrl('https://www.youtube.com/embed/dQw4w9WgXcQ');
    setVidSpeaker(subject.professor || '');
    setVidDuration('25:00');
    setVidThumbnail('');
    setVideoModalOpen(true);
  };

  const handleOpenEditVideo = (vid: VideoItem) => {
    setEditingVideoId(vid.id);
    setVidTitle(vid.title);
    setVidUrl(vid.youtubeUrl);
    setVidSpeaker(vid.speaker || subject.professor || '');
    setVidDuration(vid.duration || '25:00');
    setVidThumbnail(vid.thumbnail || '');
    setVideoModalOpen(true);
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle.trim() || !vidUrl.trim()) return;

    const vidRes = resolveVideoEmbedUrl(vidUrl.trim());
    const cleanUrl = vidRes.embedUrl;
    const finalThumbnail = normalizeMediaPath(vidThumbnail.trim()) || getVideoThumbnailUrl(cleanUrl);

    let updatedVideos = [...(currentLesson.videos || [])];
    if (editingVideoId) {
      updatedVideos = updatedVideos.map(v => {
        if (v.id === editingVideoId) {
          return {
            ...v,
            title: vidTitle.trim(),
            youtubeUrl: cleanUrl,
            speaker: vidSpeaker.trim() || undefined,
            duration: vidDuration.trim() || '25:00',
            thumbnail: finalThumbnail || undefined
          };
        }
        return v;
      });
    } else {
      const newVid: VideoItem = {
        id: `vid-${Date.now()}`,
        lessonId: currentLesson.id,
        title: vidTitle.trim(),
        youtubeUrl: cleanUrl,
        speaker: vidSpeaker.trim() || undefined,
        duration: vidDuration.trim() || '25:00',
        thumbnail: finalThumbnail || undefined
      };
      updatedVideos.push(newVid);
    }
    const updated = { 
      ...currentLesson, 
      videos: updatedVideos
    };
    await saveUpdatedLesson(updated, editingVideoId ? 'تم تعديل المحاضرة المرئية بنجاح' : 'تمت إضافة المحاضرة المرئية');
    setVideoModalOpen(false);
  };

  const handleDeleteVideo = (videoId: string) => {
    const target = (currentLesson.videos || []).find(v => v.id === videoId);
    setDeleteConfirm({
      isOpen: true,
      type: 'video',
      id: videoId,
      itemName: target ? target.title : 'المحاضرة المرئية'
    });
  };

  // PDF State
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [editingPdfId, setEditingPdfId] = useState<string | null>(null);
  const [pdfDocTitle, setPdfDocTitle] = useState('');
  const [pdfDocUrl, setPdfDocUrl] = useState('');
  const [pdfDocAuthor, setPdfDocAuthor] = useState('');
  const [pdfDocSize, setPdfDocSize] = useState('');

  const handleOpenAddPdf = () => {
    setEditingPdfId(null);
    setPdfDocTitle('');
    setPdfDocUrl('');
    setPdfDocAuthor(currentSubject.professor || '');
    setPdfDocSize('2.5 MB');
    setPdfModalOpen(true);
  };

  const handleOpenEditPdf = (pdf: PDFDocument) => {
    setEditingPdfId(pdf.id);
    setPdfDocTitle(pdf.title);
    setPdfDocUrl(pdf.fileUrl);
    setPdfDocAuthor(pdf.author || '');
    setPdfDocSize(pdf.size || '2.5 MB');
    setPdfModalOpen(true);
  };

  const handleSavePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfDocTitle.trim() || !pdfDocUrl.trim()) return;

    const normalizedPdfUrl = normalizeMediaPath(pdfDocUrl.trim());
    let updatedPdfs = [...(currentLesson.pdfs || [])];
    if (editingPdfId) {
      updatedPdfs = updatedPdfs.map(p => {
        if (p.id === editingPdfId) {
          return {
            ...p,
            title: pdfDocTitle.trim(),
            fileUrl: normalizedPdfUrl,
            author: pdfDocAuthor.trim() || undefined,
            size: pdfDocSize.trim() || undefined
          };
        }
        return p;
      });
    } else {
      const newPdf: PDFDocument = {
        id: `pdf-${Date.now()}`,
        lessonId: currentLesson.id,
        title: pdfDocTitle.trim(),
        fileUrl: normalizedPdfUrl,
        author: pdfDocAuthor.trim() || undefined,
        size: pdfDocSize.trim() || '2.5 MB',
        pageCount: 12
      };
      updatedPdfs.push(newPdf);
    }
    const updated = { ...currentLesson, pdfs: updatedPdfs };
    await saveUpdatedLesson(updated, editingPdfId ? 'تم تعديل وثيقة PDF بنجاح' : 'تمت إضافة وثيقة PDF بنجاح');
    setPdfModalOpen(false);
  };

  const handleDeletePdf = (pdfId: string) => {
    const target = (currentLesson.pdfs || []).find(p => p.id === pdfId);
    setDeleteConfirm({
      isOpen: true,
      type: 'pdf',
      id: pdfId,
      itemName: target ? target.title : 'وثيقة PDF'
    });
  };

  // Confirm Delete Dialog state for all items in LessonPage
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    type: 'section' | 'audio' | 'video' | 'pdf' | 'quiz';
    id: string;
    itemName: string;
  } | null>(null);

  const handleConfirmDeleteExecute = async () => {
    if (!deleteConfirm) return;
    const { type, id } = deleteConfirm;
    if (type === 'section') {
      const updatedSections = (currentLesson.sections || []).filter(s => s.id !== id);
      await saveUpdatedLesson({ ...currentLesson, sections: updatedSections }, 'تم حذف المحور بنجاح');
    } else if (type === 'audio') {
      const updatedAudios = (currentLesson.audios || []).filter(a => a.id !== id);
      await saveUpdatedLesson({ ...currentLesson, audios: updatedAudios }, 'تم حذف التسجيل الصوتي بنجاح');
    } else if (type === 'video') {
      const updatedVideos = (currentLesson.videos || []).filter(v => v.id !== id);
      await saveUpdatedLesson({ ...currentLesson, videos: updatedVideos }, 'تم حذف الفيديو بنجاح');
    } else if (type === 'pdf') {
      const updatedPdfs = (currentLesson.pdfs || []).filter(p => p.id !== id);
      await saveUpdatedLesson({ ...currentLesson, pdfs: updatedPdfs }, 'تم حذف وثيقة PDF بنجاح');
    } else if (type === 'quiz') {
      const currentQuiz = currentLesson.quiz ? [...currentLesson.quiz] : [];
      const updatedQuiz = currentQuiz.filter(q => q.id !== id);
      await saveUpdatedLesson({ ...currentLesson, quiz: updatedQuiz }, 'تم حذف السؤال من الاختبار بنجاح');
    }
    setDeleteConfirm(null);
  };

  // Interactive Quiz CRUD state & handlers
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [quizQText, setQuizQText] = useState('');
  const [quizOptions, setQuizOptions] = useState<string[]>(['', '', '', '']);
  const [quizCorrectIndex, setQuizCorrectIndex] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('');

  const handleOpenAddQuizQuestion = () => {
    setEditingQuestionId(null);
    setQuizQText('');
    setQuizOptions(['', '', '', '']);
    setQuizCorrectIndex(0);
    setQuizExplanation('');
    setQuizModalOpen(true);
  };

  const handleOpenEditQuizQuestion = (q: QuizQuestion) => {
    setEditingQuestionId(q.id);
    setQuizQText(q.question);
    const opts = q.options && q.options.length >= 2 ? [...q.options] : ['', ''];
    while (opts.length < 4) opts.push('');
    setQuizOptions(opts);
    setQuizCorrectIndex(q.correctAnswer || 0);
    setQuizExplanation(q.explanation || '');
    setQuizModalOpen(true);
  };

  const handleSaveQuizQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizQText.trim()) return;
    const filteredOpts = quizOptions.map(o => o.trim()).filter(Boolean);
    if (filteredOpts.length < 2) {
      showToast('يرجى إدخال خيارين على الأقل');
      return;
    }
    const currentQuiz = currentLesson.quiz ? [...currentLesson.quiz] : [];
    if (editingQuestionId) {
      const updatedQuiz = currentQuiz.map(q => q.id === editingQuestionId ? {
        ...q,
        question: quizQText.trim(),
        options: filteredOpts,
        correctAnswer: Math.min(quizCorrectIndex, filteredOpts.length - 1),
        explanation: quizExplanation.trim() || undefined
      } : q);
      await saveUpdatedLesson({ ...currentLesson, quiz: updatedQuiz }, 'تم تعديل سؤال الاختبار بنجاح');
    } else {
      const newQ: QuizQuestion = {
        id: `q-${Date.now()}`,
        question: quizQText.trim(),
        options: filteredOpts,
        correctAnswer: Math.min(quizCorrectIndex, filteredOpts.length - 1),
        explanation: quizExplanation.trim() || undefined
      };
      await saveUpdatedLesson({ ...currentLesson, quiz: [...currentQuiz, newQ] }, 'تمت إضافة السؤال الجديد للاختبار بنجاح');
    }
    setQuizModalOpen(false);
  };

  // Interactive Quiz Template Downloads & File Import State
  const [importedPreviewQuestions, setImportedPreviewQuestions] = useState<QuizQuestion[] | null>(null);
  const [isImportingQuiz, setIsImportingQuiz] = useState(false);

  // 1. Download Excel (CSV with UTF-8 BOM) Question Template
  const handleDownloadExcelTemplate = () => {
    const headers = ['رقم السؤال', 'نص السؤال', 'الخيار 1 (الجواب الصحيح الأول دائماً)', 'الخيار 2', 'الخيار 3', 'الخيار 4', 'التعليل الأكاديمي'];
    const sampleRows = [
      [
        '1',
        'ما هو الحكم الفقهي للعقود الذكية المستوفية للأركان والشروط الشرعية؟',
        'الجواز والصحة مع اشتراط انضباط الخوارزميات بالقواعد الشرعية',
        'المنع والتحريم بجميع أشكالها وتطبيقاتها',
        'الكراهة التنزيلية فقط لجهالة الشفرة',
        'التوقف لعدم وجود نص صريح في المتقدمين',
        'الأصل في المعاملات والعقود الإباحة والصحة ما لم تصادم نصاً قطعياً أو مقصداً شرعياً معتبراً'
      ],
      [
        '2',
        'ما هو الدور الرئيس لتقنية سلسلة الكتل (البلوكشين) في توثيق الأوقاف؟',
        'تحقيق الشفافية ومنع التلاعب بسجلات وحجج الوقف تاريخياً',
        'إلغاء الحاجة لناظر الوقف وإدارته نهائياً',
        'تحويل الأوقاف إلى عملات مشفرة للمضاربة المالية',
        'حصر إدارة الوقف في جهات تقنية أجنبية فقط',
        'سلسلة الكتل توفر سجلاً غير قابل للتعديل يضمن بقاء أصل الوقف ومصارفه الشرعية على مر العصور'
      ]
    ];

    const csvContent = '\uFEFF' + [
      headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
      ...sampleRows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `نموذج_أسئلة_إكسل_${currentLesson.title.slice(0, 20).replace(/[^\w\u0600-\u06FF]/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('تم تحميل نموذج إكسل (CSV) للأسئلة بنجاح');
  };

  // 2. Download Word (DOC) Question Template
  const handleDownloadWordTemplate = () => {
    const docHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset="utf-8">
<title>نموذج أسئلة الاختبار التفاعلي</title>
<style>
  body { font-family: 'Calibri', 'Arial', sans-serif; direction: rtl; text-align: right; margin: 40px; color: #1e293b; }
  h1 { color: #0f172a; border-bottom: 2px solid #f59e0b; padding-bottom: 8px; font-size: 20pt; }
  .instructions { background: #fef3c7; border: 1px solid #f59e0b; padding: 12px; border-radius: 6px; font-size: 11pt; margin-bottom: 24px; }
  .q-box { border: 1px solid #cbd5e1; padding: 14px; margin-bottom: 18px; border-radius: 8px; background: #f8fafc; }
  .q-title { font-weight: bold; font-size: 13pt; color: #0f172a; margin-bottom: 10px; }
  .opt { margin: 6px 0; font-size: 11pt; }
  .opt-correct { color: #047857; font-weight: bold; background: #d1fae5; padding: 2px 6px; border-radius: 4px; }
  .explanation { font-style: italic; color: #475569; margin-top: 8px; font-size: 10.5pt; }
</style>
</head>
<body>
<h1>نموذج إعداد أسئلة الاختبار التفاعلي الأكاديمي</h1>
<div class="instructions">
  <strong>إرشادات ملء النموذج:</strong><br>
  - اكتب رقم السؤال واسم السؤال في سطر مستقل.<br>
  - أسفله مباشرة اكتب 4 خيارات (أجوبة).<br>
  - <strong>تنبيه مهم:</strong> الخيار الأول (1) هو دائماً الجواب الصحيح، يليه الخيارات الثلاثة الأخرى.<br>
  - يمكنك كتابة التعليل الأكاديمي بعد الخيارات إن رغبت.<br>
  - عند الانتهاء، احفظ الملف واستورده مباشرة في المنصة عبر زر "استيراد ملف الأسئلة".
</div>

<div class="q-box">
  <div class="q-title">السؤال 1: ما هو الحكم الفقهي للعقود الذكية المستوفية للأركان والشروط الشرعية؟</div>
  <div class="opt"><span class="opt-correct">1. الجواز والصحة مع اشتراط انضباط الخوارزميات بالقواعد الشرعية</span> (الجواب الصحيح)</div>
  <div class="opt">2. المنع والتحريم بجميع أشكالها وتطبيقاتها</div>
  <div class="opt">3. الكراهة التنزيلية فقط لجهالة الشفرة</div>
  <div class="opt">4. التوقف لعدم وجود نص صريح في المتقدمين</div>
  <div class="explanation"><strong>التعليل الأكاديمي:</strong> الأصل في المعاملات والعقود الإباحة والصحة ما لم تصادم نصاً قطعياً أو مقصداً شرعياً معتبراً.</div>
</div>

<div class="q-box">
  <div class="q-title">السؤال 2: ما هو الدور الرئيس لتقنية سلسلة الكتل (البلوكشين) في توثيق الأوقاف؟</div>
  <div class="opt"><span class="opt-correct">1. تحقيق الشفافية ومنع التلاعب بسجلات وحجج الوقف تاريخياً</span> (الجواب الصحيح)</div>
  <div class="opt">2. إلغاء الحاجة لناظر الوقف وإدارته نهائياً</div>
  <div class="opt">3. تحويل الأوقاف إلى عملات مشفرة للمضاربة المالية</div>
  <div class="opt">4. حصر إدارة الوقف في جهات تقنية أجنبية فقط</div>
  <div class="explanation"><strong>التعليل الأكاديمي:</strong> سلسلة الكتل توفر سجلاً غير قابل للتعديل يضمن بقاء أصل الوقف ومصارفه الشرعية على مر العصور.</div>
</div>

<hr>
<h3>صيغة نصية بديلة يمكن كتابتها في وورد أو ملف نصي:</h3>
<p>
السؤال 1: ما هو الحكم الفقهي للعقود الذكية المستوفية للأركان والشروط الشرعية؟<br>
1. الجواز والصحة مع اشتراط انضباط الخوارزميات بالقواعد الشرعية<br>
2. المنع والتحريم بجميع أشكالها وتطبيقاتها<br>
3. الكراهة التنزيلية فقط لجهالة الشفرة<br>
4. التوقف لعدم وجود نص صريح في المتقدمين<br>
التعليل: الأصل في المعاملات والعقود الإباحة والصحة ما لم تصادم نصاً قطعياً أو مقصداً شرعياً معتبراً.<br>
<br>
السؤال 2: ما هو الدور الرئيس لتقنية سلسلة الكتل (البلوكشين) في توثيق الأوقاف؟<br>
1. تحقيق الشفافية ومنع التلاعب بسجلات وحجج الوقف تاريخياً<br>
2. إلغاء الحاجة لناظر الوقف وإدارته نهائياً<br>
3. تحويل الأوقاف إلى عملات مشفرة للمضاربة المالية<br>
4. حصر إدارة الوقف في جهات تقنية أجنبية فقط<br>
التعليل: سلسلة الكتل توفر سجلاً غير قابل للتعديل يضمن بقاء أصل الوقف ومصارفه الشرعية على مر العصور.<br>
</p>
</body>
</html>`;

    const blob = new Blob([docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `نموذج_أسئلة_وورد_${currentLesson.title.slice(0, 20).replace(/[^\w\u0600-\u06FF]/g, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('تم تحميل نموذج وورد (DOC) للأسئلة بنجاح');
  };

  // 3. Robust File Importer (Supports CSV, Word HTML/DOC, and Text files)
  const handleImportQuestionsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImportingQuiz(true);
    try {
      const rawText = await file.text();
      const parsed: QuizQuestion[] = [];

      // Determine parser: CSV vs Text/DOC
      const isCsv = file.name.endsWith('.csv') || rawText.includes('","') || (rawText.includes(',') && rawText.includes('\n'));
      
      if (isCsv) {
        // Parse CSV lines
        const lines = rawText.split(/\r?\n/).filter(l => l.trim().length > 0);
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          // CSV regex parser matching quoted or non-quoted cells
          const cells: string[] = [];
          let currentCell = '';
          let inQuotes = false;
          for (let c = 0; c < line.length; c++) {
            const char = line[c];
            if (char === '"') {
              if (inQuotes && line[c + 1] === '"') {
                currentCell += '"';
                c++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              cells.push(currentCell.trim());
              currentCell = '';
            } else {
              currentCell += char;
            }
          }
          cells.push(currentCell.trim());

          // Skip header row if contains 'رقم' or 'question'
          if (i === 0 && (cells[0]?.includes('رقم') || cells[0]?.toLowerCase().includes('question') || cells[1]?.includes('نص'))) {
            continue;
          }

          // If row has >= 5 cells: [num, question, opt1, opt2, opt3, opt4, explanation?] or [question, opt1, opt2, opt3, opt4]
          let qText = '';
          let opts: string[] = [];
          let explanation = '';

          if (cells.length >= 6) {
            // Usually [order, question, opt1, opt2, opt3, opt4, explanation]
            qText = cells[1];
            opts = [cells[2], cells[3], cells[4], cells[5]].filter(Boolean);
            explanation = cells[6] || '';
          } else if (cells.length >= 5) {
            // [question, opt1, opt2, opt3, opt4]
            qText = cells[0];
            opts = [cells[1], cells[2], cells[3], cells[4]].filter(Boolean);
          }

          if (qText && opts.length >= 2) {
            parsed.push({
              id: `q-imp-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
              question: qText.replace(/^["'\s]+|["'\s]+$/g, ''),
              options: opts.map(o => o.replace(/^["'\s]+|["'\s]+$/g, '')),
              correctAnswer: 0, // In this model, option 1 is always the correct answer!
              explanation: explanation ? explanation.replace(/^["'\s]+|["'\s]+$/g, '') : undefined
            });
          }
        }
      }

      // If CSV didn't match or file is .doc / .txt
      if (parsed.length === 0) {
        // Strip HTML if it's Word HTML
        const cleanText = rawText.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<[^>]+>/g, '\n')
          .replace(/&nbsp;/g, ' ');

        // Split text into blocks by "السؤال" or "سؤال" or "س " or empty lines
        const lines = cleanText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        
        let currentQ: string | null = null;
        let currentOpts: string[] = [];
        let currentExp: string = '';

        const flushQuestion = () => {
          if (currentQ && currentOpts.length >= 2) {
            parsed.push({
              id: `q-imp-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
              question: currentQ,
              options: currentOpts.slice(0, 4),
              correctAnswer: 0, // First choice is correct answer
              explanation: currentExp ? currentExp.trim() : undefined
            });
          }
          currentQ = null;
          currentOpts = [];
          currentExp = '';
        };

        for (const line of lines) {
          // Check if question header: "السؤال 1:" or "سؤال 1:" or "Q1:"
          const qMatch = line.match(/^(?:السؤال|سؤال|س|Question|Q)\s*\d*\s*[:.\-]\s*(.+)$/i);
          if (qMatch) {
            flushQuestion();
            currentQ = qMatch[1].trim();
            continue;
          }

          // Check if choice: "1.", "2.", "3.", "4." or "1-", "2-", or "أ.", "ب.", "ج.", "د."
          const optMatch = line.match(/^(?:[1-4]|[أ-دa-d])\s*[:.\-)]\s*(.+)$/i);
          if (optMatch && currentQ) {
            // Remove "(الجواب الصحيح)" note if present in template
            const cleanedOpt = optMatch[1].replace(/\(الجواب الصحيح.*?\)/g, '').trim();
            currentOpts.push(cleanedOpt);
            continue;
          }

          // Check if explanation: "التعليل:" or "الشرح:"
          const expMatch = line.match(/^(?:التعليل|التعليل الأكاديمي|الشرح|التوضيح|Explanation)\s*[:.\-]\s*(.+)$/i);
          if (expMatch && currentQ) {
            currentExp = expMatch[1].trim();
            continue;
          }
        }
        flushQuestion();
      }

      if (parsed.length === 0) {
        showToast('لم يتم العثور على أسئلة مطابقة للنموذج في الملف. يرجى مراجعة نموذج إكسل أو وورد');
      } else {
        setImportedPreviewQuestions(parsed);
      }
    } catch {
      showToast('تعذر قراءة ملف الأسئلة، يرجى التأكد من صيغة الملف');
    } finally {
      setIsImportingQuiz(false);
      // Reset input value
      e.target.value = '';
    }
  };

  // Confirm appending imported questions to current quiz
  const handleConfirmAppendImportedQuestions = async () => {
    if (!importedPreviewQuestions || importedPreviewQuestions.length === 0) return;
    const existing = currentLesson.quiz ? [...currentLesson.quiz] : [];
    const updatedQuiz = [...existing, ...importedPreviewQuestions];
    await saveUpdatedLesson(
      { ...currentLesson, quiz: updatedQuiz },
      `تم استيراد ${importedPreviewQuestions.length} أسئلة وإضافتها بنجاح إلى الاختبار`
    );
    setImportedPreviewQuestions(null);
  };

  const [activeTab, setActiveTab] = useState<'content' | 'audios' | 'videos' | 'pdfs' | 'quiz' | 'discussions'>('content');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Comments state
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const isCompleted = Boolean(currentLesson && progress?.completedLessonIds.includes(currentLesson.id));

  // Current lesson index in subject
  const currentIndex = currentSubject.lessons.findIndex(l => l.id === currentLesson.id);
  const prevLesson = currentIndex > 0 ? currentSubject.lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < currentSubject.lessons.length - 1 ? currentSubject.lessons[currentIndex + 1] : null;

  // Record lesson visit in user/guest progress (strictly once per lesson visit)
  const lastRecordedVisitRef = React.useRef<string>('');
  useEffect(() => {
    if (currentLesson?.id && currentSubject?.id) {
      const visitKey = `${currentLesson.id}::${currentSubject.id}`;
      if (lastRecordedVisitRef.current === visitKey) return;
      lastRecordedVisitRef.current = visitKey;
      recordLessonVisited(currentLesson.id, currentSubject.id);
    }
  }, [currentLesson?.id, currentSubject?.id, recordLessonVisited]);

  // Initialize accordions only when switching to a different lesson
  useEffect(() => {
    if (lesson?.sections) {
      const initial: Record<string, boolean> = {};
      lesson.sections.forEach((sec, idx) => {
        initial[sec.id] = idx === 0; // First section open
      });
      setOpenSections(initial);
    }
  }, [lesson?.id]);

  // Fetch comments only when lesson.id changes
  useEffect(() => {
    fetch(`/api/lessons/${lesson.id}/comments`)
      .then(res => res.json())
      .then(data => {
        if (data.comments) setComments(data.comments);
      })
      .catch(() => {});
  }, [lesson.id]);

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleComplete = async () => {
    await toggleLessonCompleted(currentLesson.id, currentSubject.id);
    if (!isCompleted) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    }
  };

  const handleAnswerSelect = (questionId: string, optionIdx: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleQuizSubmit = async () => {
    if (!currentLesson.quiz || currentLesson.quiz.length === 0) return;

    let correctCount = 0;
    currentLesson.quiz.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / currentLesson.quiz.length) * 100);
    setQuizScore(scorePercentage);
    setQuizSubmitted(true);
    await submitQuizScore(currentLesson.id, scorePercentage);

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
    <div className="py-0 md:py-8 bg-transparent min-h-screen transition-colors animate-in fade-in duration-200">
      <div className="max-w-7xl mx-auto px-0 md:px-6 lg:px-8 space-y-0 md:space-y-8">
        
        {/* Clickable Interactive Breadcrumb Navigation & Top Action Bar (Desktop only; consolidated in floating corner menu on mobile) */}
        <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <nav className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-xs p-2 bg-slate-200/80 dark:bg-slate-900 rounded-2xl px-3 border border-slate-300/60 dark:border-slate-800 shadow-xs max-w-full">
            <button 
              type="button"
              onClick={onNavigateHome || onBackToSemesters || onBackToSubject}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-amber-600 dark:hover:text-amber-400 font-bold transition-all cursor-pointer"
              title="العودة إلى الصفحة الرئيسية للمنصة"
            >
              <Home className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>الرئيسية</span>
            </button>

            <span className="text-slate-400 font-bold">/</span>

            <button
              type="button"
              onClick={onBackToSemester || onBackToSubject}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 font-bold shadow-xs transition-all cursor-pointer"
              title={`العودة إلى ${semester.title}`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              <span>{semester.title.split(':')[0]}</span>
            </button>

            <span className="text-slate-400 font-bold">/</span>

            <button
              type="button"
              onClick={onBackToSubject}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-amber-600 dark:hover:text-amber-400 font-bold transition-all cursor-pointer"
              title={`العودة إلى مقرر ${subject.title}`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              <span>{subject.title}</span>
            </button>

            <span className="text-slate-400 font-bold">/</span>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-900 dark:text-amber-300 font-extrabold max-w-[220px] sm:max-w-[280px] truncate">
              <span>{currentLesson.title}</span>
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
            {(() => {
              const isBookmarked = Boolean(progress?.bookmarkedLessonIds?.includes(currentLesson.id));
              return (
                <button
                  type="button"
                  onClick={async () => {
                    await toggleBookmarkLesson(currentLesson.id);
                    showToast(isBookmarked ? 'تمت إزالة الدرس من المحفوظات' : 'تم حفظ الدرس في قائمة المراجعة');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors shadow-xs cursor-pointer ${
                    isBookmarked
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400'
                  }`}
                  title={isBookmarked ? 'إزالة من المحفوظات للمراجعة' : 'حفظ الدرس للرجوع إليه لاحقاً'}
                >
                  {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{isBookmarked ? 'محفوظ للمراجعة' : 'حفظ للمراجعة'}</span>
                </button>
              );
            })()}

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-amber-500/30 bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors shadow-xs cursor-pointer"
              title="مشاركة رابط الدرس أو نسخه أو إرساله عبر واتساب"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>مشاركة رابط الدرس</span>
            </button>

            <button
              onClick={handleToggleComplete}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                isCompleted
                  ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 ${isCompleted ? 'text-white' : 'text-emerald-500'}`} />
              <span>{isCompleted ? 'مكتمل بنجاح' : 'تحديد كمكتمل'}</span>
            </button>

            <button
              onClick={onBackToSubject}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-xs"
            >
              {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>العودة لدروس المادة</span>
            </button>
          </div>
        </div>

        {/* Lesson Hero Banner (Desktop only) */}
        <div className="hidden md:block p-8 sm:p-10 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-medium">
                <button 
                  onClick={onBackToSubject}
                  className="hover:underline font-bold text-amber-300"
                >
                  {subject.title}
                </button>
                <span>·</span>
                <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-white">الدرس {currentLesson.order}</span>
                {currentLesson.durationMinutes && (
                  <>
                    <span>·</span>
                    <span>{currentLesson.durationMinutes} دقيقة</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
                {currentLesson.title}
              </h1>

              {currentLesson.titleEn && (
                <p className="text-sm font-sans text-amber-300/80 font-medium tracking-wide">
                  {currentLesson.titleEn}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
                {hasValidResearcherName(currentLesson.researcherStudent) && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-amber-400" />
                      <span>إعداد: <strong className="text-white">{currentLesson.researcherStudent}</strong></span>
                    </div>
                    <span className="text-slate-500">|</span>
                  </>
                )}
                <div className="flex items-center gap-1.5">
                  {!hasValidResearcherName(currentLesson.researcherStudent) && (
                    <UserCheck className="w-4 h-4 text-amber-400" />
                  )}
                  <span>
                    {getProfessorCreditLabel(currentSubject.professor, currentSubject.professorTitle)}{' '}
                    <strong className="text-amber-300">{currentSubject.professor}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
              {(canEditCurriculum || canManageMedia) && currentLesson.thumbnail && (
                <button
                  type="button"
                  onClick={() => handleCopyField(currentLesson.thumbnail!)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-amber-200 border border-white/15 text-xs font-bold transition-all cursor-pointer"
                  title="نسخ رابط الصورة المصغرة للدرس"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ رابط الصورة المصغرة</span>
                </button>
              )}

              {/* Supervisor Edit Button */}
              {canEditCurriculum && (
                <button
                  type="button"
                  onClick={handleOpenHeaderModal}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition-all shadow-md cursor-pointer"
                  title="تعديل عنوان الدرس وبياناته والصورة المصغرة"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>تعديل بيانات وعنوان الدرس</span>
                </button>
              )}

              {/* Quick Listen Button if audios exist */}
              {currentLesson.audios && currentLesson.audios.length > 0 && (
                <button
                  onClick={() => setActiveTab('audios')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <Headphones className="w-4 h-4" />
                  <span>الاستماع الصوتي ({currentLesson.audios.length})</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tab Controls Bar (Desktop only; consolidated in corner menu on mobile) */}
        <div className="hidden md:flex p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl items-center gap-2 overflow-x-auto shadow-sm">
          <button
            onClick={() => setActiveTab('content')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'content'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>المحتوى النصي الأكاديمي</span>
          </button>

          {/* Dedicated Audio Lectures Tab */}
          <button
            onClick={() => setActiveTab('audios')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'audios'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Headphones className="w-4 h-4" />
            <span>المحاضرات الصوتية ({currentLesson.audios ? currentLesson.audios.length : 0})</span>
          </button>

          {/* Video Lectures Tab */}
          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'videos'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>المحاضرات المرئية ({currentLesson.videos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pdfs')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'pdfs'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>ملفات PDF ({currentLesson.pdfs.length})</span>
          </button>

          {((currentLesson.quiz && currentLesson.quiz.length > 0) || canEditCurriculum || canManageQuizzes) && (
            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                activeTab === 'quiz'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>الاختبار التفاعلي ({currentLesson.quiz?.length || 0} أسئلة)</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('discussions')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'discussions'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>المناقشات والتقييم ({comments.length})</span>
          </button>
        </div>

        {/* Large Page Content Area (Fullscreen on Mobile) */}
        <div className="bg-white dark:bg-slate-900 border-0 md:border border-slate-200 dark:border-slate-800 rounded-none md:rounded-3xl p-4 pb-24 sm:p-6 md:p-10 shadow-none md:shadow-sm space-y-6 md:space-y-8 min-h-screen md:min-h-0">

          {/* Minimal Clean Mobile Lesson Title Header */}
          <div className="md:hidden pb-4 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-amber-600 dark:text-amber-400">
              <span className="truncate">{currentSubject.title}</span>
              <span className="font-mono bg-amber-500/10 px-2 py-0.5 rounded shrink-0">
                الدرس {currentLesson.order}
              </span>
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white leading-snug">
              {currentLesson.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {hasValidResearcherName(currentLesson.researcherStudent) ? `${currentLesson.researcherStudent} · ` : ''}
              {getProfessorCreditLabel(currentSubject.professor, currentSubject.professorTitle)} {currentSubject.professor}
            </p>
          </div>
          
          {/* TAB 1: TEXT CONTENT */}
          {activeTab === 'content' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-500" />
                    <span>المحاور والمضامين النصية الأكاديمية ({currentLesson.sections.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    مضامين الدرس والقواعد الفقهية والتطبيقات الرقمية التخصصية
                  </p>
                </div>

                {canEditCurriculum && (
                  <button
                    type="button"
                    onClick={handleOpenAddSection}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة محور نصي جديد</span>
                  </button>
                )}
              </div>

              {currentLesson.summary && (
                <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                      خلاصة المحور التأسيسي
                    </h4>
                    <button
                      type="button"
                      onClick={() => handleCopyWithCitation(currentLesson.summary || '')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800 text-[11px] font-bold transition-colors cursor-pointer"
                      title="نسخ الخلاصة مع التوثيق الأكاديمي"
                    >
                      <Copy className="w-3 h-3" />
                      <span>نسخ مع التوثيق</span>
                    </button>
                  </div>
                  <ShariaFormattedText text={currentLesson.summary} className="text-sm" />
                </div>
              )}

              {/* Accordion Sections in Large Page Format */}
              <div className="space-y-4">
                {currentLesson.sections.map((section, idx) => {
                  const isOpen = openSections[section.id];
                  return (
                    <div 
                      key={section.id} 
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
                    >
                      <div className="w-full flex items-center justify-between p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <button
                          type="button"
                          onClick={() => toggleSection(section.id)}
                          className="flex items-center gap-3 text-start flex-1 cursor-pointer"
                        >
                          <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-base font-bold text-slate-900 dark:text-white">
                            {section.title}
                          </span>
                        </button>

                        <div className="flex items-center gap-2 shrink-0 mr-2">
                          <button
                            type="button"
                            onClick={() => handleCopyWithCitation(`${section.title}\n${section.body}`)}
                            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-700 dark:text-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                            title="نسخ المحور أو الاقتباس مع التوثيق الأكاديمي"
                          >
                            <Copy className="w-3 h-3 text-amber-500" />
                            <span>نسخ التوثيق</span>
                          </button>

                          {canEditCurriculum && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEditSection(section)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                title="تعديل هذا المحور"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSection(section.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="حذف هذا المحور"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleSection(section.id)}
                            className="p-1 text-slate-500 cursor-pointer"
                          >
                            {isOpen ? (
                              <ChevronUp className="w-5 h-5 text-slate-500" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-slate-500" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-5">
                          {section.type === 'quote' ? (
                            <blockquote className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-300/40 dark:border-amber-900/40 my-1">
                              <div className="flex items-start gap-3">
                                <Quote className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
                                <div className="flex-1 space-y-2">
                                  <ShariaFormattedText text={section.body} isQuote />
                                  {section.quoteAuthor && (
                                    <footer className="mt-2 text-xs font-sans not-italic text-amber-700 dark:text-amber-400 font-bold">
                                      — {section.quoteAuthor}
                                    </footer>
                                  )}
                                </div>
                              </div>
                            </blockquote>
                          ) : (
                            <ShariaFormattedText text={section.body} />
                          )}

                          {section.type === 'table' && section.tableData && (
                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 my-4">
                              <table className="w-full text-right text-xs sm:text-sm">
                                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                                  <tr>
                                    {section.tableData.headers.map((h, hIdx) => (
                                      <th key={hIdx} className="p-3.5 border-b border-slate-200 dark:border-slate-700">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                  {section.tableData.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="p-3.5">
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                            <span className="text-[11px] text-slate-400">
                              {currentSubject.title} · {currentLesson.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyWithCitation(section.body)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-500 hover:text-slate-950 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800 text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>نسخ الاقتباس مع التوثيق الأكاديمي</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Personal Academic Notes Editor */}
              <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <StickyNote className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        ملاحظاتي الأكاديمية على هذا الدرس
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        تُحفظ تلقائياً في «مذكراتي الأكاديمية» داخل لوحة الطالب للمراجعة والطباعة قبل الامتحانات
                      </p>
                    </div>
                  </div>
                  {progress?.lessonNotes?.[currentLesson.id]?.updatedAt && (
                    <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      آخر حفظ: {new Date(progress.lessonNotes[currentLesson.id].updatedAt).toLocaleDateString('ar-MA')}
                    </span>
                  )}
                </div>

                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={e => setNoteDraft(e.target.value)}
                  placeholder="اكتب خلاصة الدرس، الفوائد الأصولية، أو الأسئلة البحثية التي ترغب بالرجوع إليها لاحقاً..."
                  className="w-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-amber-500 leading-relaxed"
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSavingNote}
                    onClick={handleSavePersonalNote}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-amber-400 dark:text-slate-950 text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isSavingNote ? 'جاري الحفظ...' : 'حفظ في مذكراتي الأكاديمية'}</span>
                  </button>
                </div>
              </div>

              {/* Automatic Completion Status & Suggested Next Step Banner */}
              <div className={`p-5 sm:p-6 rounded-2xl border space-y-4 ${
                isCompleted
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60'
                  : 'bg-gradient-to-l from-amber-50/80 via-white to-sky-50/70 dark:from-amber-950/20 dark:via-slate-900 dark:to-sky-950/20 border-amber-200/80 dark:border-amber-900/50'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Compass className="w-5 h-5" />}
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isCompleted
                          ? 'تم توثيق إتمامك لهذا الدرس بنجاح'
                          : 'أنهيت قراءة المحاور؟ إليك الخطوة التالية المقترحة'}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {isCompleted
                          ? (nextLesson
                              ? `يمكنك الآن الانتقال إلى الدرس التالي: «${nextLesson.title}» أو مراجعة الاختبار والوثائق.`
                              : 'أتممت آخر دروس هذا المقرر بنجاح — يمكنك مراجعة إفادة إتمام المادة في لوحة الطالب.')
                          : ((currentLesson.audios?.length || 0) > 0
                              ? 'استمع للمحاضرة الصوتية المرفقة أو اختبر فهمك عبر الاختبار التفاعلي، ثم حدّد الدرس كمكتمل.'
                              : (currentLesson.quiz?.length || 0) > 0
                                ? 'اختبر استيعابك في الاختبار التفاعلي للدرس أو راجع المراجع المرفقة.'
                                : 'اضغط «تحديد كمكتمل» لحساب هذا الدرس ضمن نسبة تقدمك وانتقل للمحور الموالي.')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                    }`}
                  >
                    {isCompleted ? '✓ درس مكتمل' : 'تحديد الدرس كمكتمل'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  {(currentLesson.audios?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('audios')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      <span>الانتقال للمحاضرة الصوتية ({currentLesson.audios.length})</span>
                    </button>
                  )}
                  {(currentLesson.videos?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('videos')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-400/30 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>المحاضرات المرئية ({currentLesson.videos.length})</span>
                    </button>
                  )}
                  {(currentLesson.pdfs?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('pdfs')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>المراجع المرفقة ({currentLesson.pdfs.length})</span>
                    </button>
                  )}
                  {(currentLesson.quiz?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('quiz')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>اختبر فهمك ({currentLesson.quiz?.length})</span>
                    </button>
                  )}
                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => onSelectLesson(nextLesson)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold cursor-pointer transition-colors mr-auto"
                    >
                      <span>الدرس التالي: {nextLesson.title}</span>
                      {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRightIcon className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PDFS */}
          {activeTab === 'pdfs' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-500" />
                    <span>المراجع والوثائق التوثيقية الملحقة ({currentLesson.pdfs.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    قراءة فورية لملفات PDF دون مغادرة المنصة مع إمكانية التحميل
                  </p>
                </div>

                {(canEditCurriculum || canManagePdfs) && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleOpenAddPdf}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة وثيقة PDF</span>
                    </button>
                  </div>
                )}
              </div>

              {currentLesson.pdfs.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  لا توجد ملفات PDF مضافة لهذا الدرس حالياً.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {currentLesson.pdfs.map(pdf => (
                    <div 
                      key={pdf.id}
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between space-y-4 hover:border-amber-400/60 transition-all card-hover-3d"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 flex-1">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {pdf.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {pdf.author ? `الباحث: ${pdf.author}` : 'وثيقة مرجعية'} · {pdf.size || '3.2 MB'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {(() => {
                          const isPdfSaved = Boolean(progress?.bookmarkedPdfIds?.includes(pdf.id));
                          return (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await toggleBookmarkPdf(pdf.id);
                                  showToast(isPdfSaved ? 'تمت إزالة الوثيقة من المحفوظات' : 'تم حفظ الوثيقة للمراجعة لاحقاً');
                                }}
                                className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                                  isPdfSaved
                                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                                }`}
                                title={isPdfSaved ? 'إزالة من المحفوظات' : 'حفظ الوثيقة للمراجعة لاحقاً'}
                              >
                                {isPdfSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenPdf(pdf)}
                                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                                <span>عرض وقراءة المرجع داخل المنصة</span>
                              </button>
                            </div>
                          );
                        })()}

                        {(canEditCurriculum || canManagePdfs) && (
                          <div className="flex items-center justify-end gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditPdf(pdf)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                              title="تعديل رابط وبيانات الملف"
                            >
                              <Edit3 className="w-3 h-3 text-amber-500" />
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePdf(pdf.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                              title="حذف هذا الملف"
                            >
                              <Trash2 className="w-3 h-3 text-rose-500" />
                              <span>حذف</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AUDIOS */}
          {activeTab === 'audios' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Headphones className="w-5 h-5 text-amber-500" />
                    <span>المحاضرات والتسجيلات الصوتية ({currentLesson.audios ? currentLesson.audios.length : 0})</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    استماع مباشر للمحاضرة الصوتية من المنصة مع أزرار التحكم الكاملة في الصوت وسرعة القراءة
                  </p>
                </div>

                {(canEditCurriculum || canManageMedia) && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleOpenAddAudio}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة تسجيل صوتي</span>
                    </button>
                  </div>
                )}
              </div>

              <AudioPlayerSection 
                audios={currentLesson.audios || []} 
                defaultSpeaker={subject.professor} 
                lessonTitle={currentLesson.title}
                canEdit={canEditCurriculum || canManageMedia}
                onEditAudio={handleOpenEditAudio}
                onDeleteAudio={handleDeleteAudio}
                mobileNavigationItems={[
                  { id: 'content', label: 'المحتوى النصي', active: false, onClick: () => setActiveTab('content') },
                  { id: 'audios', label: `الصوتيات (${currentLesson.audios?.length || 0})`, active: true, onClick: () => setActiveTab('audios') },
                  { id: 'videos', label: `المرئيات (${currentLesson.videos.length})`, active: false, onClick: () => setActiveTab('videos') },
                  { id: 'pdfs', label: `ملفات PDF (${currentLesson.pdfs.length})`, active: false, onClick: () => setActiveTab('pdfs') },
                  ...((currentLesson.quiz && currentLesson.quiz.length > 0) || canEditCurriculum || canManageQuizzes
                    ? [{ id: 'quiz', label: `الاختبار (${currentLesson.quiz?.length || 0})`, active: false, onClick: () => setActiveTab('quiz') }]
                    : []),
                  { id: 'discussions', label: `المناقشات (${comments.length})`, active: false, onClick: () => setActiveTab('discussions') }
                ]}
                onExitMobileAudio={() => setActiveTab('content')}
              />
            </div>
          )}

          {/* TAB 4: VIDEOS */}
          {activeTab === 'videos' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Video className="w-5 h-5 text-rose-500" />
                    <span>المحاضرات المرئية المدمجة ({currentLesson.videos.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    مشاهدة فيديو يوتيوب داخل الموقع دون الانتقال إلى يوتيوب مع إمكانية تعديل الروابط والصور
                  </p>
                </div>

                {(canEditCurriculum || canManageMedia) && (
                  <button
                    type="button"
                    onClick={handleOpenAddVideo}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة محاضرة مرئية</span>
                  </button>
                )}
              </div>

              {currentLesson.videos.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  لا توجد فيديوهات مضافة لهذا الدرس حالياً.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentLesson.videos.map((video, vIdx) => (
                    <div 
                      key={video.id}
                      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:border-amber-400/60 transition-all card-hover-3d flex flex-col justify-between"
                    >
                      <div 
                        onClick={() => onOpenVideo(video)}
                        className="relative aspect-video bg-slate-900 overflow-hidden flex items-center justify-center cursor-pointer"
                      >
                        <IslamicTechThumbnail 
                          code={subject.code}
                          title={video.title}
                          index={vIdx}
                          size="sm"
                          imageUrl={getVideoThumbnailUrl(video.youtubeUrl, video.thumbnail)}
                        />
                        <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-colors pointer-events-none" />
                        <div className="absolute w-14 h-14 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform pointer-events-none">
                          <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
                        </div>
                        <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/80 text-white font-mono text-xs z-10">
                          {video.duration}
                        </span>
                      </div>

                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div 
                          onClick={() => onOpenVideo(video)}
                          className="space-y-1 cursor-pointer"
                        >
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {video.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {video.speaker ? `المحاضر: ${video.speaker}` : 'محاضرة أكاديمية تفاعلية'}
                          </p>
                        </div>

                        {(canEditCurriculum || canManageMedia) && (
                          <div
                            onClick={e => e.stopPropagation()}
                            className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800"
                          >
                            <button
                              type="button"
                              onClick={() => handleCopyField(video.youtubeUrl)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 text-slate-600 dark:text-slate-300 text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                              title="نسخ رابط الفيديو"
                            >
                              <Copy className="w-3 h-3" />
                              <span>نسخ رابط الفيديو</span>
                            </button>
                            {getVideoThumbnailUrl(video.youtubeUrl, video.thumbnail) && (
                              <button
                                type="button"
                                onClick={() => handleCopyField(getVideoThumbnailUrl(video.youtubeUrl, video.thumbnail)!)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 text-slate-600 dark:text-slate-300 text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                title="نسخ رابط الصورة المصغرة للفيديو"
                              >
                                <ImageIcon className="w-3 h-3" />
                                <span>نسخ رابط الصورة المصغرة</span>
                              </button>
                            )}
                          </div>
                        )}

                        {(canEditCurriculum || canManageMedia) && (
                          <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => handleOpenEditVideo(video)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                              title="تعديل رابط الفيديو والصورة المصغرة"
                            >
                              <Edit3 className="w-3 h-3 text-amber-500" />
                              <span>تعديل الرابط والصورة</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVideo(video.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                              title="حذف هذا الفيديو"
                            >
                              <Trash2 className="w-3 h-3 text-rose-500" />
                              <span>حذف</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: INTERACTIVE ACADEMIC QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span>الاختبار الأكاديمي التفاعلي ({currentLesson.quiz?.length || 0} أسئلة)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    أجب عن الأسئلة للتحقق من استيعابك للمحور الشرعي والحوسبي
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(canEditCurriculum || canManageQuizzes) && (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenAddQuizQuestion}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="إضافة سؤال يدوي جديد للاختبار"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة سؤال</span>
                      </button>

                      {/* Download Excel Template */}
                      <button
                        type="button"
                        onClick={handleDownloadExcelTemplate}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="تحميل نموذج أسئلة إكسل جاهز للتعبئة (CSV)"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>نموذج إكسل</span>
                      </button>

                      {/* Download Word Template */}
                      <button
                        type="button"
                        onClick={handleDownloadWordTemplate}
                        className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="تحميل نموذج أسئلة وورد قابل للتحرير (DOC)"
                      >
                        <FileText className="w-4 h-4" />
                        <span>نموذج وورد</span>
                      </button>

                      {/* Import Questions File */}
                      <label className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>{isImportingQuiz ? 'جاري الفحص...' : 'استيراد الأسئلة'}</span>
                        <input
                          type="file"
                          accept=".csv,.txt,.doc,.docx"
                          onChange={handleImportQuestionsFile}
                          className="hidden"
                          disabled={isImportingQuiz}
                        />
                      </label>
                    </>
                  )}

                  {quizScore !== null && (
                    <div className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 ${
                      quizScore >= 60 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      <Award className="w-4 h-4" />
                      <span>النتيجة: {quizScore}%</span>
                    </div>
                  )}
                </div>
              </div>

              {(!currentLesson.quiz || currentLesson.quiz.length === 0) ? (
                <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs text-slate-500">لا توجد أسئلة مضافة في هذا الاختبار الأكاديمي حالياً.</p>
                  {(canEditCurriculum || canManageQuizzes) && (
                    <button
                      type="button"
                      onClick={handleOpenAddQuizQuestion}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة أول سؤال للاختبار</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {currentLesson.quiz.map((q, qIdx) => (
                    <div 
                      key={q.id}
                      className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          <span className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                            {qIdx + 1}
                          </span>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            {q.question}
                          </h4>
                        </div>

                        {(canEditCurriculum || canManageQuizzes) && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenEditQuizQuestion(q)}
                              className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 transition-colors cursor-pointer"
                              title="تعديل هذا السؤال والخيارات والتعليل"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm({
                                isOpen: true,
                                type: 'quiz',
                                id: q.id,
                                itemName: `السؤال ${qIdx + 1}: ${q.question}`
                              })}
                              className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white transition-colors cursor-pointer"
                              title="حذف هذا السؤال"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 pt-1">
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
                              className={`p-3.5 rounded-xl border text-start text-xs sm:text-sm transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && q.explanation && (
                        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400">
                          <strong className="text-slate-800 dark:text-slate-200">التعليل الأكاديمي: </strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {currentLesson.quiz && currentLesson.quiz.length > 0 && (
                <div className="flex items-center gap-3 pt-3">
                  {!quizSubmitted ? (
                    <button
                      onClick={handleQuizSubmit}
                      disabled={Object.keys(selectedAnswers).length === 0}
                      className="px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
                    >
                      تأكيد الإجابات واحتساب النتيجة
                    </button>
                  ) : (
                    <button
                      onClick={handleResetQuiz}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>إعادة حل الاختبار</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: DISCUSSIONS */}
          {activeTab === 'discussions' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <form onSubmit={handleAddComment} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 shadow-sm">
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
                  placeholder="اكتب ملاحظاتك العلمية أو تساؤلاتك حول محتوى الدرس..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />

                <button
                  type="submit"
                  disabled={!newComment.trim() || commentSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors shadow-sm"
                >
                  نشر التعليق
                </button>
              </form>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  تعليقات الزملاء والأساتذة ({comments.length})
                </h4>

                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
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
                          <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded font-medium">
                            {c.userRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400">
                          {Array.from({ length: c.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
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

        {/* Previous & Next Lesson In-Page Navigation Bar (Desktop only; inside floating corner menu on mobile) */}
        <div className="hidden md:block p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          {/* Desktop view */}
          <div className="flex items-center justify-between gap-4">
            {prevLesson ? (
              <button
                onClick={() => onSelectLesson(prevLesson)}
                className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-600 transition-colors cursor-pointer max-w-[280px] truncate"
              >
                {isRtl ? <ChevronRightIcon className="w-4 h-4 shrink-0" /> : <ChevronLeft className="w-4 h-4 shrink-0" />}
                <span className="truncate">الدرس السابق: {prevLesson.title}</span>
              </button>
            ) : (
              <span className="text-xs text-slate-400">بداية المقرر</span>
            )}

            <button
              onClick={onBackToSubject}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              فهرس جميع دروس المقرر
            </button>

            {nextLesson ? (
              <button
                onClick={() => onSelectLesson(nextLesson)}
                className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 transition-colors cursor-pointer max-w-[280px] truncate"
              >
                <span className="truncate">الدرس التالي: {nextLesson.title}</span>
                {isRtl ? <ChevronLeft className="w-4 h-4 shrink-0" /> : <ChevronRightIcon className="w-4 h-4 shrink-0" />}
              </button>
            ) : (
              <span className="text-xs text-emerald-600 font-bold">نهاية المقرر</span>
            )}
          </div>
        </div>

        {/* Consolidated Mobile Corner Navigation Button + Popover Menu (shown for non-audio views or empty audio tab; AudioPlayerSection provides its own fullscreen corner menu when audios exist) */}
        {(activeTab !== 'audios' || !(currentLesson.audios && currentLesson.audios.length > 0)) && (
          <div className="md:hidden">
            {showMobileCornerMenu && (
              <>
                <div
                  className="fixed inset-0 z-[58] bg-slate-950/50 backdrop-blur-xs"
                  onClick={() => setShowMobileCornerMenu(false)}
                />
                <div className="fixed bottom-20 left-4 right-4 max-w-sm z-[60] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-4 space-y-3 animate-in slide-in-from-bottom-4 duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate max-w-[230px]">
                      {currentLesson.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMobileCornerMenu(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Lesson Tabs Switcher */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'content' as const, label: '📝 المحتوى النصي' },
                      { id: 'audios' as const, label: `🎧 صوتي (${currentLesson.audios?.length || 0})` },
                      { id: 'videos' as const, label: `🎥 مرئي (${currentLesson.videos.length})` },
                      { id: 'pdfs' as const, label: `📑 PDF (${currentLesson.pdfs.length})` },
                      ...((currentLesson.quiz && currentLesson.quiz.length > 0) || canEditCurriculum || canManageQuizzes
                        ? [{ id: 'quiz' as const, label: `❓ اختبار (${currentLesson.quiz?.length || 0})` }]
                        : []),
                      { id: 'discussions' as const, label: `💬 مناقشات (${comments.length})` }
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setShowMobileCornerMenu(false);
                        }}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-bold text-start transition-colors cursor-pointer ${
                          activeTab === item.id
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Quick Actions: Complete + Bookmark + Share */}
                  <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={async () => {
                        await handleToggleComplete();
                        setShowMobileCornerMenu(false);
                      }}
                      className={`px-2 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{isCompleted ? 'مكتمل' : 'إتمام'}</span>
                    </button>

                    {(() => {
                      const isSaved = Boolean(progress?.bookmarkedLessonIds?.includes(currentLesson.id));
                      return (
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleBookmarkLesson(currentLesson.id);
                            showToast(isSaved ? 'تمت الإزالة من المحفوظات' : 'تم حفظ الدرس للمراجعة');
                            setShowMobileCornerMenu(false);
                          }}
                          className={`px-2 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                            isSaved
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 shrink-0" /> : <Bookmark className="w-3.5 h-3.5 shrink-0" />}
                          <span>{isSaved ? 'محفوظ' : 'حفظ'}</span>
                        </button>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => {
                        setShowMobileCornerMenu(false);
                        setShareModalOpen(true);
                      }}
                      className="px-2 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>مشاركة</span>
                    </button>
                  </div>

                  {/* Prev / Next */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={!prevLesson}
                      onClick={() => {
                        if (prevLesson) {
                          setShowMobileCornerMenu(false);
                          onSelectLesson(prevLesson);
                        }
                      }}
                      className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-slate-800 dark:text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                      <span>الدرس السابق</span>
                    </button>
                    <button
                      type="button"
                      disabled={!nextLesson}
                      onClick={() => {
                        if (nextLesson) {
                          setShowMobileCornerMenu(false);
                          onSelectLesson(nextLesson);
                        }
                      }}
                      className="px-2.5 py-2 rounded-xl bg-amber-500 disabled:opacity-40 text-slate-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>الدرس التالي</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Back Hierarchy & Authorized Edit */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    {canEditCurriculum && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMobileCornerMenu(false);
                          handleOpenHeaderModal();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل بيانات وعنوان الدرس</span>
                      </button>
                    )}

                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setShowMobileCornerMenu(false);
                          (onNavigateHome || onBackToSemesters || onBackToSubject)();
                        }}
                        className="px-2 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer truncate"
                      >
                        الرئيسية
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMobileCornerMenu(false);
                          (onBackToSemester || onBackToSubject)();
                        }}
                        className="px-2 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer truncate"
                      >
                        {semester.title.split(':')[0]}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMobileCornerMenu(false);
                          onBackToSubject();
                        }}
                        className="px-2 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold cursor-pointer truncate"
                      >
                        دروس المادة
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowMobileCornerMenu(prev => !prev)}
              className="fixed bottom-4 left-4 z-[61] w-12 h-12 rounded-2xl bg-slate-900 dark:bg-amber-500 text-amber-400 dark:text-slate-950 shadow-2xl border border-amber-500/40 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              title="قائمة التنقل والخيارات"
            >
              {showMobileCornerMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        )}

      </div>

      {/* 1. EDIT LESSON HEADER & THUMBNAIL MODAL */}
      {headerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  تعديل بيانات وعنوان الدرس والصورة المصغرة
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHeaderModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHeaderModal} className="space-y-4">
              {/* Thumbnail Selector */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-500" />
                    <span>الصورة المصغرة للدرس (Thumbnail)</span>
                  </label>
                  {hdrThumbnail && (
                    <button
                      type="button"
                      onClick={() => setHdrThumbnail('')}
                      className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>العودة للتصميم الهندسي</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-32 h-20 rounded-xl overflow-hidden shrink-0 border border-amber-500/30 bg-slate-900 shadow-sm relative">
                    <IslamicTechThumbnail
                      code={`D-${currentLesson.order}`}
                      title={hdrTitle || currentLesson.title}
                      index={currentLesson.order}
                      size="sm"
                      imageUrl={hdrThumbnail}
                    />
                  </div>

                  <div className="flex-1 w-full">
                    <MediaLinkField
                      label="رابط الصورة المصغرة (Google Drive / مباشر / media)"
                      value={hdrThumbnail}
                      onChange={setHdrThumbnail}
                      quickPath="media\images\example.jpg"
                      placeholder="رابط مباشر / Google Drive / أو media\images\example.jpg"
                      onCopied={showToast}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان الدرس الرئيسي *
                </label>
                <input
                  type="text"
                  required
                  value={hdrTitle}
                  onChange={e => setHdrTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-500/25 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-amber-500" />
                    <span>رابط الدرس المباشر (تعديل الرابط باسم الدرس)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setHdrSlug(slugifyLessonId(hdrTitle, getOtherLessonIds()))}
                    className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                  >
                    توليد تلقائي من عنوان الدرس
                  </button>
                </div>
                <input
                  type="text"
                  value={hdrSlug}
                  onChange={e => setHdrSlug(e.target.value)}
                  dir="ltr"
                  placeholder="مثال: توظيف-الذكاء-الاصطناعي-في-التدقيق-اللغوي"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                />
                <p className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                  .../lesson/{sanitizeCustomSlug(hdrSlug) || currentLesson.id}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  العنوان الثانوي / اللاتيني (اختياري)
                </label>
                <input
                  type="text"
                  value={hdrTitleEn}
                  onChange={e => setHdrTitleEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  معدّ الدرس (الاسم)
                </label>
                <input
                  type="text"
                  value={hdrResearcher}
                  onChange={e => setHdrResearcher(e.target.value)}
                  placeholder="مثال: الطالب امبارك العواد"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    الأستاذ المشرف على المادة
                  </label>
                  <input
                    type="text"
                    value={hdrProfessor}
                    onChange={e => setHdrProfessor(e.target.value)}
                    placeholder="مثال: د . مولاي عبد الله قاسمي"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المادة/التخصص المرتبط بالأستاذ
                  </label>
                  <input
                    type="text"
                    value={hdrProfessorTitle}
                    onChange={e => setHdrProfessorTitle(e.target.value)}
                    placeholder="مثال: أصول التعامل مع الذكاء الاصطناعي"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الملخص البيداغوجي للدرس
                </label>
                <textarea
                  rows={3}
                  value={hdrSummary}
                  onChange={e => setHdrSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setHeaderModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ التعديلات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. TEXT SECTION MODAL (إضافة وتعديل المحتوى النصي) */}
      {sectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingSectionId ? 'تعديل المحور والمحتوى النصي' : 'إضافة محور نصي جديد للدرس'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSectionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان المحور النصي *
                </label>
                <input
                  type="text"
                  required
                  value={secTitle}
                  onChange={e => setSecTitle(e.target.value)}
                  placeholder="مثال: التأصيل الفقهي لمفهوم العقود الذكية"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نوع العرض
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSecType('text')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      secType === 'text' 
                        ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    فقرة أكاديمية
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecType('quote')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      secType === 'quote' 
                        ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    اقتباس / نص شرعي
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecType('table')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      secType === 'table' 
                        ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    مقارنة وجدول
                  </button>
                </div>
              </div>

              {secType === 'quote' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    قائل الاقتباس أو المصدر
                  </label>
                  <input
                    type="text"
                    value={secAuthor}
                    onChange={e => setSecAuthor(e.target.value)}
                    placeholder="مثال: الإمام الشاطبي - الموافقات"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  المحتوى والنص الأكاديمي الشامل *
                </label>
                <textarea
                  rows={8}
                  required
                  value={secBody}
                  onChange={e => setSecBody(e.target.value)}
                  placeholder="اكتب المحتوى النصي الأكاديمي، التفريعات، الأدلة، والتطبيقات الرقمية..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSectionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingSectionId ? 'تحديث المحور' : 'إضافة المحور'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. AUDIO ITEM MODAL (إضافة وتعديل المحاضرات الصوتية) */}
      {audioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Headphones className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingAudioId ? 'تعديل المحاضرة الصوتية' : 'إضافة محاضرة صوتية جديدة'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAudioModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAudio} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان التسجيل الصوتي *
                </label>
                <input
                  type="text"
                  required
                  value={audTitle}
                  onChange={e => setAudTitle(e.target.value)}
                  placeholder="مثال: تسجيل المحاضرة التفاعلية - الجزء الأول"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <MediaLinkField
                label="رابط الملف الصوتي (Google Drive / مباشر / media)"
                value={audUrl}
                onChange={setAudUrl}
                quickPath="media\audios\example.mp3"
                placeholder="رابط مباشر / Google Drive / أو media\audios\example.mp3"
                onCopied={showToast}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المحاضر / المتحدث
                  </label>
                  <input
                    type="text"
                    value={audSpeaker}
                    onChange={e => setAudSpeaker(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المدة التقديرية
                  </label>
                  <input
                    type="text"
                    value={audDuration}
                    onChange={e => setAudDuration(e.target.value)}
                    placeholder="مثال: 18:30"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAudioModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingAudioId ? 'حفظ التعديل' : 'إضافة التسجيل'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. VIDEO ITEM MODAL (إضافة وتعديل المحاضرات المرئية وتغيير الرابط والصور) */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-rose-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingVideoId ? 'تعديل رابط المحاضرة المرئية والصورة' : 'إضافة محاضرة مرئية جديدة'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان المحاضرة المرئية *
                </label>
                <input
                  type="text"
                  required
                  value={vidTitle}
                  onChange={e => setVidTitle(e.target.value)}
                  placeholder="مثال: الشرح المرئي لضوابط الفتوى الرقمية"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <MediaLinkField
                label="رابط الفيديو (Google Drive أو YouTube أو مسار media)"
                value={vidUrl}
                onChange={setVidUrl}
                quickPath="media\videos\example.mp4"
                placeholder="رابط يوتيوب أو Google Drive أو media\videos\example.mp4"
                onCopied={showToast}
                required
              />

              {/* Video Thumbnail */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-rose-500" />
                    <span>الصورة المصغرة للفيديو (Thumbnail)</span>
                  </label>
                  {vidThumbnail && (
                    <button
                      type="button"
                      onClick={() => setVidThumbnail('')}
                      className="text-[11px] text-rose-500 hover:underline cursor-pointer"
                    >
                      مسح الصورة
                    </button>
                  )}
                </div>

                <MediaLinkField
                  label="رابط الصورة المصغرة للفيديو (Google Drive / مباشر / media)"
                  value={vidThumbnail}
                  onChange={setVidThumbnail}
                  quickPath="media\images\example.jpg"
                  placeholder="رابط مباشر / Google Drive / أو media\images\example.jpg"
                  onCopied={showToast}
                />

                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/60">
                  <div className="w-24 h-16 rounded-xl overflow-hidden bg-slate-900 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-xs relative">
                    <IslamicTechThumbnail
                      code={subject.code}
                      title={vidTitle || 'معاينة'}
                      index={1}
                      size="sm"
                      imageUrl={getVideoThumbnailUrl(vidUrl, vidThumbnail)}
                    />
                  </div>
                  <div className="flex-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {vidThumbnail ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">صورة مصغرة مخصصة محددة</span>
                    ) : getVideoThumbnailUrl(vidUrl) ? (
                      <span className="text-amber-600 dark:text-amber-400 font-bold">يتم استخدام الصورة المصغرة المستخرجة تلقائياً من الفيديو</span>
                    ) : (
                      <span>سيتم استخراج صورة الفيديو تلقائياً بمجرد إدخال رابط يوتيوب أو Google Drive</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المحاضر
                  </label>
                  <input
                    type="text"
                    value={vidSpeaker}
                    onChange={e => setVidSpeaker(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المدة
                  </label>
                  <input
                    type="text"
                    value={vidDuration}
                    onChange={e => setVidDuration(e.target.value)}
                    placeholder="25:00"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingVideoId ? 'حفظ التعديلات' : 'إضافة الفيديو'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. PDF ITEM MODAL (تعديل رابط الملف والبيانات واستيراده) */}
      {pdfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingPdfId ? 'تعديل رابط وبيانات ملف PDF' : 'إضافة وثيقة PDF جديدة'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePdf} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان الوثيقة أو الكتاب *
                </label>
                <input
                  type="text"
                  required
                  value={pdfDocTitle}
                  onChange={e => setPdfDocTitle(e.target.value)}
                  placeholder="مثال: مطبوعة فقه المعاملات المالية الحديثة"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <MediaLinkField
                label="رابط ملف PDF (Google Drive أو رابط مباشر أو مسار media)"
                value={pdfDocUrl}
                onChange={setPdfDocUrl}
                quickPath="media\pdf\example.pdf"
                placeholder="https://drive.google.com/... أو media\pdf\example.pdf"
                onCopied={showToast}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    المؤلف / الباحث
                  </label>
                  <input
                    type="text"
                    value={pdfDocAuthor}
                    onChange={e => setPdfDocAuthor(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    حجم الملف التقريبي
                  </label>
                  <input
                    type="text"
                    value={pdfDocSize}
                    onChange={e => setPdfDocSize(e.target.value)}
                    placeholder="2.5 MB"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPdfModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingPdfId ? 'تحديث الوثيقة' : 'إضافة الوثيقة'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUIZ QUESTION CREATE/EDIT MODAL */}
      {quizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingQuestionId ? 'تعديل سؤال الاختبار الأكاديمي' : 'إضافة سؤال اختباري جديد'}
                </h3>
              </div>
              <button
                onClick={() => setQuizModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuizQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نص السؤال الأكاديمي *
                </label>
                <textarea
                  rows={2}
                  required
                  value={quizQText}
                  onChange={e => setQuizQText(e.target.value)}
                  placeholder="مثال: ما هو التكييف الفقهي للكيانات الذكية المستقلة؟"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  خيارات الإجابة (اختر الدائرة بجانب الإجابة الصحيحة):
                </label>
                {quizOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={quizCorrectIndex === idx}
                      onChange={() => setQuizCorrectIndex(idx)}
                      className="w-4 h-4 text-amber-500 accent-amber-500 cursor-pointer"
                      title="تحديد كإجابة صحيحة"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={e => {
                        const newOpts = [...quizOptions];
                        newOpts[idx] = e.target.value;
                        setQuizOptions(newOpts);
                      }}
                      placeholder={`الخيار ${idx + 1} ${idx < 2 ? '(مطلوب)' : '(اختياري)'}`}
                      required={idx < 2}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  التعليل الأكاديمي والتوجيه الشرعي (يظهر للطالب بعد الحل)
                </label>
                <textarea
                  rows={2}
                  value={quizExplanation}
                  onChange={e => setQuizExplanation(e.target.value)}
                  placeholder="تعليل صحة الإشارة وعزوها الفقهي المقاصدي..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuizModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingQuestionId ? 'حفظ تعديلات السؤال' : 'إضافة السؤال'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMPORTED QUESTIONS PREVIEW & CONFIRMATION MODAL */}
      {importedPreviewQuestions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  معاينة الأسئلة المكتشفة ({importedPreviewQuestions.length} سؤال)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setImportedPreviewQuestions(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-amber-50/80 dark:bg-amber-950/30 rounded-2xl border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
              <p className="font-bold">تأكيد الإضافة إلى أسئلة الدرس:</p>
              <p className="text-[11px] opacity-90">
                سيتم حفظ هذه الأسئلة وإضافتها إلى جانب الأسئلة السابقة ({currentLesson.quiz?.length || 0} أسئلة حالية).
                وفق هذا النموذج، الخيار الأول لكل سؤال هو الإجابة الصحيحة دائماً.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {importedPreviewQuestions.map((q, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white">{q.question}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px]">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-1.5 px-2 rounded-lg border ${
                          oIdx === 0
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/50 text-emerald-800 dark:text-emerald-200 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-mono ml-1">{oIdx + 1}.</span>
                        <span>{opt}</span>
                        {oIdx === 0 && <span className="text-[9px] bg-emerald-600 text-white px-1 py-0.2 rounded mr-1">صحيح</span>}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="text-[10px] text-slate-500 pt-1">
                      <strong className="text-slate-700 dark:text-slate-300">التعليل: </strong>{q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => setImportedPreviewQuestions(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmAppendImportedQuestions}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>تأكيد إضافة {importedPreviewQuestions.length} أسئلة للاختبار</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        path={getLessonSharePath(currentLesson)}
        title={currentLesson.title}
        subtitle={currentSubject.title}
        onCopied={showToast}
      />

      {/* CONFIRM DELETE MODAL FOR ALL ITEMS IN LESSON PAGE */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteConfirm?.isOpen)}
        title={
          deleteConfirm?.type === 'section' ? 'تأكيد حذف المحور النصي' :
          deleteConfirm?.type === 'audio' ? 'تأكيد حذف التسجيل الصوتي' :
          deleteConfirm?.type === 'video' ? 'تأكيد حذف المحاضرة المرئية' :
          deleteConfirm?.type === 'pdf' ? 'تأكيد حذف وثيقة PDF' :
          'تأكيد حذف السؤال'
        }
        message="هل أنت متأكد من رغبتك في حذف هذا العنصر نهائياً من الدرس؟ لن يمكن التراجع عن هذا الإجراء."
        itemName={deleteConfirm?.itemName}
        confirmLabel="نعم، تأكيد الحذف"
        cancelLabel="إلغاء"
        onConfirm={handleConfirmDeleteExecute}
        onClose={() => setDeleteConfirm(null)}
      />
      {toastMessage && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${
            toastType === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-500/60'
              : 'bg-slate-900 text-white border-amber-500/40'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${toastType === 'error' ? 'text-rose-400' : 'text-emerald-400'}`} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
