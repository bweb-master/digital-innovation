import React, { useState } from 'react';
import { PlatformInfo, StudentResearcher } from '../types';
import { initialResearchers } from '../data/modules/researchers';
import { SilhouetteAvatar } from './SilhouetteAvatar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl, getGoogleDriveImageFallbackUrl } from '../utils/mediaUrl';
import { PageBackgroundLayer } from '../utils/backgrounds';
import { 
  Building2, 
  Award, 
  GraduationCap, 
  Users, 
  Sparkles, 
  BookOpen, 
  Search, 
  ShieldCheck, 
  ArrowLeft, 
  ArrowRight,
  Edit3,
  CheckCircle2, 
  Bookmark,
  Trash2,
  Plus,
  X,
  RotateCcw,
  Download
} from 'lucide-react';

interface AboutPageProps {
  platformInfo: PlatformInfo;
  onUpdatePlatformInfo?: (newInfo: PlatformInfo) => Promise<void>;
  onNavigateToAdmin?: () => void;
  onExploreSemesters?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  platformInfo,
  onUpdatePlatformInfo,
  onNavigateToAdmin,
  onExploreSemesters
}) => {
  const { canManagePlatformSettings, canManageResearchers, isProjectEnvironment, getAuthHeaders } = useAuth();
  const { isRtl } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGender, setFilterGender] = useState<'all' | 'ذكر' | 'أنثى'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [supervisorAvatarError, setSupervisorAvatarError] = useState(false);

  // Add / Edit Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [formRole, setFormRole] = useState('طالب باحث');
  const [formCohort, setFormCohort] = useState('ماستر الشريعة والابتكار الرقمي');
  const [formTopic, setFormTopic] = useState('');
  const [formBio, setFormBio] = useState('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [downloadingGuide, setDownloadingGuide] = useState(false);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDownloadWordGuide = async () => {
    if (downloadingGuide) return;
    setDownloadingGuide(true);
    try {
      let res = await fetch('/api/download-platform-guide');
      if (!res.ok) {
        res = await fetch('/platform-guide.docx');
      }
      if (!res.ok) {
        throw new Error('تعذر العثور على ملف الوورد في الخادم');
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes.length < 100 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error('الملف المستلم غير صالح؛ تأكد من رفع مجلد public إلى الخادم.');
      }
      const blob = new Blob([buf], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'دليل_منصة_الشريعة_والابتكار_الرقمي.docx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      showToast('تم تحميل ملف الوورد الشامل بنجاح ✅');
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء تحميل ملف الوورد');
    } finally {
      setDownloadingGuide(false);
    }
  };

  const researchers = platformInfo.researchers || initialResearchers || [];

  const filteredResearchers = researchers.filter(r => {
    const matchesGender = filterGender === 'all' || r.gender === filterGender;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q || 
      r.name.toLowerCase().includes(q) ||
      (r.researchTopic && r.researchTopic.toLowerCase().includes(q)) ||
      (r.bio && r.bio.toLowerCase().includes(q));

    return matchesGender && matchesSearch;
  });

  const handleDeleteResearcher = async (resId: string) => {
    try {
      await fetch(`/api/researchers/${resId}`, { method: 'DELETE', headers: getAuthHeaders() });
    } catch {
      // offline fallback
    }

    const updatedResearchers = researchers.filter(r => r.id !== resId);
    const updatedPlatform: PlatformInfo = {
      ...platformInfo,
      researchers: updatedResearchers
    };

    if (onUpdatePlatformInfo) {
      await onUpdatePlatformInfo(updatedPlatform);
    }
    setConfirmDeleteId(null);
    showToast('تم مسح بطاقة الطالب الباحث بنجاح');
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormName('');
    setFormGender('ذكر');
    setFormRole('طالب باحث');
    setFormCohort('ماستر الشريعة والابتكار الرقمي');
    setFormTopic('');
    setFormBio('');
    setShowModal(true);
  };

  const handleOpenEditModal = (r: StudentResearcher) => {
    setEditingId(r.id);
    setFormName(r.name);
    setFormGender(r.gender);
    setFormRole(r.roleTitle);
    setFormCohort(r.cohort || 'ماستر الشريعة والابتكار الرقمي');
    setFormTopic(r.researchTopic || '');
    setFormBio(r.bio || '');
    setShowModal(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    let updatedList: StudentResearcher[];
    if (editingId) {
      updatedList = researchers.map(r => {
        if (r.id === editingId) {
          return {
            ...r,
            name: formName.trim(),
            gender: formGender,
            roleTitle: formRole.trim() || (formGender === 'أنثى' ? 'طالبة باحثة' : 'طالب باحث'),
            cohort: formCohort.trim() || 'ماستر الشريعة والابتكار الرقمي',
            researchTopic: formTopic.trim(),
            bio: formBio.trim()
          };
        }
        return r;
      });

      try {
        await fetch(`/api/researchers/${editingId}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            researcher: {
              name: formName.trim(),
              gender: formGender,
              roleTitle: formRole.trim(),
              cohort: formCohort.trim(),
              researchTopic: formTopic.trim(),
              bio: formBio.trim()
            }
          })
        });
      } catch {}
      showToast('تم تعديل بيانات الطالب الباحث بنجاح');
    } else {
      const newR: StudentResearcher = {
        id: `res-${Date.now()}`,
        name: formName.trim(),
        gender: formGender,
        roleTitle: formRole.trim() || (formGender === 'أنثى' ? 'طالبة باحثة' : 'طالب باحث'),
        cohort: formCohort.trim() || 'ماستر الشريعة والابتكار الرقمي',
        researchTopic: formTopic.trim(),
        bio: formBio.trim()
      };
      updatedList = [newR, ...researchers];

      try {
        await fetch('/api/researchers', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ researcher: newR })
        });
      } catch {}
      showToast('تمت إضافة الطالب الباحث بنجاح');
    }

    const updatedPlatform: PlatformInfo = {
      ...platformInfo,
      researchers: updatedList
    };

    if (onUpdatePlatformInfo) {
      await onUpdatePlatformInfo(updatedPlatform);
    }
    setShowModal(false);
  };

  const handleResetResearchers = async () => {
    if (!onUpdatePlatformInfo) return;
    const updatedPlatform: PlatformInfo = {
      ...platformInfo,
      researchers: initialResearchers
    };
    await onUpdatePlatformInfo(updatedPlatform);
  };

  return (
    <div className="relative py-10 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors overflow-hidden">
      <PageBackgroundLayer background={platformInfo.pageBackgrounds?.about} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Academic Master Header */}
        <div className="relative p-8 sm:p-12 rounded-3xl bg-slate-900 text-white border border-amber-900/40 shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl" />

          <div className="relative space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>{platformInfo.facultyName} | {platformInfo.universityName}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
              {platformInfo.aboutTitle}
            </h1>

            <p className="text-sm sm:text-base text-amber-300 font-serif-islamic text-lg font-medium">
              {platformInfo.aboutSubtitle}
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {platformInfo.aboutDescription}
            </p>

            {/* Quick Action Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs text-white font-medium">
                إعداد: طلبة ماستر الشريعة والابتكار الرقمي
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-xs text-amber-300 font-bold">
                تحت إشراف: {platformInfo.supervisor.name}
              </span>

              {isProjectEnvironment && (
                <button
                  type="button"
                  onClick={handleDownloadWordGuide}
                  disabled={downloadingGuide}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingGuide ? 'جاري تجهيز الملف...' : 'تحميل الدليل الشامل للمنصة (Word)'}</span>
                </button>
              )}

              {canManagePlatformSettings && onNavigateToAdmin && (
                <button
                  onClick={onNavigateToAdmin}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all mr-auto cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل بيانات المنصة والمشرف</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Vision & Mission Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3 card-hover-3d">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              رؤية الماستر
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {platformInfo.vision}
            </p>
          </div>

          <div className="p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3 card-hover-3d">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              رسالة التكوين
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {platformInfo.mission}
            </p>
          </div>
        </div>

        {/* Goals Checklist */}
        <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-amber-500" />
            <span>الأهداف الأكاديمية والبيداغوجية للماستر</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {platformInfo.goals.map((goal, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{goal}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SUPERVISOR SPOTLIGHT SECTION */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0c1a30] via-slate-900 to-[#0e1d35] text-white border border-amber-500/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Supervisor Avatar / Silhouette */}
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-b from-amber-500 to-amber-700 p-1 shadow-2xl shrink-0">
              <div className="w-full h-full rounded-[22px] bg-slate-950 flex flex-col items-center justify-center text-center overflow-hidden relative">
                {platformInfo.supervisor.avatar && !supervisorAvatarError ? (
                  <img
                    src={resolveImageUrl(platformInfo.supervisor.avatar)}
                    alt={platformInfo.supervisor.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      const driveFallback = getGoogleDriveImageFallbackUrl(platformInfo.supervisor.avatar);
                      if (driveFallback && !img.dataset.driveTried) {
                        img.dataset.driveTried = '1';
                        img.src = driveFallback;
                        return;
                      }
                      setSupervisorAvatarError(true);
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-3 flex flex-col items-center justify-center">
                    <GraduationCap className="w-14 h-14 text-amber-400 mb-1" />
                    <span className="text-[10px] font-bold text-amber-300 font-mono tracking-wider">الإشراف الأكاديمي</span>
                  </div>
                )}
              </div>
            </div>

            {/* Supervisor Bio */}
            <div className="space-y-3 text-center md:text-start flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                <Award className="w-3.5 h-3.5" />
                <span>الإشراف والتأطير الأكاديمي</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {platformInfo.supervisor.name}
              </h2>

              <p className="text-xs sm:text-sm text-amber-400 font-medium">
                {platformInfo.supervisor.title}
              </p>

              <p className="text-xs text-slate-400">
                {platformInfo.supervisor.affiliation}
              </p>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
                {platformInfo.supervisor.bio}
              </p>
            </div>
          </div>
        </div>

        {/* STUDENT RESEARCHERS SECTION */}
        <div className="space-y-8">
          
          {/* Section Header & Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Users className="w-4 h-4" />
                <span>إعداد طلبة ماستر الشريعة والابتكار الرقمي</span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                الطلبة الباحثون ({researchers.length} باحثاً وباحثة)
              </h2>
              <p className="text-xs text-slate-500">
                بطاقات الطلبة الباحثين المساهمين في إعداد وتطوير محتوى المنصة والأبحاث التخصصية
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الطالب(ة) أو الموضوع..."
                  className="pr-9 pl-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 w-full sm:w-60"
                />
              </div>

              {/* Gender Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl">
                <button
                  onClick={() => setFilterGender('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${filterGender === 'all' ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setFilterGender('ذكر')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${filterGender === 'ذكر' ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  الطلاب
                </button>
                <button
                  onClick={() => setFilterGender('أنثى')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${filterGender === 'أنثى' ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  الطالبات
                </button>
              </div>

              {/* Authorized Researcher Management Action */}
              {canManageResearchers && (
                <button
                  onClick={handleOpenAddModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-sm cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة طالب باحث جديد</span>
                </button>
              )}
            </div>
          </div>

          {/* Student Researchers Grid with Silhouette Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredResearchers.map(researcher => (
              <div
                key={researcher.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-amber-400/70 hover:shadow-xl transition-all duration-300 card-hover-3d flex flex-col justify-between space-y-4 group relative"
              >
                <div className="space-y-3">
                  {/* Silhouette Thumbnail Avatar */}
                  <div className="flex items-center gap-3">
                    <SilhouetteAvatar 
                      gender={researcher.gender} 
                      size="md"
                      className="group-hover:border-amber-400 transition-colors"
                    />
                    <div className="space-y-0.5 overflow-hidden flex-1">
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 font-mono block">
                        {researcher.cohort || 'ماستر الشريعة والابتكار الرقمي'}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                        {researcher.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {researcher.roleTitle || 'باحث في العلوم الشرعية'}
                      </p>
                    </div>
                  </div>

                  {/* Research Topic */}
                  {researcher.researchTopic && (
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">
                        المجال البحثي:
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug font-medium line-clamp-2">
                        {researcher.researchTopic}
                      </p>
                    </div>
                  )}

                  {/* Bio */}
                  {researcher.bio && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {researcher.bio}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>كلية الشريعة والقانون</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">أيت ملول</span>
                  </div>

                  {/* Authorized Edit & Delete Controls */}
                  {canManageResearchers && (
                    <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                      {confirmDeleteId === researcher.id ? (
                        <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-900 space-y-1.5 animate-in fade-in">
                          <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300 text-center">
                            هل تريد مسح بطاقة هذا الطالب نهائياً؟
                          </p>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteResearcher(researcher.id)}
                              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                            >
                              نعم، امسح
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-300 transition-colors cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(researcher)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                            title="تعديل بيانات الطالب"
                          >
                            <Edit3 className="w-3 h-3 text-amber-500" />
                            <span>تعديل</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(researcher.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors cursor-pointer border border-rose-200/50 dark:border-rose-900/50"
                            title="مسح بطاقة الطالب الباحث"
                          >
                            <Trash2 className="w-3 h-3 text-rose-500" />
                            <span>مسح الطالب</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredResearchers.length === 0 && (
            <div className="text-center py-16 text-slate-400 text-xs">
              لم يتم العثور على باحثين يطابقون كلمة البحث الحالية.
            </div>
          )}

        </div>

      </div>

      {/* Add / Edit Researcher Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingId ? 'تعديل بيانات الطالب(ة) الباحث(ة)' : 'إضافة طالب(ة) باحث(ة) جديد(ة)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الاسم الكامل للطالب(ة) *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">الجنس *</label>
                  <select
                    value={formGender}
                    onChange={e => setFormGender(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="ذكر">ذكر (طالب باحث)</option>
                    <option value="أنثى">أنثى (طالبة باحثة)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">الصفة العلمية</label>
                  <input
                    type="text"
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">الفوج / التكوين</label>
                <input
                  type="text"
                  value={formCohort}
                  onChange={e => setFormCohort(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">المجال / الموضوع البحثي</label>
                <input
                  type="text"
                  value={formTopic}
                  onChange={e => setFormTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">نبذة تعريفية</label>
                <textarea
                  rows={3}
                  value={formBio}
                  onChange={e => setFormBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition-colors"
                >
                  حفظ البيانات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
