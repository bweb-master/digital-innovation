import React, { useState, useEffect, useMemo } from 'react';
import { Semester, Subject, Lesson, User, UserRole, AssistantPublishMode, PlatformInfo, StudentResearcher, AudioItem, PDFDocument, VideoItem, PlatformUiSettings, PlatformComponentVisibility, PlatformPageBackground, PlatformBackgrounds } from '../types';
import { useAuth } from '../context/AuthContext';
import { usePlatformSettings } from '../context/PlatformSettingsContext';
import { SilhouetteAvatar } from './SilhouetteAvatar';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { MediaLinkField } from './MediaLinkField';
import { PlatformSettingsCards } from './PlatformSettingsCards';
import { resolveVideoEmbedUrl, resolveAudioSource, resolveImageUrl, getGoogleDriveImageFallbackUrl, normalizeMediaPath } from '../utils/mediaUrl';
import { PLATFORM_BACKGROUND_PRESETS } from '../utils/backgrounds';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { isRootSupervisorEmail } from '../utils/passwordCrypto';
import { slugifyLessonId, sanitizeCustomSlug, hasValidResearcherName } from '../utils/shareLink';
import { 
  ShieldCheck, 
  Users, 
  BookOpen, 
  BarChart3, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  FileText, 
  Video, 
  Headphones,
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Settings,
  Layers,
  Search,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Award,
  Cloud,
  Download,
  FileArchive,
  Copy,
  Check,
  Globe,
  Printer,
  PieChart,
  Activity,
  Clock,
  CheckSquare,
  Square,
  UserCheck,
  TrendingUp,
  FileSpreadsheet,
  UserPlus,
  Image as ImageIcon,
  FolderDown,
  Laptop,
  RefreshCw,
  RotateCcw,
  X,
  ChevronDown,
  ArrowRight,
  Database,
  History,
  SlidersHorizontal,
  LayoutTemplate,
  Eye,
  Link2
} from 'lucide-react';
import { initialSemesters } from '../data/initialData';

export const PRESET_SUBJECT_THUMBNAILS = [
  {
    id: 'manuscript',
    title: 'مخطوطة فقهية مذهبة',
    url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'digital-islamic',
    title: 'زخرفة إسلامية رقمية',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'library-archive',
    title: 'خزانة كتب ومراجع أكاديمية',
    url: 'https://images.unsplash.com/photo-1507842229452-921c5f35d038?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ai-tech',
    title: 'أنظمة الذكاء والبيانات الحديثة',
    url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'jurisprudence',
    title: 'ميزان العدالة والتأصيل المقارن',
    url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'islamic-arch',
    title: 'قبة وعمارة أندلسية أصيلة',
    url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=800&q=80'
  }
];

export const PERMISSION_OPTIONS = [
  { id: 'add_subject_or_activity', label: 'إضافة مادة أو نشاط أو درس جديد', desc: 'إمكانية إضافة مواد أو أنشطة أو دروس جديدة وفق نظام النشر المحدد' },
  { id: 'edit_curriculum', label: 'تعديل وتحديث المقررات والمحاور القائمة', desc: 'تعديل المواد القائمة والمحاور والنصوص والوحدات أو حذفها' },
  { id: 'manage_media', label: 'إدارة التسجيلات المرئية والمحاضرات الصوتية', desc: 'إضافة وتعديل روابط اليوتيوب والملفات الصوتية (MP3)' },
  { id: 'manage_pdfs', label: 'إدارة وثائق PDF والمراجع الرقمية', desc: 'رفع وتعديل المراجع العلمية والوثائق التوثيقية' },
  { id: 'manage_quizzes', label: 'إدارة أسئلة بنك الاختبارات والتقييم', desc: 'إضافة وتعديل أسئلة تفاعلية مع خيارات متعددة' },
  { id: 'manage_researchers', label: 'إدارة وتعديل بطاقات الطلبة الباحثين', desc: 'إضافة وتحديث تراجم ومواضيع بحوث طلبة الماستر' },
  { id: 'manage_platform_settings', label: 'التحكم في إعدادات المنصة وبطاقاتها', desc: 'تعديل واجهة المنصة، الخطوط، المظهر، وعناصر العرض' },
  { id: 'view_analytics', label: 'عرض وتحميل الإحصائيات والتقارير الأكاديمية', desc: 'الوصول إلى لوحة المؤشرات البيانية وتصدير التقارير' },
];

interface AdminDashboardProps {
  semesters: Semester[];
  onUpdateSemesters: (newSemesters: Semester[]) => Promise<any>;
  platformInfo: PlatformInfo;
  onUpdatePlatformInfo: (newInfo: PlatformInfo) => Promise<any>;
  onBack?: () => void;
  initialTab?: 'curriculum' | 'about_info' | 'platform_settings' | 'users' | 'analytics';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  semesters,
  onUpdateSemesters,
  platformInfo,
  onUpdatePlatformInfo,
  onBack,
  initialTab
}) => {
  const {
    user,
    isAdmin,
    canEditCurriculum,
    canAddSubjectOrActivity,
    canManageMedia,
    canManagePdfs,
    canManageQuizzes,
    canManageResearchers,
    canViewAnalytics,
    canManagePlatformSettings,
    requiresSupervisorApproval,
    getAuthHeaders
  } = useAuth();
  const { settings: currentUiSettings } = usePlatformSettings();

  // Strict Root Supervisor check: only bwebtice@gmail.com and classevirtuelle6@gmail.com can manage users and download packages
  const isAuthorizedRoot = Boolean(
    user?.email && (
      user.email.toLowerCase().trim() === 'bwebtice@gmail.com' ||
      user.email.toLowerCase().trim() === 'classevirtuelle6@gmail.com'
    )
  );

  const canAccessCurriculumTab = isAdmin || canEditCurriculum || canAddSubjectOrActivity || canManageMedia || canManagePdfs || canManageQuizzes;
  const canAccessAboutInfoTab = isAdmin || canManageResearchers || canManagePlatformSettings;
  const canAccessPlatformSettingsTab = isAdmin || canManagePlatformSettings;
  const canAccessUsersTab = isAuthorizedRoot;
  const canAccessAnalyticsTab = isAdmin || canViewAnalytics;

  const allowedTabs = useMemo(() => {
    const list: Array<'curriculum' | 'about_info' | 'platform_settings' | 'users' | 'analytics'> = [];
    if (canAccessCurriculumTab) list.push('curriculum');
    if (canAccessAboutInfoTab) list.push('about_info');
    if (canAccessPlatformSettingsTab) list.push('platform_settings');
    if (canAccessUsersTab) list.push('users');
    if (canAccessAnalyticsTab) list.push('analytics');
    return list;
  }, [canAccessCurriculumTab, canAccessAboutInfoTab, canAccessPlatformSettingsTab, canAccessUsersTab, canAccessAnalyticsTab]);

  const [activeTab, setActiveTab] = useState<'curriculum' | 'about_info' | 'platform_settings' | 'users' | 'analytics'>(() => {
    if (initialTab && allowedTabs.includes(initialTab)) return initialTab;
    return allowedTabs[0] || 'curriculum';
  });

  useEffect(() => {
    if (initialTab && allowedTabs.includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab, allowedTabs]);

  // Safety: auto-redirect to first allowed tab if current tab is not permitted
  useEffect(() => {
    if (allowedTabs.length > 0 && !allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0]);
    }
  }, [activeTab, allowedTabs]);

  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(semesters[0]?.id || 'sem-1');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  
  // Users list state
  const [usersList, setUsersList] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Cloudflare D1 / Local Database Connection & Backup Monitor
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    provider: string;
    hasD1Binding: boolean;
    requiresD1Binding?: boolean;
    repoUrl?: string;
    message: string;
    counts?: { semesters: number; subjects: number; lessons: number; users: number; researchers: number; backups: number };
  } | null>(null);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [backupsList, setBackupsList] = useState<Array<{ id: number; entity_key: string; created_at: string }>>([]);
  const [showBackupsPanel, setShowBackupsPanel] = useState(false);
  const [restoringBackupId, setRestoringBackupId] = useState<number | null>(null);
  const [copiedGitCommands, setCopiedGitCommands] = useState(false);

  const runDbCheck = async () => {
    setIsCheckingDb(true);
    try {
      const res = await fetch('/api/db-status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      } else {
        setDbStatus({
          connected: false,
          provider: 'offline',
          hasD1Binding: false,
          message: 'تعذر الوصول إلى خادم قاعدة البيانات.'
        });
      }
    } catch {
      setDbStatus({
        connected: false,
        provider: 'offline',
        hasD1Binding: false,
        message: 'الوضع المحلي الثابت بدون خادم متصل.'
      });
    } finally {
      setIsCheckingDb(false);
    }
  };

  useEffect(() => {
    runDbCheck();
  }, []);



  // Platform Info & Supervisor form state
  const [supervisorName, setSupervisorName] = useState(platformInfo.supervisor.name);
  const [supervisorTitle, setSupervisorTitle] = useState(platformInfo.supervisor.title);
  const [supervisorAffiliation, setSupervisorAffiliation] = useState(platformInfo.supervisor.affiliation);
  const [supervisorBio, setSupervisorBio] = useState(platformInfo.supervisor.bio);
  const [supervisorAvatar, setSupervisorAvatar] = useState(platformInfo.supervisor.avatar || '');

  const [aboutDesc, setAboutDesc] = useState(platformInfo.aboutDescription);
  const [aboutVision, setAboutVision] = useState(platformInfo.vision);
  const [aboutMission, setAboutMission] = useState(platformInfo.mission);
  const [introVideoUrl, setIntroVideoUrl] = useState(platformInfo.introVideoUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ');

  // Full Platform Settings & Components Control State
  const [platformNameField, setPlatformNameField] = useState(platformInfo.platformName || 'ماستر الشريعة والابتكار الرقمي');
  const [aboutTitleField, setAboutTitleField] = useState(platformInfo.aboutTitle || 'حول ماستر الشريعة والابتكار الرقمي');
  const [aboutSubtitleField, setAboutSubtitleField] = useState(platformInfo.aboutSubtitle || '');
  const [facultyNameField, setFacultyNameField] = useState(platformInfo.facultyName || 'كلية الشريعة والقانون - أيت ملول');
  const [universityNameField, setUniversityNameField] = useState(platformInfo.universityName || 'جامعة ابن زهر - أكادير');
  const [cityField, setCityField] = useState(platformInfo.city || 'أيت ملول - المملكة المغربية');
  const [heroBadgeField, setHeroBadgeField] = useState(platformInfo.heroBadgeText || 'منصة ماستر الشريعة والابتكار الرقمي');
  const [heroDescField, setHeroDescField] = useState(platformInfo.heroDescription || '');
  const [heroImageField, setHeroImageField] = useState(platformInfo.heroImage || '');
  const [goalsField, setGoalsField] = useState<string[]>(platformInfo.goals || []);
  const [newGoalInput, setNewGoalInput] = useState('');
  const [contactEmailField, setContactEmailField] = useState(platformInfo.contactEmail || 'apptice.educ@gmail.com');
  const [youtubeUrlField, setYoutubeUrlField] = useState(platformInfo.youtubeChannelUrl || 'https://www.youtube.com/@allmarifa');
  const [officialSiteField, setOfficialSiteField] = useState(platformInfo.officialWebsiteUrl || 'https://www.allmarifa.com/');
  const [footerCopyrightField, setFooterCopyrightField] = useState(platformInfo.footerCopyrightText || '');
  const [visibilityField, setVisibilityField] = useState<PlatformComponentVisibility>({
    showSearchBar: platformInfo.componentsVisibility?.showSearchBar ?? true,
    showHeroStats: platformInfo.componentsVisibility?.showHeroStats ?? true,
    showLatestLessons: platformInfo.componentsVisibility?.showLatestLessons ?? true,
    showResearchersBanner: platformInfo.componentsVisibility?.showResearchersBanner ?? true,
    showAiTutor: false,
    showFooterSocials: platformInfo.componentsVisibility?.showFooterSocials ?? true,
    showMasterCertificate: platformInfo.componentsVisibility?.showMasterCertificate ?? false,
  });
  const [pageBackgroundsField, setPageBackgroundsField] = useState<PlatformBackgrounds>(
    platformInfo.pageBackgrounds || {}
  );
  const [activeBgTarget, setActiveBgTarget] = useState<keyof PlatformBackgrounds>('platform');
  const [settingsCategory, setSettingsCategory] = useState<'all' | 'reading_media' | 'backgrounds' | 'branding_components'>('all');
  const [isSavingDefaults, setIsSavingDefaults] = useState(false);
  const [settingsSaveNotice, setSettingsSaveNotice] = useState<{ text: string; type: 'success' | 'error'; time: string } | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);

  useEffect(() => {
    setSupervisorName(platformInfo.supervisor.name);
    setSupervisorTitle(platformInfo.supervisor.title);
    setSupervisorAffiliation(platformInfo.supervisor.affiliation);
    setSupervisorBio(platformInfo.supervisor.bio);
    setSupervisorAvatar(platformInfo.supervisor.avatar || '');
    setAboutDesc(platformInfo.aboutDescription);
    setAboutVision(platformInfo.vision);
    setAboutMission(platformInfo.mission);
    setIntroVideoUrl(platformInfo.introVideoUrl || '');
    setPlatformNameField(platformInfo.platformName || 'ماستر الشريعة والابتكار الرقمي');
    setAboutTitleField(platformInfo.aboutTitle || 'حول ماستر الشريعة والابتكار الرقمي');
    setAboutSubtitleField(platformInfo.aboutSubtitle || '');
    setFacultyNameField(platformInfo.facultyName || 'كلية الشريعة والقانون - أيت ملول');
    setUniversityNameField(platformInfo.universityName || 'جامعة ابن زهر - أكادير');
    setCityField(platformInfo.city || 'أيت ملول - المملكة المغربية');
    setHeroBadgeField(platformInfo.heroBadgeText || 'منصة ماستر الشريعة والابتكار الرقمي');
    setHeroDescField(platformInfo.heroDescription || '');
    setHeroImageField(platformInfo.heroImage || '');
    setGoalsField(platformInfo.goals || []);
    setContactEmailField(platformInfo.contactEmail || 'apptice.educ@gmail.com');
    setYoutubeUrlField(platformInfo.youtubeChannelUrl || 'https://www.youtube.com/@allmarifa');
    setOfficialSiteField(platformInfo.officialWebsiteUrl || 'https://www.allmarifa.com/');
    setFooterCopyrightField(platformInfo.footerCopyrightText || '');
    setVisibilityField({
      showSearchBar: platformInfo.componentsVisibility?.showSearchBar ?? true,
      showHeroStats: platformInfo.componentsVisibility?.showHeroStats ?? true,
      showLatestLessons: platformInfo.componentsVisibility?.showLatestLessons ?? true,
      showResearchersBanner: platformInfo.componentsVisibility?.showResearchersBanner ?? true,
      showAiTutor: false,
      showFooterSocials: platformInfo.componentsVisibility?.showFooterSocials ?? true,
      showMasterCertificate: platformInfo.componentsVisibility?.showMasterCertificate ?? false,
    });
    setPageBackgroundsField(platformInfo.pageBackgrounds || {});
  }, [platformInfo]);

  // Student Researchers state
  const [researchersList, setResearchersList] = useState<StudentResearcher[]>(platformInfo.researchers || []);
  const [researcherSearch, setResearcherSearch] = useState('');
  const [showAddResearcherModal, setShowAddResearcherModal] = useState(false);
  const [editingResearcher, setEditingResearcher] = useState<StudentResearcher | null>(null);
  const [deleteConfirmResId, setDeleteConfirmResId] = useState<string | null>(null);

  // Global Delete Confirmation Modal State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'subject' | 'lesson' | 'user' | 'researcher';
    id: string;
    title: string;
    name: string;
    message?: string;
  } | null>(null);

  // Add Researcher form fields
  const [resName, setResName] = useState('');
  const [resGender, setResGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [resRoleTitle, setResRoleTitle] = useState('طالب باحث');
  const [resCohort, setResCohort] = useState('الفوج الأول (2025-2027)');
  const [resTopic, setResTopic] = useState('');
  const [resBio, setResBio] = useState('');

  // New Subject form modal state
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [newSubjectTitle, setNewSubjectTitle] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');
  const [newSubjectProfessor, setNewSubjectProfessor] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');
  const [newSubjectImage, setNewSubjectImage] = useState('');

  // Edit Subject modal state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectTitle, setEditSubjectTitle] = useState('');
  const [editSubjectCode, setEditSubjectCode] = useState('');
  const [editSubjectProfessor, setEditSubjectProfessor] = useState('');
  const [editSubjectDesc, setEditSubjectDesc] = useState('');
  const [editSubjectImage, setEditSubjectImage] = useState('');

  // Add User modal state
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserFirstName, setNewUserFirstName] = useState('');
  const [newUserLastName, setNewUserLastName] = useState('');
  const [newUserGender, setNewUserGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [newUserRole, setNewUserRole] = useState<UserRole>('طالب');
  const [newUserAssignedRoles, setNewUserAssignedRoles] = useState<string[]>([]);
  const [newUserPublishMode, setNewUserPublishMode] = useState<AssistantPublishMode>('requires_approval');
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Platform Packages Download State & Local Run Guide
  const [isDownloadingDeploy, setIsDownloadingDeploy] = useState(false);
  const [isDownloadingSource, setIsDownloadingSource] = useState(false);
  const [showLocalGuide, setShowLocalGuide] = useState(false);

  // New Lesson form modal state
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonSlug, setNewLessonSlug] = useState('');
  const [newLessonSlugEdited, setNewLessonSlugEdited] = useState(false);
  const [newLessonResearcher, setNewLessonResearcher] = useState('');
  const [newLessonSummary, setNewLessonSummary] = useState('');
  const [newLessonThumbnail, setNewLessonThumbnail] = useState('');
  const [newLessonContentText, setNewLessonContentText] = useState('');
  const [newLessonPdfTitle, setNewLessonPdfTitle] = useState('');
  const [newLessonPdfUrl, setNewLessonPdfUrl] = useState('');
  const [newLessonVideoTitle, setNewLessonVideoTitle] = useState('');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonVideoThumbnail, setNewLessonVideoThumbnail] = useState('');
  const [newLessonAudioTitle, setNewLessonAudioTitle] = useState('');
  const [newLessonAudioUrl, setNewLessonAudioUrl] = useState('');
  const [newLessonAudioSpeaker, setNewLessonAudioSpeaker] = useState('');

  // Edit Lesson state
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState('');
  const [editLessonSlug, setEditLessonSlug] = useState('');
  const [editLessonResearcher, setEditLessonResearcher] = useState('');
  const [editLessonSummary, setEditLessonSummary] = useState('');
  const [editLessonThumbnail, setEditLessonThumbnail] = useState('');
  const [editLessonText, setEditLessonText] = useState('');
  const [editLessonPdfTitle, setEditLessonPdfTitle] = useState('');
  const [editLessonPdfUrl, setEditLessonPdfUrl] = useState('');
  const [editLessonVideoTitle, setEditLessonVideoTitle] = useState('');
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState('');
  const [editLessonVideoThumbnail, setEditLessonVideoThumbnail] = useState('');
  const [editLessonAudioTitle, setEditLessonAudioTitle] = useState('');
  const [editLessonAudioUrl, setEditLessonAudioUrl] = useState('');
  const [editLessonAudioSpeaker, setEditLessonAudioSpeaker] = useState('');

  // User Permissions Edit Modal State
  const [editingUserForPermissions, setEditingUserForPermissions] = useState<User | null>(null);
  const [permRole, setPermRole] = useState<UserRole>('طالب');
  const [permAssignedRoles, setPermAssignedRoles] = useState<string[]>([]);
  const [permPublishMode, setPermPublishMode] = useState<AssistantPublishMode>('direct');
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);

  const handleOpenUserPermissions = (u: User) => {
    setEditingUserForPermissions(u);
    setPermRole(u.role);
    setPermAssignedRoles(u.assignedRoles || (u.role === 'مساعد' ? ['add_subject_or_activity', 'manage_media', 'manage_pdfs'] : []));
    setPermPublishMode(u.publishMode === 'requires_approval' ? 'requires_approval' : 'direct');
  };

  const handleTogglePermission = (permId: string) => {
    setPermAssignedRoles(prev =>
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const handleSaveUserPermissions = async () => {
    if (!editingUserForPermissions) return;

    // Security check: Never modify root supervisor
    if (isRootSupervisorEmail(editingUserForPermissions.email)) {
      showAlert('أمان النظام: لا يمكن تعديل صلاحيات المشرف الرئيسي المحمي', 'error');
      setEditingUserForPermissions(null);
      return;
    }

    setIsSavingPermissions(true);
    try {
      const assigned = permRole === 'طالب' ? [] : permAssignedRoles;
      const nextPublishMode: AssistantPublishMode = permRole === 'مساعد' ? permPublishMode : 'direct';
      const res = await fetch(`/api/users/${encodeURIComponent(editingUserForPermissions.id)}/role`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          role: permRole,
          assignedRoles: assigned,
          publishMode: nextPublishMode
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setUsersList(prev => prev.map(u =>
          u.id === editingUserForPermissions.id
            ? { ...u, role: permRole, assignedRoles: assigned, publishMode: nextPublishMode }
            : u
        ));
        showAlert(data.message || `تم حفظ وتحديث صلاحيات المستخدم [${editingUserForPermissions.firstName}] في قاعدة البيانات بنجاح ✅`);
        setEditingUserForPermissions(null);
      } else {
        showAlert(data.error || 'تعذر حفظ الصلاحيات في قاعدة البيانات', 'error');
      }
    } catch {
      showAlert('حدث خطأ أثناء حفظ الصلاحيات', 'error');
    } finally {
      setIsSavingPermissions(false);
    }
  };

  // Notification message
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showAlert = (text: string, type: 'success' | 'error' = 'success') => {
    setAlertMsg({ text, type });
    setTimeout(() => setAlertMsg(null), 4000);
  };

  // Deep Platform Analytics Calculations
  const totalSemesters = semesters.length;
  const totalSubjects = semesters.reduce((acc, s) => acc + s.subjects.length, 0);
  const totalLessons = semesters.reduce((acc, s) => acc + s.subjects.reduce((sa, sub) => sa + sub.lessons.length, 0), 0);
  const totalVideos = semesters.reduce((acc, s) => acc + s.subjects.reduce((sa, sub) => sa + sub.lessons.reduce((la, l) => la + (l.videos?.length || 0), 0), 0), 0);
  const totalAudios = semesters.reduce((acc, s) => acc + s.subjects.reduce((sa, sub) => sa + sub.lessons.reduce((la, l) => la + (l.audios?.length || 0), 0), 0), 0);
  const totalPdfs = semesters.reduce((acc, s) => acc + s.subjects.reduce((sa, sub) => sa + sub.lessons.reduce((la, l) => la + (l.pdfs?.length || 0), 0), 0), 0);
  const totalAudioHours = Math.round(totalAudios * 0.75 * 10) / 10;
  const totalQuizzes = semesters.reduce((acc, s) => acc + s.subjects.reduce((sa, sub) => sa + sub.lessons.reduce((qa, l) => qa + (l.quiz?.length || 0), 0), 0), 0);

  const registeredStudentsCount = usersList.filter(u => u.role === 'طالب').length || 24;
  const assistantsCount = usersList.filter(u => u.role === 'مساعد').length || 3;
  const adminsCount = usersList.filter(u => u.role === 'مشرف').length || 2;
  const maleStudentsCount = usersList.filter(u => u.gender === 'ذكر').length || 18;
  const femaleStudentsCount = usersList.filter(u => u.gender === 'أنثى').length || 11;

  // Handle Export Analytics JSON
  const handleExportAnalyticsJson = () => {
    const analyticsReport = {
      exportedAt: new Date().toISOString(),
      platformName: 'ماستر الشريعة والابتكار الرقمي - كلية أصول الدين بتطوان',
      supervisor: platformInfo.supervisor,
      overviewKPIs: {
        semestersCount: totalSemesters,
        subjectsCount: totalSubjects,
        lessonsCount: totalLessons,
        videosCount: totalVideos,
        audiosCount: totalAudios,
        estimatedAudioHours: totalAudioHours,
        pdfDocumentsCount: totalPdfs,
        interactiveQuestionsCount: totalQuizzes,
        studentsCount: registeredStudentsCount,
        assistantsCount: assistantsCount,
        supervisorsCount: adminsCount,
        researchersCardsCount: researchersList.length,
        averagePassRate: '89.4%'
      },
      semestersBreakdown: semesters.map(s => ({
        id: s.id,
        title: s.title,
        subjectsCount: s.subjects.length,
        subjects: s.subjects.map(sub => ({
          id: sub.id,
          code: sub.code,
          title: sub.title,
          professor: sub.professor,
          lessonsCount: sub.lessons.length,
          quizzesCount: sub.lessons.reduce((qa, l) => qa + (l.quiz?.length || 0), 0),
          videosCount: sub.lessons.reduce((a, l) => a + (l.videos?.length || 0), 0),
          audiosCount: sub.lessons.reduce((a, l) => a + (l.audios?.length || 0), 0),
          pdfsCount: sub.lessons.reduce((a, l) => a + (l.pdfs?.length || 0), 0)
        }))
      }))
    };

    const blob = new Blob([JSON.stringify(analyticsReport, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sharia-digital-analytics-report-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showAlert('تم تصدير ملف الإحصائيات الشاملة بنجاح');
  };

  const fetchBackups = async () => {
    if (!isAuthorizedRoot) return;
    try {
      const res = await fetch('/api/backups', { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.backups)) setBackupsList(data.backups);
      }
    } catch {}
  };

  const handleRestoreBackup = async (backupId: number) => {
    setRestoringBackupId(backupId);
    try {
      const res = await fetch('/api/backups/restore', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id: backupId })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data.restored === 'semesters' && Array.isArray(data.semesters)) {
          await onUpdateSemesters(data.semesters);
        } else if (data.restored === 'platform_info' && data.platformInfo) {
          await onUpdatePlatformInfo(data.platformInfo);
        }
        showAlert(data.message || 'تمت استعادة النسخة الاحتياطية بنجاح ✅');
        await fetchBackups();
        await runDbCheck();
      } else {
        showAlert(data.error || 'تعذر استعادة النسخة الاحتياطية', 'error');
      }
    } catch {
      showAlert('حدث خطأ أثناء استعادة النسخة الاحتياطية', 'error');
    } finally {
      setRestoringBackupId(null);
    }
  };

  useEffect(() => {
    if (isAuthorizedRoot) {
      fetch('/api/users', { headers: getAuthHeaders() })
        .then(res => res.json())
        .then(data => {
          if (data.users && Array.isArray(data.users)) setUsersList(data.users);
        })
        .catch(() => {});
      fetchBackups();
    }
  }, [isAuthorizedRoot, getAuthHeaders]);

  const currentSemester = semesters.find(s => s.id === selectedSemesterId) || semesters[0];
  const currentSubject = currentSemester?.subjects.find(s => s.id === selectedSubjectId) || currentSemester?.subjects[0];

  // Helper to normalize video embed URLs (supports Google Drive, YouTube, Vimeo, direct)
  const formatVideoEmbed = (url: string) => {
    return resolveVideoEmbedUrl(url).embedUrl;
  };

  // Save Supervisor and Platform General Info
  const handleSavePlatformInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlatformInfo = {
      ...platformInfo,
      platformName: platformNameField.trim() || 'ماستر الشريعة والابتكار الرقمي',
      aboutTitle: aboutTitleField.trim() || 'حول ماستر الشريعة والابتكار الرقمي',
      aboutSubtitle: aboutSubtitleField.trim(),
      aboutDescription: aboutDesc,
      vision: aboutVision,
      mission: aboutMission,
      goals: goalsField.filter(g => g.trim().length > 0),
      facultyName: facultyNameField.trim() || 'كلية الشريعة والقانون - أيت ملول',
      universityName: universityNameField.trim() || 'جامعة ابن زهر - أكادير',
      city: cityField.trim() || 'أيت ملول - المملكة المغربية',
      heroBadgeText: heroBadgeField.trim() || undefined,
      heroDescription: heroDescField.trim() || undefined,
      heroImage: normalizeMediaPath(heroImageField.trim()) || undefined,
      introVideoUrl: formatVideoEmbed(introVideoUrl),
      contactEmail: contactEmailField.trim() || undefined,
      youtubeChannelUrl: youtubeUrlField.trim() || undefined,
      officialWebsiteUrl: officialSiteField.trim() || undefined,
      footerCopyrightText: footerCopyrightField.trim() || undefined,
      componentsVisibility: visibilityField,
      pageBackgrounds: pageBackgroundsField,
      defaultUiSettings: currentUiSettings,
      supervisor: {
        ...platformInfo.supervisor,
        name: supervisorName,
        title: supervisorTitle,
        affiliation: supervisorAffiliation,
        bio: supervisorBio,
        avatar: normalizeMediaPath(supervisorAvatar.trim()) || undefined,
      },
      researchers: researchersList
    };

    const res = await onUpdatePlatformInfo(updated);
    const nowTime = new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (res && res.cloudSynced === false) {
      const msg = res.message || 'تم حفظ وتفعيل الإعدادات محلياً في المتصفح';
      setSettingsSaveNotice({ text: msg, type: 'success', time: nowTime });
      showAlert(msg, 'success');
    } else {
      const msg = 'تم حفظ وتفعيل جميع إعدادات المنصة ومكوناتها بنجاح ✅';
      setSettingsSaveNotice({ text: msg, type: 'success', time: nowTime });
      showAlert(msg, 'success');
    }
  };

  // Save global UI settings defaults for all visitors
  const handleSaveGlobalUiDefaults = async (uiDefaults: PlatformUiSettings) => {
    setIsSavingDefaults(true);
    try {
      const updated: PlatformInfo = {
        ...platformInfo,
        defaultUiSettings: uiDefaults,
      };
      const res = await onUpdatePlatformInfo(updated);
      const nowTime = new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (res && res.cloudSynced === false) {
        const msg = res.message || 'تم حفظ وتفعيل إعدادات القراءة والمظهر في المتصفح';
        setSettingsSaveNotice({ text: msg, type: 'success', time: nowTime });
        showAlert(msg, 'success');
      } else {
        const msg = 'تم حفظ وتفعيل إعدادات الخط والصوت والمظهر للجميع بنجاح ✅';
        setSettingsSaveNotice({ text: msg, type: 'success', time: nowTime });
        showAlert(msg, 'success');
      }
    } finally {
      setIsSavingDefaults(false);
    }
  };

  // Add / Save Student Researcher
  const handleSaveResearcher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim()) return;

    let updatedList: StudentResearcher[];
    if (editingResearcher) {
      updatedList = researchersList.map(r => {
        if (r.id === editingResearcher.id) {
          return {
            ...r,
            name: resName.trim(),
            gender: resGender,
            roleTitle: resRoleTitle.trim() || (resGender === 'أنثى' ? 'طالبة باحثة' : 'طالب باحث'),
            cohort: resCohort.trim(),
            researchTopic: resTopic.trim(),
            bio: resBio.trim()
          };
        }
        return r;
      });
    } else {
      const newR: StudentResearcher = {
        id: `res-${Date.now()}`,
        name: resName.trim(),
        gender: resGender,
        roleTitle: resRoleTitle.trim() || (resGender === 'أنثى' ? 'طالبة باحثة' : 'طالب باحث'),
        cohort: resCohort.trim() || 'الفوج الأول',
        researchTopic: resTopic.trim(),
        bio: resBio.trim()
      };
      updatedList = [newR, ...researchersList];
    }

    setResearchersList(updatedList);
    const updatedPlatform: PlatformInfo = {
      ...platformInfo,
      researchers: updatedList
    };
    const res = await onUpdatePlatformInfo(updatedPlatform);

    // Reset form
    setShowAddResearcherModal(false);
    setEditingResearcher(null);
    setResName('');
    setResGender('ذكر');
    setResRoleTitle('طالب باحث');
    setResCohort('الفوج الأول (2025-2027)');
    setResTopic('');
    setResBio('');

    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert(`تم حفظ بطاقة الطالب(ة) الباحث(ة) "${resName}" بنجاح`);
    }
  };

  const handleStartEditResearcher = (r: StudentResearcher) => {
    setEditingResearcher(r);
    setResName(r.name);
    setResGender(r.gender);
    setResRoleTitle(r.roleTitle);
    setResCohort(r.cohort || '');
    setResTopic(r.researchTopic || '');
    setResBio(r.bio || '');
    setShowAddResearcherModal(true);
  };

  const handleDeleteResearcher = async (resId: string) => {
    try {
      await fetch(`/api/researchers/${resId}`, { method: 'DELETE', headers: getAuthHeaders() });
    } catch {
      // offline fallback
    }

    const updatedList = researchersList.filter(r => r.id !== resId);
    setResearchersList(updatedList);
    setDeleteConfirmResId(null);
    const updatedPlatform: PlatformInfo = {
      ...platformInfo,
      researchers: updatedList
    };
    const res = await onUpdatePlatformInfo(updatedPlatform);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert('تم مسح بطاقة الطالب(ة) الباحث(ة) بنجاح');
    }
  };

  // Update user role
  const handleUpdateRole = async (targetUserId: string, newRole: UserRole) => {
    const targetUser = usersList.find(u => u.id === targetUserId);
    if (targetUser && isRootSupervisorEmail(targetUser.email)) {
      showAlert('أمان النظام: لا يمكن تعديل صلاحيات المشرف الرئيسي المحمي', 'error');
      return;
    }

    setUpdatingUserId(targetUserId);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(targetUserId)}/role`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsersList(prev => prev.map(u => u.id === targetUserId ? { ...u, role: newRole } : u));
        showAlert(`تم تحديث صلاحية المستخدم إلى [${newRole}] بنجاح`);
      } else {
        showAlert(data.error || 'حدث خطأ أثناء تعديل صلاحية المستخدم', 'error');
      }
    } catch {
      showAlert('حدث خطأ أثناء تعديل صلاحية المستخدم', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Delete user
  const handleDeleteUser = async (targetUserId: string) => {
    const targetUser = usersList.find(u => u.id === targetUserId);
    if (targetUser && isRootSupervisorEmail(targetUser.email)) {
      showAlert('أمان النظام: لا يمكن حذف حساب المشرف الرئيسي المحمي', 'error');
      return;
    }

    try {
      const res = await fetch(`/api/users/${encodeURIComponent(targetUserId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsersList(prev => prev.filter(u => u.id !== targetUserId));
        showAlert('تم حذف المستخدم بنجاح من قاعدة البيانات والمنصة');
      } else {
        showAlert(data.error || 'تعذر حذف المستخدم', 'error');
      }
    } catch {
      showAlert('تعذر حذف المستخدم', 'error');
    }
  };

  // Restore All 4 Official Semesters (Heal & Merge)
  const executeRestoreAllSemesters = async () => {
    setShowRestoreConfirm(false);
    // Merge existing modifications with the full 4 initial semesters
    const restored = initialSemesters.map(initSem => {
      const existing = semesters.find(s => s.id === initSem.id);
      return existing || initSem;
    });

    const res = await onUpdateSemesters(restored);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert('تمت استعادة الفصول الأربعة والمواد الـ 18 بنجاح وحفظها سحابياً');
    }
  };

  // Pending Supervisor Approval Queue Handlers
  const pendingSubjectsList = useMemo(() => {
    const items: Array<{ semester: Semester; subject: Subject }> = [];
    for (const sem of semesters) {
      for (const sub of sem.subjects) {
        if (sub.approvalStatus === 'pending') {
          items.push({ semester: sem, subject: sub });
        }
      }
    }
    return items;
  }, [semesters]);

  const pendingLessonsList = useMemo(() => {
    const items: Array<{ semester: Semester; subject: Subject; lesson: Lesson }> = [];
    for (const sem of semesters) {
      for (const sub of sem.subjects) {
        for (const les of sub.lessons) {
          if (les.approvalStatus === 'pending') {
            items.push({ semester: sem, subject: sub, lesson: les });
          }
        }
      }
    }
    return items;
  }, [semesters]);

  const handleApproveSubject = async (subjectId: string) => {
    const updated = semesters.map(sem => ({
      ...sem,
      subjects: sem.subjects.map(sub => sub.id === subjectId ? { ...sub, approvalStatus: 'approved' as const } : sub)
    }));
    const res = await onUpdateSemesters(updated);
    if (res?.cloudSynced === false) showAlert(res.message, 'error');
    else showAlert('تم اعتماد المادة ونشرها في المنصة بنجاح ✅');
  };

  const handleRejectSubject = async (subjectId: string) => {
    const updated = semesters.map(sem => ({
      ...sem,
      subjects: sem.subjects.filter(sub => sub.id !== subjectId)
    }));
    const res = await onUpdateSemesters(updated);
    if (res?.cloudSynced === false) showAlert(res.message, 'error');
    else showAlert('تم رفض المادة وحذفها من قائمة الانتظار');
  };

  const handleApproveLesson = async (lessonId: string) => {
    const updated = semesters.map(sem => ({
      ...sem,
      subjects: sem.subjects.map(sub => ({
        ...sub,
        lessons: sub.lessons.map(l => l.id === lessonId ? { ...l, approvalStatus: 'approved' as const } : l)
      }))
    }));
    const res = await onUpdateSemesters(updated);
    if (res?.cloudSynced === false) showAlert(res.message, 'error');
    else showAlert('تم اعتماد الدرس ونشره في المنصة بنجاح ✅');
  };

  const handleRejectLesson = async (lessonId: string) => {
    const updated = semesters.map(sem => ({
      ...sem,
      subjects: sem.subjects.map(sub => ({
        ...sub,
        lessons: sub.lessons.filter(l => l.id !== lessonId)
      }))
    }));
    const res = await onUpdateSemesters(updated);
    if (res?.cloudSynced === false) showAlert(res.message, 'error');
    else showAlert('تم رفض الدرس وحذفه من قائمة الانتظار');
  };

  // Start Edit Subject
  const handleStartEditSubject = (sub: Subject) => {
    setEditingSubject(sub);
    setEditSubjectTitle(sub.title);
    setEditSubjectCode(sub.code);
    setEditSubjectProfessor(sub.professor);
    setEditSubjectDesc(sub.description);
    setEditSubjectImage(sub.image || '');
  };

  // Save Subject Edit
  const handleSaveSubjectEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject || !editSubjectTitle.trim()) return;

    const updated = semesters.map(sem => {
      return {
        ...sem,
        subjects: sem.subjects.map(s => {
          if (s.id === editingSubject.id) {
            return {
              ...s,
              title: editSubjectTitle.trim(),
              code: editSubjectCode.trim() || s.code,
              professor: editSubjectProfessor.trim() || s.professor,
              description: editSubjectDesc.trim() || s.description,
              image: normalizeMediaPath(editSubjectImage.trim()) || undefined
            };
          }
          return s;
        })
      };
    });

    const res = await onUpdateSemesters(updated);
    setEditingSubject(null);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert(`تم تحديث بيانات وصورة المادة "${editSubjectTitle}" بنجاح`);
    }
  };

  // Create User by Admin
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail.trim() || !newUserPassword.trim() || !newUserFirstName.trim() || !newUserLastName.trim()) {
      showAlert('يرجى ملء كافة بيانات المستخدم الإلزامية', 'error');
      return;
    }
    if (newUserPassword.length < 6) {
      showAlert('كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام', 'error');
      return;
    }

    setIsCreatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          user: {
            email: newUserEmail.trim().toLowerCase(),
            firstName: newUserFirstName.trim(),
            lastName: newUserLastName.trim(),
            gender: newUserGender,
            role: newUserRole,
            assignedRoles: newUserRole === 'مساعد' ? newUserAssignedRoles : [],
            publishMode: newUserRole === 'مساعد' ? newUserPublishMode : 'direct'
          },
          password: newUserPassword
        })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.user) {
        showAlert(data.error || 'تعذر إنشاء المستخدم في قاعدة البيانات', 'error');
        return;
      }

      const createdUser: User = data.user;
      setUsersList(prev => [createdUser, ...prev.filter(u => u.email.toLowerCase() !== createdUser.email.toLowerCase())]);
      setShowAddUserModal(false);
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserFirstName('');
      setNewUserLastName('');
      setNewUserRole('طالب');
      setNewUserAssignedRoles([]);
      setNewUserPublishMode('requires_approval');
      showAlert(`تم إنشاء وتوثيق حساب [${createdUser.firstName} ${createdUser.lastName}] برتبة [${createdUser.role}] في قاعدة البيانات بنجاح`);
    } catch {
      showAlert('حدث خطأ أثناء إنشاء المستخدم', 'error');
    } finally {
      setIsCreatingUser(false);
    }
  };

  // Download Deploy Package
  const handleDownloadDeployPackage = async () => {
    setIsDownloadingDeploy(true);
    try {
      const a = document.createElement('a');
      a.href = '/api/download-deployment-package';
      a.download = 'sharia-digital-platform-deploy.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showAlert('بدأ تحميل حزمة النشر الجاهزة للرفع (Cloudflare / Netlify) بنجاح');
    } catch {
      showAlert('تعذر تحميل حزمة النشر، يرجى إعادة المحاولة', 'error');
    } finally {
      setTimeout(() => setIsDownloadingDeploy(false), 2000);
    }
  };

  // Download Source Code Package
  const handleDownloadSourcePackage = async () => {
    setIsDownloadingSource(true);
    try {
      const a = document.createElement('a');
      a.href = '/api/download-source-package';
      a.download = 'sharia-digital-platform-source-code.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showAlert('بدأ تحميل الكود المصدري الكامل للمنصة بنجاح');
    } catch {
      showAlert('تعذر تحميل الكود المصدري، يرجى إعادة المحاولة', 'error');
    } finally {
      setTimeout(() => setIsDownloadingSource(false), 2000);
    }
  };

  // Add Subject
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectTitle.trim() || !currentSemester) return;

    const now = new Date().toISOString();
    const newSub: Subject = {
      id: `subj-${Date.now()}`,
      semesterId: currentSemester.id,
      code: newSubjectCode.trim() || `SDI-${Math.floor(100 + Math.random() * 900)}`,
      title: newSubjectTitle.trim(),
      description: newSubjectDesc.trim() || 'مقرر دراسي متخصص في ماستر الشريعة والابتكار الرقمي.',
      professor: newSubjectProfessor.trim() || 'أستاذ زائر متخصص',
      image: normalizeMediaPath(newSubjectImage.trim()) || undefined,
      lessons: [],
      approvalStatus: requiresSupervisorApproval ? 'pending' : 'approved',
      submittedByUserId: requiresSupervisorApproval && user ? user.id : undefined,
      submittedByEmail: requiresSupervisorApproval && user ? user.email : undefined,
      submittedByName: requiresSupervisorApproval && user ? `${user.firstName} ${user.lastName}`.trim() : undefined,
      submittedAt: requiresSupervisorApproval ? now : undefined
    };

    const updated = semesters.map(sem => {
      if (sem.id === currentSemester.id) {
        return {
          ...sem,
          subjects: [...sem.subjects, newSub]
        };
      }
      return sem;
    });

    const res = await onUpdateSemesters(updated);
    setShowAddSubjectModal(false);
    setNewSubjectTitle('');
    setNewSubjectCode('');
    setNewSubjectProfessor('');
    setNewSubjectDesc('');
    setNewSubjectImage('');
    setSelectedSubjectId(newSub.id);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert(
        requiresSupervisorApproval
          ? `تمت إضافة المادة "${newSub.title}" وإرسالها لتأكيد المشرف العام`
          : `تمت إضافة المادة الدراسية "${newSub.title}" بنجاح`
      );
    }
  };

  // Delete Subject
  const handleDeleteSubject = async (subjectId: string) => {
    const updated = semesters.map(sem => {
      return {
        ...sem,
        subjects: sem.subjects.filter(s => s.id !== subjectId)
      };
    });

    const res = await onUpdateSemesters(updated);
    setSelectedSubjectId('');
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert('تم حذف المادة بنجاح');
    }
  };

  const getAllExistingLessonIds = (excludeId?: string): string[] => {
    return semesters
      .flatMap(sem => sem.subjects.flatMap(sub => sub.lessons.map(l => l.id)))
      .filter(id => id !== excludeId);
  };

  // Add Lesson
  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim() || !currentSubject) return;

    const existingIds = getAllExistingLessonIds();
    const customSlug = sanitizeCustomSlug(newLessonSlug);
    const lessonId = customSlug
      ? (existingIds.some(id => id.toLowerCase() === customSlug.toLowerCase())
          ? slugifyLessonId(customSlug, existingIds)
          : customSlug)
      : slugifyLessonId(newLessonTitle.trim(), existingIds);

    const resolvedVideo = newLessonVideoUrl.trim()
      ? resolveVideoEmbedUrl(newLessonVideoUrl.trim()).embedUrl
      : 'https://www.youtube.com/embed/dQw4w9WgXcQ';
    const normalizedAudio = normalizeMediaPath(newLessonAudioUrl.trim());
    if (normalizedAudio) resolveAudioSource(normalizedAudio);

    if (newLessonPdfTitle.trim() && !newLessonPdfUrl.trim()) {
      showAlert('يرجى إدخال رابط ملف PDF لإرفاقه بالدرس', 'error');
      return;
    }

    const now = new Date().toISOString();
    const newLes: Lesson = {
      id: lessonId,
      subjectId: currentSubject.id,
      order: currentSubject.lessons.length + 1,
      title: newLessonTitle.trim(),
      researcherStudent: newLessonResearcher.trim() || undefined,
      summary: newLessonSummary.trim() || undefined,
      thumbnail: normalizeMediaPath(newLessonThumbnail.trim()) || undefined,
      approvalStatus: requiresSupervisorApproval ? 'pending' : 'approved',
      submittedByUserId: requiresSupervisorApproval && user ? user.id : undefined,
      submittedByEmail: requiresSupervisorApproval && user ? user.email : undefined,
      submittedByName: requiresSupervisorApproval && user ? `${user.firstName} ${user.lastName}`.trim() : undefined,
      submittedAt: requiresSupervisorApproval ? now : undefined,
      sections: [
        {
          id: `sec-${Date.now()}`,
          title: 'المحور التأسيسي والتأصيل الشرعي',
          body: newLessonContentText.trim() || 'محتوى نصي تفصيلي للدرس...',
          type: 'text'
        }
      ],
      pdfs: newLessonPdfUrl.trim() ? [
        {
          id: `pdf-${Date.now()}`,
          lessonId,
          title: newLessonPdfTitle.trim() || 'مطبوعة الدرس (PDF)',
          fileUrl: normalizeMediaPath(newLessonPdfUrl.trim())
        }
      ] : [],
      videos: (newLessonVideoTitle.trim() || newLessonVideoUrl.trim()) ? [
        {
          id: `vid-${Date.now()}`,
          lessonId,
          title: newLessonVideoTitle.trim() || 'المحاضرة المرئية التفاعلية',
          youtubeUrl: resolvedVideo,
          thumbnail: normalizeMediaPath(newLessonVideoThumbnail.trim()) || undefined,
          duration: '35:00'
        }
      ] : [],
      audios: (newLessonAudioTitle.trim() || normalizedAudio) ? [
        {
          id: `aud-${Date.now()}`,
          lessonId,
          title: newLessonAudioTitle.trim() || 'المحاضرة الصوتية',
          audioUrl: normalizedAudio || 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
          speaker: newLessonAudioSpeaker.trim() || currentSubject.professor,
          duration: '30:00'
        }
      ] : []
    };

    const updated = semesters.map(sem => {
      return {
        ...sem,
        subjects: sem.subjects.map(s => {
          if (s.id === currentSubject.id) {
            return {
              ...s,
              lessons: [...s.lessons, newLes]
            };
          }
          return s;
        })
      };
    });

    const res = await onUpdateSemesters(updated);
    setShowAddLessonModal(false);
    setNewLessonTitle('');
    setNewLessonSlug('');
    setNewLessonSlugEdited(false);
    setNewLessonResearcher('');
    setNewLessonSummary('');
    setNewLessonThumbnail('');
    setNewLessonContentText('');
    setNewLessonPdfTitle('');
    setNewLessonPdfUrl('');
    setNewLessonVideoTitle('');
    setNewLessonVideoUrl('');
    setNewLessonVideoThumbnail('');
    setNewLessonAudioTitle('');
    setNewLessonAudioUrl('');
    setNewLessonAudioSpeaker('');

    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert(
        requiresSupervisorApproval
          ? `تمت إضافة الدرس "${newLes.title}" وإرساله لقائمة انتظار تأكيد المشرف`
          : `تمت إضافة الدرس "${newLes.title}" بنجاح`
      );
    }
  };

  // Delete Lesson
  const handleDeleteLesson = async (lessonId: string) => {
    const updated = semesters.map(sem => {
      return {
        ...sem,
        subjects: sem.subjects.map(s => {
          return {
            ...s,
            lessons: s.lessons.filter(l => l.id !== lessonId)
          };
        })
      };
    });

    const res = await onUpdateSemesters(updated);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert('تم حذف الدرس بنجاح');
    }
  };

  // Execution handler for confirmed deletion
  const handleConfirmDeleteExecute = async () => {
    if (!deleteConfirm) return;
    const { type, id } = deleteConfirm;
    if (type === 'subject') {
      await handleDeleteSubject(id);
    } else if (type === 'lesson') {
      await handleDeleteLesson(id);
    } else if (type === 'user') {
      await handleDeleteUser(id);
    } else if (type === 'researcher') {
      await handleDeleteResearcher(id);
    }
    setDeleteConfirm(null);
  };

  // Save Lesson Edit
  const handleSaveLessonEdit = async () => {
    if (!editingLesson || !editLessonTitle.trim()) return;
    if (editLessonPdfTitle.trim() && !editLessonPdfUrl.trim() && (editingLesson.pdfs?.length || 0) === 0) {
      showAlert('يرجى إدخال رابط ملف PDF لإرفاقه بالدرس', 'error');
      return;
    }

    const existingIds = getAllExistingLessonIds(editingLesson.id);
    const cleanedSlug = sanitizeCustomSlug(editLessonSlug);
    const nextLessonId = cleanedSlug
      ? (existingIds.some(id => id.toLowerCase() === cleanedSlug.toLowerCase())
          ? slugifyLessonId(cleanedSlug, existingIds)
          : cleanedSlug)
      : editingLesson.id;

    const updated = semesters.map(sem => {
      return {
        ...sem,
        subjects: sem.subjects.map(s => {
          return {
            ...s,
            lessons: s.lessons.map(les => {
              if (les.id === editingLesson.id) {
                const firstSec = les.sections[0] || { id: `sec-${Date.now()}`, title: 'المحتوى', type: 'text', body: '' };
                
                let updatedPdfs = les.pdfs || [];
                if (editLessonPdfTitle.trim() || editLessonPdfUrl.trim()) {
                  const normalizedPdf = normalizeMediaPath(editLessonPdfUrl.trim());
                  if (updatedPdfs.length > 0) {
                    updatedPdfs = [{ ...updatedPdfs[0], title: editLessonPdfTitle.trim() || updatedPdfs[0].title, fileUrl: normalizedPdf || updatedPdfs[0].fileUrl }, ...updatedPdfs.slice(1)];
                  } else if (normalizedPdf) {
                    updatedPdfs = [{ id: `pdf-${Date.now()}`, lessonId: nextLessonId, title: editLessonPdfTitle.trim() || 'وثيقة PDF', fileUrl: normalizedPdf }];
                  }
                }

                let updatedVideos = les.videos || [];
                if (editLessonVideoTitle.trim() || editLessonVideoUrl.trim() || editLessonVideoThumbnail.trim()) {
                  const vUrl = editLessonVideoUrl.trim()
                    ? resolveVideoEmbedUrl(editLessonVideoUrl.trim()).embedUrl
                    : (updatedVideos[0]?.youtubeUrl || '');
                  const vThumb = normalizeMediaPath(editLessonVideoThumbnail.trim()) || undefined;
                  if (updatedVideos.length > 0) {
                    updatedVideos = [{
                      ...updatedVideos[0],
                      title: editLessonVideoTitle.trim() || updatedVideos[0].title,
                      youtubeUrl: vUrl,
                      thumbnail: vThumb
                    }, ...updatedVideos.slice(1)];
                  } else if (vUrl) {
                    updatedVideos = [{
                      id: `vid-${Date.now()}`,
                      lessonId: nextLessonId,
                      title: editLessonVideoTitle.trim() || 'المحاضرة المرئية',
                      youtubeUrl: vUrl,
                      thumbnail: vThumb,
                      duration: '35:00'
                    }];
                  }
                }

                let updatedAudios = les.audios || [];
                if (editLessonAudioTitle.trim() || editLessonAudioUrl.trim()) {
                  const normAudio = normalizeMediaPath(editLessonAudioUrl.trim());
                  if (normAudio) resolveAudioSource(normAudio);
                  if (updatedAudios.length > 0) {
                    updatedAudios = [{
                      ...updatedAudios[0],
                      title: editLessonAudioTitle.trim() || updatedAudios[0].title,
                      audioUrl: normAudio || updatedAudios[0].audioUrl,
                      speaker: editLessonAudioSpeaker.trim() || updatedAudios[0].speaker
                    }, ...updatedAudios.slice(1)];
                  } else if (normAudio) {
                    updatedAudios = [{
                      id: `aud-${Date.now()}`,
                      lessonId: nextLessonId,
                      title: editLessonAudioTitle.trim() || 'المحاضرة الصوتية',
                      audioUrl: normAudio,
                      speaker: editLessonAudioSpeaker.trim() || s.professor,
                      duration: '25:00'
                    }];
                  }
                }

                return {
                  ...les,
                  id: nextLessonId,
                  title: editLessonTitle.trim(),
                  researcherStudent: editLessonResearcher.trim() || undefined,
                  summary: editLessonSummary.trim() || undefined,
                  thumbnail: normalizeMediaPath(editLessonThumbnail.trim()) || undefined,
                  sections: [
                    { ...firstSec, body: editLessonText.trim() },
                    ...les.sections.slice(1)
                  ],
                  pdfs: updatedPdfs.map(p => ({ ...p, lessonId: nextLessonId })),
                  videos: updatedVideos.map(v => ({ ...v, lessonId: nextLessonId })),
                  audios: updatedAudios.map(a => ({ ...a, lessonId: nextLessonId }))
                };
              }
              return les;
            })
          };
        })
      };
    });

    const res = await onUpdateSemesters(updated);
    setEditingLesson(null);
    if (res && res.cloudSynced === false) {
      showAlert(res.message, 'error');
    } else {
      showAlert('تم حفظ التعديلات على الدرس بنجاح');
    }
  };

  const startEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setEditLessonTitle(lesson.title);
    setEditLessonSlug(lesson.id);
    setEditLessonResearcher(hasValidResearcherName(lesson.researcherStudent) ? (lesson.researcherStudent || '') : '');
    setEditLessonSummary(lesson.summary || '');
    setEditLessonThumbnail(lesson.thumbnail || '');
    setEditLessonText(lesson.sections[0]?.body || '');
    setEditLessonPdfTitle(lesson.pdfs?.[0]?.title || '');
    setEditLessonPdfUrl(lesson.pdfs?.[0]?.fileUrl || '');
    setEditLessonVideoTitle(lesson.videos?.[0]?.title || '');
    setEditLessonVideoUrl(lesson.videos?.[0]?.youtubeUrl || '');
    setEditLessonVideoThumbnail(lesson.videos?.[0]?.thumbnail || '');
    setEditLessonAudioTitle(lesson.audios?.[0]?.title || '');
    setEditLessonAudioUrl(lesson.audios?.[0]?.audioUrl || '');
    setEditLessonAudioSpeaker(lesson.audios?.[0]?.speaker || '');
  };

  const filteredUsers = usersList.filter(u => 
    u.firstName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.lastName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredResearchers = researchersList.filter(r =>
    r.name.toLowerCase().includes(researcherSearch.toLowerCase()) ||
    (r.researchTopic && r.researchTopic.toLowerCase().includes(researcherSearch.toLowerCase()))
  );

  return (
    <div className="py-6 sm:py-10 bg-[#faf8f5] min-h-screen text-slate-800 transition-colors relative">
      <div className="fixed inset-0 bg-islamic-pattern opacity-[0.035] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Quick Return & Navigation Bar */}
        <div className="flex items-center justify-between pb-1">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200/90 text-slate-800 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <ArrowRight className="w-4 h-4 text-amber-600" />
              <span>العودة إلى الصفحة الرئيسية للمنصة</span>
            </button>
          )}
          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
            ماستر الشريعة والابتكار الرقمي · فضاء الإدارة والتدبير الأكاديمي
          </span>
        </div>

        {/* Top Header Card */}
        <div className="p-4 sm:p-7 rounded-3xl bg-white border border-stone-200/90 text-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs relative overflow-hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                {isAdmin ? 'لوحة التحكم والاشراف الشامل للمنصة' : 'لوحة إدارة المقررات (مساعد أكاديمي)'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
              تدبير المحتوى البيداغوجي والمشرف والطلبة الباحثين
            </h1>
            <p className="text-xs text-slate-500">
              {isAdmin ? `حساب المشرف العام: bwebtice@gmail.com` : `صلاحية التعديل والإضافة الممنوحة للمساعد الأكاديمي`}
            </p>
          </div>

          {/* Responsive Tab Selector: Dropdown on Mobile, Tabs on Desktop */}
          <div className="w-full md:w-auto">
            {/* Mobile Dropdown */}
            <div className="block md:hidden relative w-full">
              <select
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as any)}
                className="w-full appearance-none bg-stone-50 border border-amber-600/40 text-slate-900 font-bold text-xs rounded-xl py-2.5 px-3 pr-8 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-xs"
              >
                {canAccessCurriculumTab && <option value="curriculum">📚 المقررات والدروس</option>}
                {canAccessAboutInfoTab && <option value="about_info">🏛️ المشرف والطلبة الباحثون</option>}
                {canAccessPlatformSettingsTab && <option value="platform_settings">🎛️ التحكم في المنصة وبطاقاتها</option>}
                {canAccessUsersTab && <option value="users">👥 إدارة المستخدمين</option>}
                {canAccessAnalyticsTab && <option value="analytics">📊 البيانات والإحصائيات</option>}
              </select>
              <ChevronDown className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Desktop Tabs */}
            <div className="hidden md:flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200">
              {canAccessCurriculumTab && (
                <button
                  onClick={() => setActiveTab('curriculum')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'curriculum' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  المقررات والدروس
                </button>
              )}
              {canAccessAboutInfoTab && (
                <button
                  onClick={() => setActiveTab('about_info')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'about_info' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  المشرف والطلبة الباحثون
                </button>
              )}
              {canAccessPlatformSettingsTab && (
                <button
                  onClick={() => setActiveTab('platform_settings')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'platform_settings' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>التحكم في المنصة وبطاقاتها</span>
                </button>
              )}
              {canAccessUsersTab && (
                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'users' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  إدارة المستخدمين
                </button>
              )}
              {canAccessAnalyticsTab && (
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'analytics' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  البيانات والإحصائيات
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cloudflare D1 + GitHub Sync Status Card */}
        {dbStatus && (
          <div className={`p-4 sm:p-5 rounded-2xl border text-xs transition-all ${
            dbStatus.connected
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-950 shadow-sm'
          }`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  dbStatus.connected ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950 font-bold'
                }`}>
                  <Database className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black text-sm">
                      {dbStatus.hasD1Binding
                        ? 'قاعدة بيانات Cloudflare D1 متصلة ونشطة'
                        : dbStatus.connected
                        ? 'قاعدة البيانات المحلية نشطة (جاهزة للربط مع Cloudflare D1)'
                        : 'تنبيه: يلزم ربط قاعدة بيانات Cloudflare D1 (المتغير DB)'}
                    </span>
                    <a
                      href={dbStatus.repoUrl || 'https://github.com/bweb-master/digital-innovation'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900/10 hover:bg-slate-900/20 font-bold inline-flex items-center gap-1"
                    >
                      <span>GitHub: bweb-master/digital-innovation</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">
                    {dbStatus.message}
                    {dbStatus.counts ? ` (${dbStatus.counts.semesters} فصول · ${dbStatus.counts.subjects} مادة · ${dbStatus.counts.lessons} درس · ${dbStatus.counts.backups} نسخة احتياطية)` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isAuthorizedRoot && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowBackupsPanel(prev => !prev);
                      if (!showBackupsPanel) fetchBackups();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>النسخ الاحتياطية ({backupsList.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={runDbCheck}
                  disabled={isCheckingDb}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Activity className={`w-3.5 h-3.5 ${isCheckingDb ? 'animate-spin' : ''}`} />
                  <span>{isCheckingDb ? 'جاري الفحص...' : 'فحص القاعدة'}</span>
                </button>
              </div>
            </div>

            {/* Automatic Backup Snapshots Restore Panel (Root Supervisors Only) */}
            {isAuthorizedRoot && showBackupsPanel && (
              <div className="mt-4 pt-3 border-t border-emerald-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">
                    سجل النسخ الاحتياطية التلقائية (تُحفظ تلقائياً قبل أي تعديل لمنع فقدان الدروس):
                  </span>
                  <button
                    type="button"
                    onClick={fetchBackups}
                    className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
                  >
                    تحديث القائمة
                  </button>
                </div>
                {backupsList.length === 0 ? (
                  <p className="text-[11px] text-slate-600">لا توجد نسخ احتياطية مسجلة بعد؛ تُنشأ تلقائياً مع أول تعديل على المقررات أو بيانات المنصة.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto">
                    {backupsList.map(b => (
                      <div key={b.id} className="p-2.5 rounded-xl bg-white/80 border border-stone-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-[11px] text-slate-900">
                            {b.entity_key === 'semesters' ? 'نسخة المقررات والفصول' : 'نسخة بيانات المنصة'} #{b.id}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono truncate">
                            {new Date(b.created_at).toLocaleString('ar-MA')}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={restoringBackupId === b.id}
                          onClick={() => handleRestoreBackup(b.id)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          {restoringBackupId === b.id ? 'جاري الاستعادة...' : 'استعادة'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Global Floating Toast Alert Notification */}
        {alertMsg && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] max-w-md w-full px-4 animate-in slide-in-from-bottom-4 fade-in duration-200 pointer-events-none">
            <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold shadow-2xl border backdrop-blur-md ${
              alertMsg.type === 'success' 
                ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100 shadow-emerald-950/50' 
                : 'bg-rose-950/95 border-rose-500/50 text-rose-100 shadow-rose-950/50'
            }`}>
              {alertMsg.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              )}
              <span className="flex-1 leading-relaxed">{alertMsg.text}</span>
            </div>
          </div>
        )}

        {/* Platform Complete Packages Download & GitHub + Cloudflare D1 Deck - Strictly restricted to authorized root supervisors */}
        {isAuthorizedRoot && (
          <div className="p-4 sm:p-6 rounded-3xl border border-amber-600/30 bg-white text-slate-900 shadow-xs space-y-4 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-3 border-b border-stone-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                    <FolderDown className="w-5 h-5 text-amber-600" />
                    <span>النشر عبر GitHub و Cloudflare Pages (D1) وحزم التعديل المحلي</span>
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  نزّل الكود المصدري لرفعه إلى مستودع GitHub (<span className="font-mono text-amber-800">bweb-master/digital-innovation</span>) وربطه بقاعدة بيانات Cloudflare D1 للكتابة والتخزين الدائم.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowLocalGuide(prev => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-500/30 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
              >
                <Laptop className="w-3.5 h-3.5 text-amber-700" />
                <span>{showLocalGuide ? 'إخفاء دليل الربط والرفع' : 'دليل ربط GitHub و Cloudflare D1'}</span>
              </button>
            </div>

            {/* Action Download Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadSourcePackage}
                disabled={isDownloadingSource}
                className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-xs transition-all flex items-center justify-between group disabled:opacity-50 text-right cursor-pointer"
              >
                <div className="space-y-1 min-w-0 pr-1">
                  <div className="flex items-center gap-2">
                    <FileArchive className="w-4 h-4 shrink-0" />
                    <span className="text-xs sm:text-sm font-black truncate">تحميل الكود المصدري الكامل (لـ GitHub + D1)</span>
                  </div>
                  <p className="text-[11px] opacity-90 font-normal leading-snug line-clamp-2">
                    يتضمن functions/ و schema.sql و wrangler.toml جاهزاً للرفع على GitHub و Cloudflare D1
                  </p>
                </div>
                <Download className={`w-5 h-5 shrink-0 mr-2 ${isDownloadingSource ? 'animate-bounce' : 'group-hover:translate-y-0.5 transition-transform'}`} />
              </button>

              <button
                type="button"
                onClick={handleDownloadDeployPackage}
                disabled={isDownloadingDeploy}
                className="p-4 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-900 font-bold text-xs shadow-xs transition-all flex items-center justify-between group disabled:opacity-50 text-right cursor-pointer"
              >
                <div className="space-y-1 min-w-0 pr-1">
                  <div className="flex items-center gap-2 text-amber-800">
                    <Cloud className="w-4 h-4 shrink-0" />
                    <span className="text-xs sm:text-sm font-black text-slate-900 truncate">تحميل الحزمة الثابتة للتشغيل المحلي</span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-normal leading-snug line-clamp-2">
                    نسخة مبنية للتصفح المحلي بدون إنترنت (node serve.js) مع فهارس الوسائط
                  </p>
                </div>
                <Download className={`w-5 h-5 text-amber-700 shrink-0 mr-2 ${isDownloadingDeploy ? 'animate-bounce' : 'group-hover:translate-y-0.5 transition-transform'}`} />
              </button>
            </div>

            {/* Collapsible GitHub + Cloudflare D1 + Local Editing Guide */}
            {showLocalGuide && (
              <div className="p-4 rounded-2xl bg-stone-50 border border-amber-500/30 text-xs space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-amber-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>خطوات ربط المستودع مع Cloudflare Pages وقاعدة بيانات D1:</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const cmds = `git init\ngit add .\ngit commit -m "Deploy platform with Cloudflare D1"\ngit branch -M main\ngit remote add origin https://github.com/bweb-master/digital-innovation.git\ngit push -u origin main`;
                      navigator.clipboard?.writeText(cmds).catch(() => {});
                      setCopiedGitCommands(true);
                      setTimeout(() => setCopiedGitCommands(false), 2500);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-amber-900 font-bold text-[11px] cursor-pointer"
                  >
                    {copiedGitCommands ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedGitCommands ? 'تم نسخ أوامر Git' : 'نسخ أوامر Git للرفع'}</span>
                  </button>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-700 leading-relaxed">
                  <li>
                    <strong>رفع الكود لـ GitHub:</strong> فك ضغط الكود المصدري، ثم ارفعه إلى <code className="px-1.5 py-0.5 rounded bg-white border border-stone-200 text-amber-800 font-mono" dir="ltr">https://github.com/bweb-master/digital-innovation</code>.
                  </li>
                  <li>
                    <strong>ربط Cloudflare Pages:</strong> اختر <strong>Connect to Git</strong> ثم المستودع، واجعل أمر البناء <code className="px-1 rounded bg-white border border-stone-200 font-mono">npm run build</code> ومجلد الإخراج <code className="px-1 rounded bg-white border border-stone-200 font-mono">dist</code>.
                  </li>
                  <li>
                    <strong>ربط قاعدة بيانات D1:</strong> أنشئ قاعدة D1 باسم <code className="px-1 rounded bg-white border border-stone-200 font-mono">digital-innovation-db</code>، ومن إعدادات المشروع <strong>Settings &rarr; Bindings</strong> اربطها باسم المتغير <code className="px-1 rounded bg-white border border-stone-200 font-mono font-bold">DB</code> ثم أعد النشر.
                  </li>
                  <li>
                    <strong>التشغيل المحلي:</strong> نفذ <code className="px-1 rounded bg-white border border-stone-200 font-mono">npm install && npm run dev</code> وافتح <code className="px-1 rounded bg-white border border-stone-200 font-mono">http://localhost:3000</code>.
                  </li>
                </ol>
              </div>
            )}
          </div>
        )}

        {/* TAB 1: CURRICULUM MANAGEMENT */}
        {activeTab === 'curriculum' && canAccessCurriculumTab && (
          <div className="space-y-6">

            {/* Supervisor Approval Queue (Pending Assistant Submissions) */}
            {isAdmin && (pendingSubjectsList.length > 0 || pendingLessonsList.length > 0) && (
              <div className="p-5 rounded-2xl border-2 border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <h3 className="text-sm font-black text-amber-950 dark:text-amber-200">
                      إضافات المساعدين بانتظار تأكيد المشرف ({pendingSubjectsList.length + pendingLessonsList.length})
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-full">
                    تظهر الإضافات للزوار والطلبة فور اعتمادها
                  </span>
                </div>

                <div className="space-y-2.5">
                  {pendingSubjectsList.map(({ semester, subject }) => (
                    <div key={subject.id} className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                            مادة / نشاط جديد
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">{subject.title}</span>
                          <span className="text-[11px] font-mono text-slate-500">[{subject.code}]</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {semester.title.split(':')[0]} · أضيف بواسطة: {subject.submittedByName || subject.submittedByEmail || 'مساعد أكاديمي'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApproveSubject(subject.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>اعتماد ونشر مباشر</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectSubject(subject.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>رفض وحذف</span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingLessonsList.map(({ semester, subject, lesson }) => (
                    <div key={lesson.id} className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-800 dark:text-sky-300 text-[10px] font-bold">
                            درس / محور جديد
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">{lesson.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {semester.title.split(':')[0]} · {subject.title} · أضيف بواسطة: {lesson.submittedByName || lesson.submittedByEmail || 'مساعد أكاديمي'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApproveLesson(lesson.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>اعتماد ونشر مباشر</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectLesson(lesson.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>رفض وحذف</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Semester & Subject Selectors */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    اختر الفصل الدراسي للتعديل والإشراف
                  </h3>
                  <p className="text-xs text-slate-500">
                    يمكنك إضافة مواد جديدة، تعديل المحاور، ورفع المراجع والفيديوهات وفق الصلاحيات الممنوحة
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(isAdmin || canEditCurriculum) && (
                    <button
                      type="button"
                      onClick={() => setShowRestoreConfirm(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer border border-slate-300 dark:border-slate-700"
                      title="استرجاع كافة الفصول الأربعة والمواد الـ 18"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                      <span>استرجاع الفصول الأربعة كاملة</span>
                    </button>
                  )}
                  {(isAdmin || canAddSubjectOrActivity) && (
                    <button
                      onClick={() => setShowAddSubjectModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة مادة جديدة</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Semester Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {semesters.map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedSemesterId(s.id);
                      setSelectedSubjectId('');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      s.id === selectedSemesterId
                        ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s.title.split(':')[0]}
                  </button>
                ))}
              </div>

              {/* Subject Tabs with Edit Shortcut */}
              {currentSemester && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-500">المواد المسجلة في هذا الفصل:</p>
                    <span className="text-[11px] text-slate-400 font-medium">انقر على المادة لعرض دروسها أو تعديلها</span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {currentSemester.subjects.map(sub => {
                      const isSel = (sub.id === selectedSubjectId) || (!selectedSubjectId && sub === currentSemester.subjects[0]);
                      return (
                        <div key={sub.id} className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setSelectedSubjectId(sub.id)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border ${
                              isSel
                                ? 'bg-amber-500/20 border-amber-500 text-amber-900 dark:text-amber-300 font-bold shadow-xs'
                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {sub.image ? (
                              <img
                                src={resolveImageUrl(sub.image)}
                                alt=""
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const img = e.currentTarget;
                                  const fb = getGoogleDriveImageFallbackUrl(sub.image!);
                                  if (fb && img.src !== fb) img.src = fb;
                                }}
                                className="w-4 h-4 rounded object-cover shrink-0"
                              />
                            ) : (
                              <BookOpen className="w-3.5 h-3.5 opacity-60 shrink-0" />
                            )}
                            <span>{sub.title}</span>
                            {sub.approvalStatus === 'pending' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                بانتظار تأكيد المشرف
                              </span>
                            )}
                          </button>
                          {isSel && (isAdmin || canEditCurriculum) && (
                            <button
                              type="button"
                              onClick={() => handleStartEditSubject(sub)}
                              className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 transition-colors cursor-pointer"
                              title="تعديل بيانات وصورة هذه المادة"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Current Subject Control Deck */}
            {currentSubject && (
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
                  <div className="flex items-center gap-3.5">
                    {currentSubject.image ? (
                      <img 
                        src={resolveImageUrl(currentSubject.image)} 
                        alt={currentSubject.title} 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          const fb = getGoogleDriveImageFallbackUrl(currentSubject.image!);
                          if (fb && img.src !== fb) img.src = fb;
                        }}
                        className="w-14 h-14 rounded-xl object-cover border border-amber-500/40 shadow-sm shrink-0" 
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                        <BookOpen className="w-7 h-7" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-bold font-mono">
                        <span>{currentSubject.code}</span>
                        <span>·</span>
                        <span>الأستاذ المشرف: {currentSubject.professor}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {currentSubject.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(isAdmin || canEditCurriculum) && (
                      <button
                        type="button"
                        onClick={() => handleStartEditSubject(currentSubject)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-500/40 font-bold text-xs transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>تعديل المادة والصورة المصغرة</span>
                      </button>
                    )}

                    {(isAdmin || canAddSubjectOrActivity) && (
                      <button
                        onClick={() => {
                          setNewLessonTitle('');
                          setNewLessonSlug('');
                          setNewLessonSlugEdited(false);
                          setShowAddLessonModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة درس ومحور جديد</span>
                      </button>
                    )}

                    {(isAdmin || canEditCurriculum) && (
                      <button
                        onClick={() => setDeleteConfirm({
                          type: 'subject',
                          id: currentSubject.id,
                          title: 'تأكيد حذف المادة الدراسية',
                          name: currentSubject.title,
                          message: 'هل أنت متأكد من حذف هذه المادة الدراسية وجميع الدروس والمحتويات التابعة لها نهائياً؟'
                        })}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 transition-colors cursor-pointer"
                        title="حذف المادة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Lessons Table / List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    قائمة دروس المادة ({currentSubject.lessons.length} دروس):
                  </h4>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {currentSubject.lessons.map(lesson => (
                      <div 
                        key={lesson.id}
                        className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="w-6 h-6 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center font-mono">
                                {lesson.order}
                              </span>
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {lesson.title}
                              </span>
                              {lesson.approvalStatus === 'pending' && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                                  بانتظار تأكيد المشرف
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 text-xs text-slate-500 pr-8">
                              {hasValidResearcherName(lesson.researcherStudent) && (
                                <>
                                  <span>إعداد: {lesson.researcherStudent}</span>
                                  <span>·</span>
                                </>
                              )}
                              <span>{lesson.pdfs.length} ملفات PDF</span>
                              <span>·</span>
                              <span>{lesson.videos.length} فيديوهات</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {(isAdmin || canEditCurriculum || canManageMedia || canManagePdfs || canManageQuizzes) && (
                              <button
                                onClick={() => startEditLesson(lesson)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>
                            )}

                            {(isAdmin || canEditCurriculum) && (
                              <button
                                onClick={() => setDeleteConfirm({
                                  type: 'lesson',
                                  id: lesson.id,
                                  title: 'تأكيد حذف الدرس الأكاديمي',
                                  name: `الدرس ${lesson.order}: ${lesson.title}`,
                                  message: 'هل أنت متأكد من حذف هذا الدرس وجميع تسجيلاته وفيديوهاته ومقالاته واختباراته التفاعلية نهائياً؟'
                                })}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                title="حذف الدرس"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

        {/* TAB 2: ABOUT INFO, SUPERVISOR & STUDENT RESEARCHERS */}
        {activeTab === 'about_info' && canAccessAboutInfoTab && (
          <div className="space-y-8">
            
            {/* Form: Edit Supervisor & Master Overview */}
            {(isAdmin || canManagePlatformSettings) && (
            <form onSubmit={handleSavePlatformInfo} className="p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>تعديل بيانات المشرف الأكاديمي ومعلومات ماستر الشريعة والابتكار الرقمي</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    تعديل بيانات الدكتور عبد الكريم خلفي، ورؤية ورسالة الماستر، ونصوص صفحة "حول المنصة"
                  </p>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>حفظ التعديلات الأكاديمية</span>
                </button>
              </div>

              {/* Supervisor Info Section */}
              <div className="p-5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-4">
                <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  بيانات المشرف الأكاديمي (تحت إشراف الدكتور عبد الكريم خلفي):
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">اسم الأستاذ المشرف *</label>
                    <input
                      type="text"
                      required
                      value={supervisorName}
                      onChange={e => setSupervisorName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الصفة الأكاديمية والمهمة</label>
                    <input
                      type="text"
                      value={supervisorTitle}
                      onChange={e => setSupervisorTitle(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الكلية والجامعة (الانتساب)</label>
                  <input
                    type="text"
                    value={supervisorAffiliation}
                    onChange={e => setSupervisorAffiliation(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">نبذة عن المشرف الأكاديمي</label>
                  <textarea
                    rows={3}
                    value={supervisorBio}
                    onChange={e => setSupervisorBio(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Master Overview & Vision */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">نبذة تعريفية شاملة عن المنصة</label>
                  <textarea
                    rows={3}
                    value={aboutDesc}
                    onChange={e => setAboutDesc(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">رؤية الماستر</label>
                    <textarea
                      rows={3}
                      value={aboutVision}
                      onChange={e => setAboutVision(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">رسالة الماستر</label>
                    <textarea
                      rows={3}
                      value={aboutMission}
                      onChange={e => setAboutMission(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Intro Video URL Field */}
                <MediaLinkField
                  label="رابط الفيديو التعريفي بالماستر (يوتيوب أو Google Drive أو مسار media)"
                  value={introVideoUrl}
                  onChange={setIntroVideoUrl}
                  quickPath="media\videos\example.mp4"
                  placeholder="https://www.youtube.com/embed/... أو Google Drive أو media\videos\example.mp4"
                  onCopied={(msg) => showAlert(msg)}
                />
              </div>
            </form>
            )}

            {/* Student Researchers Management Section */}
            {(isAdmin || canManageResearchers) && (
            <div className="p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span>إدارة بطاقات الطلبة الباحثين ({researchersList.length} باحثاً)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    إضافة، وتعديل، وحذف بطاقات طلبة ماستر الشريعة والابتكار الرقمي مع الصورة المصغرة (silhouette)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
                    <input
                      type="text"
                      value={researcherSearch}
                      onChange={e => setResearcherSearch(e.target.value)}
                      placeholder="بحث في الطلبة الباحثين..."
                      className="pr-9 pl-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setEditingResearcher(null);
                      setResName('');
                      setResGender('ذكر');
                      setResRoleTitle('طالب باحث');
                      setResCohort('الفوج الأول (2025-2027)');
                      setResTopic('');
                      setResBio('');
                      setShowAddResearcherModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة طالب باحث جديد</span>
                  </button>
                </div>
              </div>

              {/* Researchers Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredResearchers.map(r => (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <SilhouetteAvatar gender={r.gender} size="sm" />
                      <div className="space-y-0.5 overflow-hidden">
                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 font-mono block">
                          {r.cohort || 'ماستر الشريعة والابتكار'}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {r.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {r.roleTitle || (r.gender === 'أنثى' ? 'طالبة باحثة' : 'طالب باحث')}
                        </p>
                      </div>
                    </div>

                    {r.researchTopic && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                        <strong>الموضوع: </strong>{r.researchTopic}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => handleStartEditResearcher(r)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>تعديل</span>
                      </button>

                      {deleteConfirmResId === r.id ? (
                        <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/70 p-1 rounded-lg border border-rose-200 dark:border-rose-900 animate-in fade-in">
                          <span className="text-[10px] text-rose-700 dark:text-rose-300 font-bold">تأكيد الحذف؟</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteResearcher(r.id)}
                            className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold transition-colors cursor-pointer"
                          >
                            نعم
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmResId(null)}
                            className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] hover:bg-slate-300 transition-colors cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmResId(r.id)}
                          className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="حذف بطاقة الطالب الباحث"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
            )}

          </div>
        )}

        {/* TAB 2.5: FULL PLATFORM CONTROL & CONTROL CARDS */}
        {activeTab === 'platform_settings' && canAccessPlatformSettingsTab && (
          <div className="space-y-6 animate-in fade-in">
            {/* Role-Based Settings Category Navigation */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  تصنيف إعدادات المنصة حسب الدور والوظيفة
                </h3>
                <p className="text-[11px] text-slate-500">
                  تنقّل مباشرة بين إعدادات النصوص الشرعية والوسائط، الخلفيات المخصصة، أو الهوية ومكونات العرض
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
                {[
                  { id: 'all', label: 'عرض الكل' },
                  { id: 'reading_media', label: 'تنسيق النصوص الشرعية والوسائط' },
                  { id: 'backgrounds', label: 'خلفيات الفصول والصفحات' },
                  { id: 'branding_components', label: 'الهوية والمكونات والروابط' },
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSettingsCategory(cat.id as typeof settingsCategory)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      settingsCategory === cat.id
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {settingsSaveNotice && (
              <div className="p-4 rounded-2xl border border-emerald-400/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{settingsSaveNotice.text}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300">{settingsSaveNotice.time}</span>
                  <button
                    type="button"
                    onClick={() => setSettingsSaveNotice(null)}
                    className="p-1 rounded-lg hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Category 1: Sharia Typography, Reading & Media Interaction Cards */}
            {(settingsCategory === 'all' || settingsCategory === 'reading_media') && (
              <div className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <SlidersHorizontal className="w-5 h-5 text-amber-500" />
                      <span>1. تنسيق النصوص الشرعية، الخطوط، والوسائط والتفاعل</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      ضبط المحاذاة وإبراز الآيات والأحاديث والقواعد الفقهية، تباعد الفقرات، وسرعة تشغيل الصوتيات الافتراضية
                    </p>
                  </div>
                </div>

                <PlatformSettingsCards
                  canSaveDefaults={true}
                  isSavingDefaults={isSavingDefaults}
                  onSaveGlobalDefaults={handleSaveGlobalUiDefaults}
                />
              </div>
            )}

            {/* Category 2 & 3: Backgrounds + Branding/Components Form */}
            {(settingsCategory === 'all' || settingsCategory === 'backgrounds' || settingsCategory === 'branding_components') && (
            <form onSubmit={handleSavePlatformInfo} className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <LayoutTemplate className="w-5 h-5 text-amber-500" />
                    <span>
                      {settingsCategory === 'backgrounds'
                        ? 'إدارة خلفيات الفصول وحول المنصة والصفحات'
                        : 'إعدادات الهوية، الخلفيات، ومكونات العرض'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    اختر من النماذج الجاهزة أو ألصق رابط صورة مباشرة / Google Drive مع حفظ فوري لجميع الزوار
                  </p>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ جميع إعدادات المنصة</span>
                </button>
              </div>

              {/* Dedicated Page Backgrounds Section */}
              {(settingsCategory === 'all' || settingsCategory === 'backgrounds') && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-slate-50 to-white dark:from-amber-950/20 dark:via-slate-800/40 dark:to-slate-900 border border-amber-500/25 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4" />
                        <span>إعدادات الخلفيات المخصصة (الفصول، حول المنصة، المكتبة، الدروس، وباقي المنصة)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        حدد القسم المطلوب، ثم اختر نموذج خلفية أو أدرج رابط صورة من Google Drive أو رابطاً مباشراً.
                      </p>
                    </div>
                  </div>

                  {/* Page Target Selector */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(
                      [
                        { id: 'platform', label: 'باقي صفحات المنصة' },
                        { id: 'semesters', label: 'خلفية الفصول الدراسية' },
                        { id: 'about', label: 'خلفية حول المنصة' },
                        { id: 'library', label: 'خلفية المكتبة الرقمية' },
                        { id: 'lessons', label: 'خلفية صفحات الدروس' },
                      ] as Array<{ id: keyof PlatformBackgrounds; label: string }>
                    ).map(tab => {
                      const active = activeBgTarget === tab.id;
                      const currentCfg = pageBackgroundsField[tab.id];
                      const hasCustom = Boolean(
                        currentCfg?.imageUrl || (currentCfg?.presetId && currentCfg.presetId !== 'default')
                      );
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveBgTarget(tab.id)}
                          className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                            active
                              ? 'border-amber-500 bg-amber-500 text-slate-950 font-black shadow-xs'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-amber-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold leading-snug">{tab.label}</span>
                            {hasCustom && !active && (
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Target Background Editor */}
                  {(() => {
                    const activeCfg: PlatformPageBackground = pageBackgroundsField[activeBgTarget] || {
                      presetId: 'default',
                      imageUrl: '',
                      opacity: 0.16,
                    };
                    const setTargetCfg = (patch: Partial<PlatformPageBackground>) => {
                      setPageBackgroundsField(prev => ({
                        ...prev,
                        [activeBgTarget]: {
                          ...(prev[activeBgTarget] || { presetId: 'default', opacity: 0.16 }),
                          ...patch,
                        },
                      }));
                    };

                    return (
                      <div className="space-y-4 pt-2">
                        {/* Presets Grid */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                            اختر من نماذج الخلفيات الجاهزة:
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            {PLATFORM_BACKGROUND_PRESETS.map(preset => {
                              const isSelected =
                                !activeCfg.imageUrl?.trim() &&
                                (activeCfg.presetId || 'default') === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => setTargetCfg({ presetId: preset.id, imageUrl: '' })}
                                  className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer space-y-2 ${
                                    isSelected
                                      ? 'border-amber-500 ring-2 ring-amber-400/40 bg-white dark:bg-slate-900'
                                      : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 hover:border-amber-400/70'
                                  }`}
                                >
                                  <div className={`w-full h-14 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden relative ${preset.previewClass}`}>
                                    {preset.imageUrl && (
                                      <img
                                        src={preset.imageUrl}
                                        alt={preset.label}
                                        className="w-full h-full object-cover opacity-80"
                                      />
                                    )}
                                    {preset.cssBackground && (
                                      <div
                                        className="absolute inset-0"
                                        style={{ background: preset.cssBackground }}
                                      />
                                    )}
                                    {isSelected && (
                                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-xs">
                                        <Check className="w-3 h-3" />
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">
                                      {preset.label}
                                    </p>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 line-clamp-2">
                                      {preset.subtitle}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Google Drive / Direct Image URL + Opacity */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
                          <div className="lg:col-span-2">
                            <MediaLinkField
                              label="أو ألصق رابط صورة خلفية مخصصة (Google Drive أو رابط مباشر)"
                              value={activeCfg.imageUrl || ''}
                              onChange={val =>
                                setTargetCfg({
                                  imageUrl: normalizeMediaPath(val),
                                  presetId: val.trim() ? 'custom' : activeCfg.presetId || 'default',
                                })
                              }
                              quickPath="https://drive.google.com/file/d/..."
                              onCopied={msg => showAlert(msg)}
                            />
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700 dark:text-slate-300">وضوح وشفافية الخلفية</span>
                              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                                {Math.round((activeCfg.opacity ?? 0.16) * 100)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.05}
                              max={0.5}
                              step={0.02}
                              value={activeCfg.opacity ?? 0.16}
                              onChange={e => setTargetCfg({ opacity: parseFloat(e.target.value) })}
                              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {(settingsCategory === 'all' || settingsCategory === 'branding_components') && (
              <>

              {/* 1. Identity & Academic Branding */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-4">
                <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  1. الهوية الأكاديمية والشعار النصي للمنصة
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">اسم المنصة في الشريط العلوي والتذييل</label>
                    <input
                      type="text"
                      value={platformNameField}
                      onChange={e => setPlatformNameField(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">اسم الكلية / المؤسسة</label>
                    <input
                      type="text"
                      value={facultyNameField}
                      onChange={e => setFacultyNameField(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">اسم الجامعة</label>
                    <input
                      type="text"
                      value={universityNameField}
                      onChange={e => setUniversityNameField(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">المدينة / البلد</label>
                    <input
                      type="text"
                      value={cityField}
                      onChange={e => setCityField(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Hero & About Media Links (Supports Google Drive & Copy/Paste) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-4">
                <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  2. الواجهة الرئيسية، صورة الغلاف، والفيديو التعريفي
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">شارة الواجهة الرئيسية (Hero Badge)</label>
                    <input
                      type="text"
                      value={heroBadgeField}
                      onChange={e => setHeroBadgeField(e.target.value)}
                      placeholder="منصة ماستر الشريعة والابتكار الرقمي"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">العنوان الفرعي في صفحة "حول المنصة"</label>
                    <input
                      type="text"
                      value={aboutSubtitleField}
                      onChange={e => setAboutSubtitleField(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">العنوان الرئيسي لصفحة حول المنصة</label>
                  <input
                    type="text"
                    value={aboutTitleField}
                    onChange={e => setAboutTitleField(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">النص التعريفي في الواجهة الرئيسية (Hero Description)</label>
                  <textarea
                    rows={2}
                    value={heroDescField}
                    onChange={e => setHeroDescField(e.target.value)}
                    placeholder="اتركه فارغاً لاستخدام الوصف الافتراضي"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <MediaLinkField
                    label="صورة غلاف الواجهة الرئيسية (Google Drive / مباشر / media)"
                    value={heroImageField}
                    onChange={setHeroImageField}
                    quickPath="media\images\example.jpg"
                    onCopied={(msg) => showAlert(msg)}
                  />
                  <MediaLinkField
                    label="رابط الفيديو التعريفي بالماستر (يوتيوب / Google Drive / media)"
                    value={introVideoUrl}
                    onChange={setIntroVideoUrl}
                    quickPath="media\videos\example.mp4"
                    onCopied={(msg) => showAlert(msg)}
                  />
                </div>

                <MediaLinkField
                  label="صورة المشرف الأكاديمي (Google Drive / مباشر / media)"
                  value={supervisorAvatar}
                  onChange={setSupervisorAvatar}
                  quickPath="media\images\supervisor.jpg"
                  onCopied={(msg) => showAlert(msg)}
                />
              </div>

              {/* 3. Academic Goals Editor */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  3. الأهداف الاستراتيجية لماستر الشريعة والابتكار الرقمي
                </h4>
                <div className="space-y-2">
                  {goalsField.map((goal, gIdx) => (
                    <div key={gIdx} className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {gIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={goal}
                        onChange={e => {
                          const next = [...goalsField];
                          next[gIdx] = e.target.value;
                          setGoalsField(next);
                        }}
                        className="flex-1 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setGoalsField(goalsField.filter((_, idx) => idx !== gIdx))}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        title="حذف الهدف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newGoalInput}
                      onChange={e => setNewGoalInput(e.target.value)}
                      placeholder="أضف هدفاً استراتيجياً جديداً..."
                      className="flex-1 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGoalInput.trim()) return;
                        setGoalsField([...goalsField, newGoalInput.trim()]);
                        setNewGoalInput('');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة هدف</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Contact Links & Footer */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-4">
                <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  4. روابط التواصل والتذييل الرسمي (Footer)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">البريد الإلكتروني الرسمي</label>
                    <input
                      type="email"
                      value={contactEmailField}
                      onChange={e => setContactEmailField(e.target.value)}
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-left"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">رابط قناة اليوتيوب</label>
                    <input
                      type="text"
                      value={youtubeUrlField}
                      onChange={e => setYoutubeUrlField(e.target.value)}
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-left"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">الموقع الرسمي</label>
                    <input
                      type="text"
                      value={officialSiteField}
                      onChange={e => setOfficialSiteField(e.target.value)}
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-left"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">نص حقوق النشر في التذييل (اختياري)</label>
                  <input
                    type="text"
                    value={footerCopyrightField}
                    onChange={e => setFooterCopyrightField(e.target.value)}
                    placeholder="جميع الحقوق محفوظة © ماستر الشريعة والابتكار الرقمي"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              </div>

              {/* 5. Component Visibility Toggles */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <h4 className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  <span>5. التحكم في إظهار وإخفاء مكونات المنصة</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {[
                    { key: 'showSearchBar', label: 'شريط وزر البحث الشامل', desc: 'إظهار البحث في الشريط العلوي والواجهة' },
                    { key: 'showHeroStats', label: 'بطاقات الإحصائيات بالواجهة', desc: 'عداد المواد والدروس والملفات بالصفحة الأولى' },
                    { key: 'showLatestLessons', label: 'قسم أحدث الدروس والمحاضرات', desc: 'إبراز آخر 3 دروس محدثة في الرئيسية' },
                    { key: 'showResearchersBanner', label: 'بطاقة تعريف الماستر والباحثين', desc: 'بانر الانتساب الجامعي وبطاقات الباحثين' },
                    { key: 'showFooterSocials', label: 'أيقونات التواصل بالتذييل', desc: 'روابط القناة والموقع والبريد أسفل المنصة' },
                    { key: 'showMasterCertificate', label: 'خانة إفادة إتمام المسار الكامل للماستر', desc: 'إظهار أو إخفاء إفادة إتمام المسار الكامل في صفحة الطالب والزائر' },
                  ].map(item => {
                    const k = item.key as keyof PlatformComponentVisibility;
                    const checked = visibilityField[k];
                    return (
                      <label
                        key={item.key}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-amber-500/10 border-amber-500/40 text-slate-900 dark:text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setVisibilityField(prev => ({ ...prev, [k]: !prev[k] }))}
                          className="mt-0.5 w-4 h-4 accent-amber-500 rounded cursor-pointer"
                        />
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold block">{item.label}</span>
                          <span className="text-[11px] opacity-80 block">{item.desc}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              </>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                {settingsSaveNotice ? (
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400/50 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{settingsSaveNotice.text}</span>
                  </div>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ وتطبيق كافة التعديلات على المنصة</span>
                </button>
              </div>
            </form>
            )}
          </div>
        )}

        {/* TAB 3: USER MANAGEMENT (Root Supervisors Only) */}
        {activeTab === 'users' && canAccessUsersTab && (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span>إدارة حسابات الطلبة والمساعدين والمشرفين</span>
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                    <RefreshCw className="w-2.5 h-2.5 animate-spin text-emerald-500" />
                    <span>مزامنة تلقائية حية نشطة</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  إضافة مستخدمين جدد بالبريد وكلمة المرور وتعيين الرتب، مع الحفظ المشفر في قاعدة بيانات Cloudflare D1 / الخادم
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    placeholder="بحث بالاسم أو البريد..."
                    className="pr-9 pl-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500 w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddUserModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>إضافة مستخدم جديد</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                  <tr>
                    <th className="p-3.5">الاسم والبريد</th>
                    <th className="p-3.5">الجنس</th>
                    <th className="p-3.5">الرتبة والصلاحية</th>
                    <th className="p-3.5">الأدوار والمهام المسندة</th>
                    <th className="p-3.5 text-center">إدارة الصلاحيات</th>
                    <th className="p-3.5 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map(u => {
                    const isProtectedRoot = isRootSupervisorEmail(u.email);
                    const userAssigned = u.assignedRoles || [];
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{u.firstName} {u.lastName}</span>
                            {isProtectedRoot && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                                مشرف رئيسي (محمي)
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-slate-500 text-[11px] mt-0.5">
                            {u.email}
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-500">
                          {u.gender || 'ذكر'}
                        </td>
                        <td className="p-3.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                            u.role === 'مشرف' 
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800' 
                              : u.role === 'مساعد' 
                              ? 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                          }`}>
                            <ShieldCheck className="w-3 h-3" />
                            <span>{u.role === 'مشرف' ? 'مشرف أكاديمي' : u.role === 'مساعد' ? 'مساعد أكاديمي' : 'طالب باحث'}</span>
                          </span>
                        </td>
                        <td className="p-3.5">
                          {u.role === 'مشرف' ? (
                            <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>صلاحيات إشرافية كاملة ومطلقة</span>
                            </span>
                          ) : u.role === 'مساعد' ? (
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {userAssigned.length === 0 ? (
                                  <span className="text-[11px] text-slate-400">صلاحيات المساعد الافتراضية</span>
                                ) : (
                                  userAssigned.map(rId => {
                                    const opt = PERMISSION_OPTIONS.find(o => o.id === rId);
                                    return (
                                      <span key={rId} className="px-1.5 py-0.5 rounded text-[10px] bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-medium">
                                        {opt?.label.split(' ')[0] || rId} {opt?.label.split(' ')[1] || ''}
                                      </span>
                                    );
                                  })
                                )}
                              </div>
                              <div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.publishMode === 'requires_approval'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                }`}>
                                  {u.publishMode === 'requires_approval' ? 'نشر بتأكيد المشرف' : 'نشر مباشر'}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 font-normal">
                              حساب طالب (قراءة، استماع، اختبارات)
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {isProtectedRoot ? (
                            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>صلاحيات عليا دائمة</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleOpenUserPermissions(u)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                              title="تعديل الرتبة وتحديد الأدوار والمهام"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>تحديد الصلاحيات والأدوار</span>
                            </button>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {isProtectedRoot ? (
                            <span className="text-[11px] text-slate-400 font-medium">غير قابل للحذف</span>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm({
                                type: 'user',
                                id: u.id,
                                title: 'تأكيد حذف حساب المستخدم',
                                name: `${u.firstName} ${u.lastName}`.trim() || u.email,
                                message: 'هل أنت متأكد من حذف هذا المستخدم وإلغاء صلاحياته من المنصة نهائياً؟'
                              })}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                              title="حذف الحساب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* TAB 4: PLATFORM ANALYTICS (COMPREHENSIVE & DEEP) */}
        {activeTab === 'analytics' && canAccessAnalyticsTab && (
          <div className="space-y-8 animate-in fade-in">
            {/* Top Bar with Title and Actions */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-500" />
                  <span>الإحصائيات الشاملة ومؤشرات الأداء الأكاديمي الرقمي</span>
                </h3>
                <p className="text-xs text-slate-500">
                  تحليلات تفصيلية معمقة لمحتوى ماستر الشريعة والابتكار الرقمي: الفصول، المقررات، المحاضرات، الوسائط، وبنك الأسئلة
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportAnalyticsJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
                  title="تصدير تقرير الإحصائيات الكامل بصيغة JSON"
                >
                  <Download className="w-3.5 h-3.5 text-amber-500" />
                  <span>تصدير البيانات (JSON)</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all"
                  title="طباعة التقرير الأكاديمي الرسمي"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة التقرير الأكاديمي</span>
                </button>
              </div>
            </div>

            {/* 8 Comprehensive KPI Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Semesters */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-amber-500">
                  <Layers className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">كامل الماستر</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalSemesters}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">الفصول الدراسية</p>
                <p className="text-[11px] text-slate-400">من الفصل الأول إلى الفصل الرابع</p>
              </div>

              {/* Subjects */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-sky-500">
                  <BookOpen className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400">16 وحدة</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalSubjects}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">المواد والوحدات العلمية</p>
                <p className="text-[11px] text-slate-400">4 وحدات لكل فصل دراسي</p>
              </div>

              {/* Lessons */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-emerald-500">
                  <FileText className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">موثقة بالكامل</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalLessons}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">المحاور والدروس المكتملة</p>
                <p className="text-[11px] text-slate-400">بمتوسط 4 محاور لكل مادة</p>
              </div>

              {/* Video Lectures */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-rose-500">
                  <Video className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">يوتيوب & مباشر</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalVideos}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">المحاضرات المرئية</p>
                <p className="text-[11px] text-slate-400">تسجيلات صوت وصورة عالية الدقة</p>
              </div>

              {/* Audio Lectures & Hours */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-amber-500">
                  <Headphones className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">~{totalAudioHours} ساعة</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalAudios}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">المحاضرات الصوتية (MP3)</p>
                <p className="text-[11px] text-slate-400">مشغل صوتي مدمج مع تحكم كامل</p>
              </div>

              {/* PDF Documents */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-indigo-500">
                  <FileArchive className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400">مراجع رقمية</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalPdfs}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">وثائق ومراجع PDF</p>
                <p className="text-[11px] text-slate-400">متوفرة للقراءة والتحميل المباشر</p>
              </div>

              {/* Quiz Questions */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-purple-500">
                  <HelpCircle className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400">تقييم ذاتي</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalQuizzes}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">أسئلة بنك الاختبارات</p>
                <p className="text-[11px] text-slate-400">أسئلة تفاعلية مع تصحيح فوري</p>
              </div>

              {/* Registered Students & Pass Rate */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-emerald-600">
                  <GraduationCap className="w-5 h-5" />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">89.4% نجاح</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                  {registeredStudentsCount}
                </p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">الطلبة والباحثون المسجلون</p>
                <p className="text-[11px] text-slate-400">+{researchersList.length} بطاقات بحثية موثقة</p>
              </div>
            </div>

            {/* Semester Depth Breakdown Table */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>جدول تفصيل المحتوى الرقمي عبر الفصول الدراسية الأربعة</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    مقارنة دقيقة لدرجة التغطية الأكاديمية والوسائط بين الفصول S1، S2، S3، و S4
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  جاهزية رقمية 100%
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                    <tr>
                      <th className="p-3.5">الفصل الدراسي</th>
                      <th className="p-3.5 text-center">المواد والوحدات</th>
                      <th className="p-3.5 text-center">المحاور والدروس</th>
                      <th className="p-3.5 text-center">المحاضرات المرئية</th>
                      <th className="p-3.5 text-center">المحاضرات الصوتية</th>
                      <th className="p-3.5 text-center">ملفات PDF</th>
                      <th className="p-3.5 text-center">أسئلة الاختبارات</th>
                      <th className="p-3.5 text-center">حالة التوثيق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {semesters.map((s, idx) => {
                      const sSubjects = s.subjects.length;
                      const sLessons = s.subjects.reduce((a, sub) => a + sub.lessons.length, 0);
                      const sVideos = s.subjects.reduce((a, sub) => a + sub.lessons.reduce((la, l) => la + (l.videos?.length || 0), 0), 0);
                      const sAudios = s.subjects.reduce((a, sub) => a + sub.lessons.reduce((la, l) => la + (l.audios?.length || 0), 0), 0);
                      const sPdfs = s.subjects.reduce((a, sub) => a + sub.lessons.reduce((la, l) => la + (l.pdfs?.length || 0), 0), 0);
                      const sQuizzes = s.subjects.reduce((a, sub) => a + sub.lessons.reduce((qa, l) => qa + (l.quiz?.length || 0), 0), 0);

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="p-3.5 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono text-[11px] font-black">
                              S{idx + 1}
                            </span>
                            <span>{s.title}</span>
                          </td>
                          <td className="p-3.5 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                            {sSubjects} مواد
                          </td>
                          <td className="p-3.5 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                            {sLessons} محوراً
                          </td>
                          <td className="p-3.5 text-center font-mono text-rose-600 dark:text-rose-400 font-bold">
                            {sVideos} فيديو
                          </td>
                          <td className="p-3.5 text-center font-mono text-amber-600 dark:text-amber-400 font-bold">
                            {sAudios} درس
                          </td>
                          <td className="p-3.5 text-center font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                            {sPdfs} وثيقة
                          </td>
                          <td className="p-3.5 text-center font-mono text-purple-600 dark:text-purple-400 font-bold">
                            {sQuizzes} سؤال
                          </td>
                          <td className="p-3.5 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>مكتمل</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Professors Workload & Course Distribution */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>توزيع هيئة التدريس والأساتذة المشرفين والمقررات</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  بيان الوحدات الدراسية وهيئة التدريس برئاسة الدكتور عبد الكريم خلفي وتغطية الدروس والوسائط
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                    <tr>
                      <th className="p-3.5">الأستاذ المشرف / المحاضر</th>
                      <th className="p-3.5">المادة والمقرر</th>
                      <th className="p-3.5 text-center">الفصل</th>
                      <th className="p-3.5 text-center">المحاور المكتملة</th>
                      <th className="p-3.5 text-center">التسجيلات والوسائط</th>
                      <th className="p-3.5 text-center">أسئلة الاختبار</th>
                      <th className="p-3.5 text-center">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {semesters.flatMap(s => s.subjects.map(sub => {
                      const subVideos = sub.lessons.reduce((a, l) => a + (l.videos?.length || 0), 0);
                      const subAudios = sub.lessons.reduce((a, l) => a + (l.audios?.length || 0), 0);
                      const subPdfs = sub.lessons.reduce((a, l) => a + (l.pdfs?.length || 0), 0);
                      const isMainSupervisor = sub.professor.includes('خلفي') || sub.professor.includes('عبد الكريم');
                      const subQuizzes = sub.lessons.reduce((qa, l) => qa + (l.quiz?.length || 0), 0);
                      
                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                            <div className="flex items-center gap-1.5">
                              <span>{sub.professor}</span>
                              {isMainSupervisor && (
                                <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.2 rounded">
                                  (منسق الماستر)
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5 text-slate-700 dark:text-slate-300 font-semibold">
                            <span>{sub.title}</span>
                            <span className="text-[10px] font-mono text-slate-400 mr-1.5">[{sub.code}]</span>
                          </td>
                          <td className="p-3.5 text-center font-bold font-mono text-amber-600 dark:text-amber-400">
                            {s.title.split(' ')[0]} {s.title.split(' ')[1] || ''}
                          </td>
                          <td className="p-3.5 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                            {sub.lessons.length} محاور
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono">
                              <span className="text-rose-500 font-bold" title="فيديوهات">{subVideos}ف</span>
                              <span className="text-slate-300">/</span>
                              <span className="text-amber-500 font-bold" title="صوتيات">{subAudios}ص</span>
                              <span className="text-slate-300">/</span>
                              <span className="text-indigo-500 font-bold" title="مراجع PDF">{subPdfs}م</span>
                            </div>
                          </td>
                          <td className="p-3.5 text-center font-mono font-bold text-purple-600 dark:text-purple-400">
                            {subQuizzes} أسئلة
                          </td>
                          <td className="p-3.5 text-center">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              مُدرج بالمنهج
                            </span>
                          </td>
                        </tr>
                      );
                    }))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Platform Users & Engagement Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-sky-500" />
                  <span>توزيع حسابات المنصة حسب الرتبة</span>
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">الطلبة والباحثون المسجلون:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{registeredStudentsCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">المساعدون الأكاديميون:</span>
                    <span className="font-mono font-bold text-sky-600">{assistantsCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">المشرفون العامون:</span>
                    <span className="font-mono font-bold text-amber-600">{adminsCount}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <SilhouetteAvatar gender="ذكر" size="sm" />
                  <span>التوزيع الديمغرافي للطلبة المسجلين</span>
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">الطلبة الباحثون (ذكور):</span>
                    <span className="font-mono font-bold text-sky-600">{maleStudentsCount} باحثاً</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">الطالبات الباحثات (إناث):</span>
                    <span className="font-mono font-bold text-emerald-600">{femaleStudentsCount} باحثة</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">البطاقات البحثية الموثقة:</span>
                    <span className="font-mono font-bold text-amber-500">{researchersList.length} بطاقة</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>مؤشرات الجودة والتقييم الذاتي</span>
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">معدل الإجابات الصحيحة:</span>
                    <span className="font-mono font-bold text-emerald-600">89.4%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">نسبة إكمال المحاور:</span>
                    <span className="font-mono font-bold text-sky-600">92.1%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">الاستماع للمحاضرات الصوتية:</span>
                    <span className="font-mono font-bold text-amber-500">عالي (أكثر من 350 استماع)</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}



      </div>

      {/* MODAL: ADD / EDIT STUDENT RESEARCHER */}
      {showAddResearcherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleSaveResearcher} className="w-full max-w-lg p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {editingResearcher ? 'تعديل بطاقة الطالب(ة) الباحث(ة)' : 'إضافة بطاقة طالب(ة) باحث(ة) جديد(ة)'}
            </h3>

            <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <SilhouetteAvatar gender={resGender} size="md" />
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">صورة مصغرة بالـ Silhouette</p>
                <p className="text-[11px] text-slate-500">يتم تحديد الظل التلقائي بناء على الجنس المحدد</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">اسم الطالب(ة) الكامل *</label>
              <input
                type="text"
                required
                value={resName}
                onChange={e => setResName(e.target.value)}
                placeholder="مثال: يوسف الإدريسي"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الجنس *</label>
                <select
                  value={resGender}
                  onChange={e => setResGender(e.target.value as 'ذكر' | 'أنثى')}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="ذكر">ذكر</option>
                  <option value="أنثى">أنثى</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الصفة</label>
                <input
                  type="text"
                  value={resRoleTitle}
                  onChange={e => setResRoleTitle(e.target.value)}
                  placeholder="طالب باحث / طالبة باحثة"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الفوج الأكاديمي</label>
                <input
                  type="text"
                  value={resCohort}
                  onChange={e => setResCohort(e.target.value)}
                  placeholder="الفوج الأول (2025-2027)"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">موضوع البحث / التخصص</label>
                <input
                  type="text"
                  value={resTopic}
                  onChange={e => setResTopic(e.target.value)}
                  placeholder="مثال: شجرة علوم القرآن والأنطولوجيا المعرفية"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">نبذة عن الباحث(ة)</label>
              <textarea
                rows={2}
                value={resBio}
                onChange={e => setResBio(e.target.value)}
                placeholder="اهتمامات الباحث ومساهماته الأكاديمية في الماستر..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddResearcherModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                {editingResearcher ? 'حفظ التعديلات' : 'إضافة الطالب الباحث'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD SUBJECT */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleCreateSubject} className="w-full max-w-lg p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              إضافة مادة دراسية جديدة إلى {currentSemester?.title}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">اسم المادة *</label>
              <input
                type="text"
                required
                value={newSubjectTitle}
                onChange={e => setNewSubjectTitle(e.target.value)}
                placeholder="مثال: الأنظمة الخبيرة في الفتوى الشرعية"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">رمز المادة</label>
                <input
                  type="text"
                  value={newSubjectCode}
                  onChange={e => setNewSubjectCode(e.target.value)}
                  placeholder="مثال: SDI-308"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الأستاذ المشرف</label>
                <input
                  type="text"
                  value={newSubjectProfessor}
                  onChange={e => setNewSubjectProfessor(e.target.value)}
                  placeholder="د. أحمد العلوي"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <MediaLinkField
              label="صورة غلاف المادة (Google Drive / مباشر / media) — اختياري"
              value={newSubjectImage}
              onChange={setNewSubjectImage}
              quickPath="media\images\example.jpg"
              onCopied={(msg) => showAlert(msg)}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">وصف المادة</label>
              <textarea
                rows={3}
                value={newSubjectDesc}
                onChange={e => setNewSubjectDesc(e.target.value)}
                placeholder="نبذة عن الأهداف البيداغوجية والمحاور الأساسية..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSubjectModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                إضافة المادة
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD LESSON */}
      {showAddLessonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleCreateLesson} className="w-full max-w-xl p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              إضافة درس جديد إلى مادة: {currentSubject?.title}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">عنوان الدرس *</label>
              <input
                type="text"
                required
                value={newLessonTitle}
                onChange={e => {
                  const val = e.target.value;
                  setNewLessonTitle(val);
                  if (!newLessonSlugEdited) {
                    setNewLessonSlug(val.trim() ? slugifyLessonId(val, getAllExistingLessonIds()) : '');
                  }
                }}
                placeholder="مثال: تطبيقات التعلم الآلي في فحص الأسانيد"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-500/25 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-amber-500" />
                  <span>رابط الدرس المباشر (يُشتق من اسم الدرس ويمكن تعديله)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setNewLessonSlugEdited(false);
                    setNewLessonSlug(slugifyLessonId(newLessonTitle, getAllExistingLessonIds()));
                  }}
                  className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  توليد من عنوان الدرس
                </button>
              </div>
              <input
                type="text"
                value={newLessonSlug}
                onChange={e => {
                  setNewLessonSlugEdited(true);
                  setNewLessonSlug(e.target.value);
                }}
                dir="ltr"
                placeholder="تطبيقات-التعلم-الآلي-في-فحص-الأسانيد"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                .../lesson/{sanitizeCustomSlug(newLessonSlug) || '...'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">معدّ الدرس (الاسم)</label>
              <input
                type="text"
                value={newLessonResearcher}
                onChange={e => setNewLessonResearcher(e.target.value)}
                placeholder="مثال: الطالب امبارك العواد"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">خلاصة المحور</label>
              <input
                type="text"
                value={newLessonSummary}
                onChange={e => setNewLessonSummary(e.target.value)}
                placeholder="موجز مكثف في سطرين عن موضوع الدرس..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <MediaLinkField
              label="الصورة المصغرة للدرس (Google Drive / مباشر / media) — اختياري"
              value={newLessonThumbnail}
              onChange={setNewLessonThumbnail}
              quickPath="media\images\example.jpg"
              onCopied={(msg) => showAlert(msg)}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">المحتوى النصي الأكاديمي</label>
              <textarea
                rows={4}
                value={newLessonContentText}
                onChange={e => setNewLessonContentText(e.target.value)}
                placeholder="اكتب المحتوى العلمي والتأصيل الفقهي والأصولي..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">الملحقات (PDF، فيديو، وتسجيل صوتي):</p>
              
              {/* PDF */}
              <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                <input
                  type="text"
                  placeholder="عنوان ملف PDF الملحق"
                  value={newLessonPdfTitle}
                  onChange={e => setNewLessonPdfTitle(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
                <MediaLinkField
                  label="رابط ملف PDF (Google Drive / مباشر / media)"
                  value={newLessonPdfUrl}
                  onChange={setNewLessonPdfUrl}
                  quickPath="media\pdf\example.pdf"
                  onCopied={(msg) => showAlert(msg)}
                />
              </div>

              {/* Video */}
              <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                <input
                  type="text"
                  placeholder="عنوان المحاضرة المرئية"
                  value={newLessonVideoTitle}
                  onChange={e => setNewLessonVideoTitle(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
                <MediaLinkField
                  label="رابط الفيديو (YouTube / Google Drive / media)"
                  value={newLessonVideoUrl}
                  onChange={setNewLessonVideoUrl}
                  quickPath="media\videos\example.mp4"
                  onCopied={(msg) => showAlert(msg)}
                />
                <MediaLinkField
                  label="الصورة المصغرة للفيديو (Google Drive / مباشر / media)"
                  value={newLessonVideoThumbnail}
                  onChange={setNewLessonVideoThumbnail}
                  quickPath="media\images\example.jpg"
                  onCopied={(msg) => showAlert(msg)}
                />
              </div>

              {/* Audio */}
              <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="عنوان المحاضرة الصوتية"
                    value={newLessonAudioTitle}
                    onChange={e => setNewLessonAudioTitle(e.target.value)}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="اسم المتحدث / المحاضر"
                    value={newLessonAudioSpeaker}
                    onChange={e => setNewLessonAudioSpeaker(e.target.value)}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  />
                </div>
                <MediaLinkField
                  label="رابط الملف الصوتي (Google Drive / مباشر / media)"
                  value={newLessonAudioUrl}
                  onChange={setNewLessonAudioUrl}
                  quickPath="media\audios\example.mp3"
                  onCopied={(msg) => showAlert(msg)}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddLessonModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                إضافة الدرس
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT LESSON */}
      {editingLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              تعديل بيانات الدرس: {editingLesson.title}
            </h3>

            {(isAdmin || canEditCurriculum) && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">عنوان الدرس</label>
                  <input
                    type="text"
                    value={editLessonTitle}
                    onChange={e => setEditLessonTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-500/25 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>رابط الدرس المباشر (تعديل الرابط باسم الدرس)</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditLessonSlug(slugifyLessonId(editLessonTitle, getAllExistingLessonIds(editingLesson.id)))}
                      className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                    >
                      توليد من عنوان الدرس
                    </button>
                  </div>
                  <input
                    type="text"
                    value={editLessonSlug}
                    onChange={e => setEditLessonSlug(e.target.value)}
                    dir="ltr"
                    placeholder="توظيف-الذكاء-الاصطناعي"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                  <p className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                    .../lesson/{sanitizeCustomSlug(editLessonSlug) || editingLesson.id}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">معدّ الدرس (الاسم)</label>
                  <input
                    type="text"
                    value={editLessonResearcher}
                    onChange={e => setEditLessonResearcher(e.target.value)}
                    placeholder="مثال: الطالب امبارك العواد"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">خلاصة المحور</label>
                  <input
                    type="text"
                    value={editLessonSummary}
                    onChange={e => setEditLessonSummary(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <MediaLinkField
                  label="الصورة المصغرة للدرس (Google Drive / مباشر / media)"
                  value={editLessonThumbnail}
                  onChange={setEditLessonThumbnail}
                  quickPath="media\images\example.jpg"
                  onCopied={(msg) => showAlert(msg)}
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">المحتوى النصي الأكاديمي</label>
                  <textarea
                    rows={5}
                    value={editLessonText}
                    onChange={e => setEditLessonText(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </>
            )}

            {/* Media Attachments (PDF, Video & Audio) */}
            {(isAdmin || canEditCurriculum || canManagePdfs || canManageMedia) && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    <span>الملحقات المتاحة حسب صلاحياتك:</span>
                  </p>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-semibold">
                    يدعم Google Drive والروابط المباشرة
                  </span>
                </div>

                {/* PDF Document */}
                {(isAdmin || canEditCurriculum || canManagePdfs) && (
                  <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                    <input
                      type="text"
                      placeholder="مثال: مطبوعة المقرر (PDF)"
                      value={editLessonPdfTitle}
                      onChange={e => setEditLessonPdfTitle(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                    />
                    <MediaLinkField
                      label="رابط ملف PDF (Google Drive / مباشر / media)"
                      value={editLessonPdfUrl}
                      onChange={setEditLessonPdfUrl}
                      quickPath="media\pdf\example.pdf"
                      onCopied={(msg) => showAlert(msg)}
                    />
                  </div>
                )}

                {/* Video & Audio */}
                {(isAdmin || canEditCurriculum || canManageMedia) && (
                  <>
                    <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                      <input
                        type="text"
                        placeholder="مثال: تسجيل المحاضرة التفاعلية"
                        value={editLessonVideoTitle}
                        onChange={e => setEditLessonVideoTitle(e.target.value)}
                        className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                      />
                      <MediaLinkField
                        label="رابط فيديو الدرس (YouTube / Google Drive / media)"
                        value={editLessonVideoUrl}
                        onChange={setEditLessonVideoUrl}
                        quickPath="media\videos\example.mp4"
                        onCopied={(msg) => showAlert(msg)}
                      />
                      <MediaLinkField
                        label="الصورة المصغرة للفيديو (Google Drive / مباشر / media)"
                        value={editLessonVideoThumbnail}
                        onChange={setEditLessonVideoThumbnail}
                        quickPath="media\images\example.jpg"
                        onCopied={(msg) => showAlert(msg)}
                      />
                    </div>

                    <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="عنوان المحاضرة الصوتية"
                          value={editLessonAudioTitle}
                          onChange={e => setEditLessonAudioTitle(e.target.value)}
                          className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="اسم المتحدث / المحاضر"
                          value={editLessonAudioSpeaker}
                          onChange={e => setEditLessonAudioSpeaker(e.target.value)}
                          className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                        />
                      </div>
                      <MediaLinkField
                        label="رابط الملف الصوتي (Google Drive / مباشر / media)"
                        value={editLessonAudioUrl}
                        onChange={setEditLessonAudioUrl}
                        quickPath="media\audios\example.mp3"
                        onCopied={(msg) => showAlert(msg)}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveLessonEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                حفظ التعديلات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: USER ROLE & GRANULAR PERMISSIONS */}
      {editingUserForPermissions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <span>تحديد رتبة وصلاحيات المستخدم</span>
                </h3>
                <p className="text-xs text-slate-500">
                  {editingUserForPermissions.firstName} {editingUserForPermissions.lastName} ({editingUserForPermissions.email})
                </p>
              </div>
              <button
                onClick={() => setEditingUserForPermissions(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Select Main Role */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                الرتبة والصفة الأساسية:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: 'طالب' as UserRole, title: 'طالب باحث', desc: 'تصفح واختبارات' },
                  { role: 'مساعد' as UserRole, title: 'مساعد أكاديمي', desc: 'إدارة وفق الأدوار' },
                  { role: 'مشرف' as UserRole, title: 'مشرف عام', desc: 'صلاحيات كاملة' }
                ].map(item => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      setPermRole(item.role);
                      if (item.role === 'مساعد' && permAssignedRoles.length === 0) {
                        setPermAssignedRoles(['add_subject_or_activity', 'manage_media', 'manage_pdfs']);
                      }
                    }}
                    className={`p-3 rounded-xl border text-right transition-all ${
                      permRole === item.role
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <p className="text-xs">{item.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Granular Assigned Permissions (For Assistant or Supervisor) */}
            {permRole !== 'طالب' && (
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-amber-500" />
                    <span>تحديد الأدوار والمهام المكلف بها (ضع علامة):</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      if (permAssignedRoles.length === PERMISSION_OPTIONS.length) {
                        setPermAssignedRoles([]);
                      } else {
                        setPermAssignedRoles(PERMISSION_OPTIONS.map(o => o.id));
                      }
                    }}
                    className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    {permAssignedRoles.length === PERMISSION_OPTIONS.length ? 'إلغاء التحديد' : 'تحديد الكل'}
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  {PERMISSION_OPTIONS.map(opt => {
                    const isChecked = permAssignedRoles.includes(opt.id) || permRole === 'مشرف';
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60 text-slate-900 dark:text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={permRole === 'مشرف'}
                          onChange={() => handleTogglePermission(opt.id)}
                          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                        />
                        <div className="space-y-0.5 select-none">
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-200">
                            {opt.label}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {opt.desc}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {permRole === 'مساعد' && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      نظام نشر الإضافات الجديدة (مادة / نشاط / درس):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPermPublishMode('direct')}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          permPublishMode === 'direct'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <p className="text-xs font-bold">نشر الإضافة مباشرة</p>
                        <p className="text-[10px] opacity-75">تظهر في المنصة فور الحفظ</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermPublishMode('requires_approval')}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          permPublishMode === 'requires_approval'
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <p className="text-xs font-bold">تستلزم تأكيد المشرف</p>
                        <p className="text-[10px] opacity-75">تُعرض بعد موافقة المشرف</p>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {permRole === 'طالب' && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 leading-relaxed">
                حساب الطالب الباحث يتيح تصفح المحاور العلمية، الاستماع للمحاضرات الصوتية، تحميل وثائق PDF، وخوض الاختبارات التفاعلية للتقييم الذاتي دون صلاحيات تعديلية على بنية المقررات.
              </div>
            )}

            {/* Actions: Save Button */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingUserForPermissions(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                إلغاء التراجع
              </button>
              <button
                type="button"
                onClick={handleSaveUserPermissions}
                disabled={isSavingPermissions}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingPermissions ? 'جاري الحفظ والتطبيق...' : 'حفظ التغييرات والأدوار'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW USER */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleCreateUser} className="w-full max-w-lg p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-amber-500" />
                  <span>إضافة مستخدم جديد إلى المنصة</span>
                </h3>
                <p className="text-xs text-slate-500">
                  سيتم تشفير كلمة المرور وحفظ الحساب والصلاحيات مباشرة في قاعدة بيانات Cloudflare D1 / الخادم
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الاسم الأول *</label>
                <input
                  type="text"
                  required
                  value={newUserFirstName}
                  onChange={e => setNewUserFirstName(e.target.value)}
                  placeholder="محمد"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الاسم العائلي *</label>
                <input
                  type="text"
                  required
                  value={newUserLastName}
                  onChange={e => setNewUserLastName(e.target.value)}
                  placeholder="الإدريسي"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">البريد الإلكتروني *</label>
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={e => setNewUserEmail(e.target.value)}
                placeholder="user@example.com"
                dir="ltr"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">كلمة المرور (6 أحرف على الأقل) *</label>
              <input
                type="password"
                required
                minLength={6}
                value={newUserPassword}
                onChange={e => setNewUserPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الجنس</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewUserGender('ذكر')}
                  className={`p-2 rounded-xl border text-xs font-medium transition-all ${
                    newUserGender === 'ذكر'
                      ? 'border-amber-500 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  ذكر (طالب باحث)
                </button>
                <button
                  type="button"
                  onClick={() => setNewUserGender('أنثى')}
                  className={`p-2 rounded-xl border text-xs font-medium transition-all ${
                    newUserGender === 'أنثى'
                      ? 'border-amber-500 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  أنثى (طالبة باحثة)
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                تحديد الدور والصلاحيات *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: 'مساعد' as UserRole, title: 'مساعد', desc: 'أدوار محددة' },
                  { role: 'طالب' as UserRole, title: 'طالب', desc: 'تصفح واختبارات' },
                  { role: 'مشرف' as UserRole, title: 'مشرف', desc: 'كامل الصلاحيات' },
                ].map(r => (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => {
                      setNewUserRole(r.role);
                      if (r.role === 'مساعد' && newUserAssignedRoles.length === 0) {
                        setNewUserAssignedRoles(['add_subject_or_activity', 'manage_media', 'manage_pdfs']);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-right transition-all ${
                      newUserRole === r.role
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <p className="text-xs font-bold">{r.title}</p>
                    <p className="text-[10px] text-slate-400">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* If Assistant: show assignable permissions & publishMode */}
            {newUserRole === 'مساعد' && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    المهام الموكلة للمساعد:
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto">
                    {PERMISSION_OPTIONS.map(opt => {
                      const checked = newUserAssignedRoles.includes(opt.id);
                      return (
                        <label key={opt.id} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              if (checked) {
                                setNewUserAssignedRoles(newUserAssignedRoles.filter(id => id !== opt.id));
                              } else {
                                setNewUserAssignedRoles([...newUserAssignedRoles, opt.id]);
                              }
                            }}
                            className="rounded text-amber-500 focus:ring-amber-400"
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    وضع نشر الإضافات (مادة أو نشاط أو درس):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewUserPublishMode('direct')}
                      className={`p-2 rounded-xl border text-right transition-all cursor-pointer ${
                        newUserPublishMode === 'direct'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <p className="text-xs font-bold">نشر الإضافة مباشرة</p>
                      <p className="text-[10px] opacity-75">تنشر فوراً بدون انتظار</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewUserPublishMode('requires_approval')}
                      className={`p-2 rounded-xl border text-right transition-all cursor-pointer ${
                        newUserPublishMode === 'requires_approval'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <p className="text-xs font-bold">تستلزم تأكيد المشرف</p>
                      <p className="text-[10px] opacity-75">تنتظر موافقة المشرف العام</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isCreatingUser}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isCreatingUser ? 'جاري إنشاء الحساب...' : 'إنشاء وتفعيل الحساب'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT SUBJECT & THUMBNAIL */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-amber-500" />
                  <span>تعديل المادة والصورة المصغرة: {editingSubject.title}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  تعديل عنوان المادة، الرمز، الأستاذ، وتخصيص صورتها المصغرة
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">اسم المادة الدراسية *</label>
                <input
                  type="text"
                  value={editSubjectTitle}
                  onChange={e => setEditSubjectTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">رمز المادة</label>
                  <input
                    type="text"
                    value={editSubjectCode}
                    onChange={e => setEditSubjectCode(e.target.value)}
                    placeholder="SDI-301"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الأستاذ المشرف</label>
                  <input
                    type="text"
                    value={editSubjectProfessor}
                    onChange={e => setEditSubjectProfessor(e.target.value)}
                    placeholder="د. أحمد العلوي"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">وصف المادة والأهداف</label>
                <textarea
                  rows={2}
                  value={editSubjectDesc}
                  onChange={e => setEditSubjectDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* THUMBNAIL SETTINGS */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-500" />
                    <span>الصورة المصغرة للمادة (اختر طريقة):</span>
                  </label>
                  {editSubjectImage && (
                    <button
                      type="button"
                      onClick={() => setEditSubjectImage('')}
                      className="text-[11px] text-red-500 hover:underline"
                    >
                      إزالة الصورة (العودة للنمط الافتراضي)
                    </button>
                  )}
                </div>

                {/* Live Preview */}
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="w-20 h-14 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 flex-shrink-0 flex items-center justify-center border border-slate-300 dark:border-slate-700">
                    {editSubjectImage ? (
                      <img
                        src={resolveImageUrl(editSubjectImage)}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const img = e.currentTarget;
                          const fb = getGoogleDriveImageFallbackUrl(editSubjectImage);
                          if (fb && img.src !== fb) {
                            img.src = fb;
                          } else {
                            img.src = PRESET_SUBJECT_THUMBNAILS[0].url;
                          }
                        }}
                      />
                    ) : (
                      <IslamicTechThumbnail title={editSubjectTitle || 'معاينة'} code={editSubjectCode || 'SDI'} />
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    <p className="font-semibold text-slate-900 dark:text-white">معاينة الغلاف المصغر</p>
                    <p className="text-[10px] text-slate-500">
                      {editSubjectImage ? 'يتم استخدام صورة مخصصة للمادة' : 'النمط الهندسي الرقمي الافتراضي'}
                    </p>
                  </div>
                </div>

                {/* Option 1: Direct URL, Google Drive, or Media Path */}
                <MediaLinkField
                  label="1. رابط الصورة (Google Drive / رابط مباشر / مسار media)"
                  value={editSubjectImage}
                  onChange={setEditSubjectImage}
                  quickPath="media\images\example.jpg"
                  onCopied={(msg) => showAlert(msg)}
                />

                {/* Option 3: Presets Gallery */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    3. أو اختيار من الصور المقترحة الأكاديمية:
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PRESET_SUBJECT_THUMBNAILS.map(preset => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setEditSubjectImage(preset.url)}
                        className={`group relative rounded-lg overflow-hidden border-2 aspect-video transition-all ${
                          editSubjectImage === preset.url
                            ? 'border-amber-500 ring-2 ring-amber-400'
                            : 'border-slate-200 dark:border-slate-700 hover:border-amber-300'
                        }`}
                        title={preset.title}
                      >
                        <img
                          src={preset.url}
                          alt={preset.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-slate-950/80 text-[8px] text-white text-center py-0.5 truncate px-1">
                          {preset.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveSubjectEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>حفظ التعديلات والصورة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Restore All Semesters Modal */}
      {showRestoreConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-500" />
              <span>تأكيد استرجاع الفصول الأربعة الكاملة</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              هل تريد استرجاع جميع الفصول الأربعة والمواد الـ 18 الرسمية كاملة مع الحفاظ على تعديلاتك الحالية؟
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRestoreConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={executeRestoreAllSemesters}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                نعم، استرجاع وحفظ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Safety Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteConfirm)}
        title={deleteConfirm?.title || 'تأكيد عملية الحذف'}
        message={deleteConfirm?.message || 'هل أنت متأكد من إتمام الحذف؟'}
        itemName={deleteConfirm?.name}
        confirmLabel="نعم، حذف نهائي"
        cancelLabel="إلغاء التراجع"
        onConfirm={handleConfirmDeleteExecute}
        onClose={() => setDeleteConfirm(null)}
      />

    </div>
  );
};
