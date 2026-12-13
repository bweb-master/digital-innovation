export type UserRole = 'مشرف' | 'مساعد' | 'طالب' | 'عادي';
export type AssistantPublishMode = 'direct' | 'requires_approval';
export type ContentApprovalStatus = 'approved' | 'pending';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  gender: 'ذكر' | 'أنثى';
  role: UserRole;
  avatar?: string;
  createdAt: string;
  studentId?: string;
  assignedRoles?: string[];
  publishMode?: AssistantPublishMode;
  phone?: string;
  bio?: string;
}

export interface GuestProfile {
  firstName: string;
  lastName: string;
  gender: 'ذكر' | 'أنثى';
  trackNote?: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface PDFDocument {
  id: string;
  lessonId: string;
  title: string;
  fileUrl: string;
  size?: string;
  pageCount?: number;
  author?: string;
}

export interface VideoItem {
  id: string;
  lessonId: string;
  title: string;
  youtubeUrl: string;
  duration: string;
  thumbnail?: string;
  speaker?: string;
}

export interface AudioItem {
  id: string;
  lessonId: string;
  title: string;
  audioUrl: string;
  duration?: string;
  speaker?: string;
  description?: string;
}

export interface LessonContentSection {
  id: string;
  title: string;
  body: string;
  type?: 'text' | 'table' | 'quote' | 'reference';
  tableData?: { headers: string[]; rows: string[][] };
  quoteAuthor?: string;
}

export interface Lesson {
  id: string;
  subjectId: string;
  title: string;
  titleEn?: string;
  researcherStudent?: string;
  summary?: string;
  thumbnail?: string;
  sections: LessonContentSection[];
  pdfs: PDFDocument[];
  videos: VideoItem[];
  audios: AudioItem[];
  quiz?: QuizQuestion[];
  durationMinutes?: number;
  order: number;
  updatedAt?: string;
  createdAt?: string;
  approvalStatus?: ContentApprovalStatus;
  submittedByUserId?: string;
  submittedByEmail?: string;
  submittedByName?: string;
  submittedAt?: string;
}

export interface Subject {
  id: string;
  semesterId: string;
  title: string;
  titleEn?: string;
  code: string;
  description: string;
  descriptionEn?: string;
  professor: string;
  professorTitle?: string;
  image?: string;
  credits?: number;
  lessons: Lesson[];
  approvalStatus?: ContentApprovalStatus;
  submittedByUserId?: string;
  submittedByEmail?: string;
  submittedByName?: string;
  submittedAt?: string;
}

export interface Semester {
  id: string;
  title: string;
  titleEn: string;
  code: 'S1' | 'S2' | 'S3' | 'S4';
  description: string;
  subjects: Subject[];
}

export interface LessonNoteEntry {
  text: string;
  updatedAt: string;
}

export interface PdfReadingPosition {
  pageNote?: string;
  zoom?: number;
  updatedAt: string;
}

export interface StudentProgress {
  userId: string;
  completedLessonIds: string[];
  visitedLessonIds?: string[];
  lastLessonId?: string;
  lastSubjectId?: string;
  quizScores: Record<string, number>; // latest score per lessonId -> percentage
  bestQuizScores?: Record<string, number>; // highest score per lessonId -> percentage
  bookmarkedLessonIds?: string[];
  bookmarkedPdfIds?: string[];
  lessonNotes?: Record<string, LessonNoteEntry>; // lessonId -> personal note
  audioPositions?: Record<string, number>; // audioId -> playback seconds
  videoPositions?: Record<string, number>; // videoId -> playback seconds
  pdfPositions?: Record<string, PdfReadingPosition>; // pdfId -> last zoom/page note
  downloadedPdfs: string[];
  updatedAt: string;
}

export interface LessonComment {
  id: string;
  lessonId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  content: string;
  createdAt: string;
  rating?: number;
}

export interface StudentResearcher {
  id: string;
  name: string;
  gender: 'ذكر' | 'أنثى';
  roleTitle: string; // e.g. "طالب باحث" / "طالبة باحثة"
  cohort?: string; // e.g. "الفوج الأول" / "2025-2027"
  researchTopic?: string;
  avatarSilhouette?: string;
  bio?: string;
}

export interface SupervisorInfo {
  name: string;
  title: string;
  affiliation: string;
  bio: string;
  avatar?: string;
}

export type PlatformFontFamily =
  | 'Cairo'
  | 'Amiri'
  | 'Tajawal'
  | 'Readex Pro'
  | 'Noto Naskh Arabic';

export type PlatformSoundStyle = 'chime' | 'wood' | 'pop';
export type PlatformReadingTheme = 'warm' | 'parchment' | 'crisp';
export type PlatformParagraphSpacing = 'compact' | 'balanced' | 'wide';
export type PlatformAudioSpeed = 1 | 1.25 | 1.5;

export interface PlatformUiSettings {
  fontFamily: PlatformFontFamily;
  fontSizePx: number;
  lineHeight: number;
  justifyText: boolean;
  highlightShariaTexts: boolean;
  paragraphSpacing: PlatformParagraphSpacing;
  defaultAudioSpeed: PlatformAudioSpeed;
  clickSoundEnabled: boolean;
  navigationSoundEnabled: boolean;
  soundStyle: PlatformSoundStyle;
  soundVolume: number;
  readingTheme: PlatformReadingTheme;
  showIslamicPattern: boolean;
  animationsEnabled: boolean;
  smoothScroll: boolean;
}

export interface PlatformComponentVisibility {
  showSearchBar: boolean;
  showHeroStats: boolean;
  showLatestLessons: boolean;
  showResearchersBanner: boolean;
  showAiTutor: boolean;
  showFooterSocials: boolean;
  showMasterCertificate?: boolean;
}

export interface PlatformPageBackground {
  presetId?: string;
  imageUrl?: string;
  opacity?: number; // 0.05 to 0.45
}

export interface PlatformBackgrounds {
  platform?: PlatformPageBackground;
  semesters?: PlatformPageBackground;
  about?: PlatformPageBackground;
  library?: PlatformPageBackground;
  lessons?: PlatformPageBackground;
}

export interface PlatformInfo {
  platformName?: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutDescription: string;
  vision: string;
  mission: string;
  goals: string[];
  facultyName: string;
  universityName: string;
  city: string;
  heroBadgeText?: string;
  heroDescription?: string;
  introVideoUrl?: string;
  heroImage?: string;
  pageBackgrounds?: PlatformBackgrounds;
  contactEmail?: string;
  youtubeChannelUrl?: string;
  officialWebsiteUrl?: string;
  footerCopyrightText?: string;
  componentsVisibility?: PlatformComponentVisibility;
  defaultUiSettings?: Partial<PlatformUiSettings>;
  supervisor: SupervisorInfo;
  researchers: StudentResearcher[];
}

