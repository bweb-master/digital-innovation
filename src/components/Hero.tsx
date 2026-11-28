import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  FileText, 
  Video, 
  GraduationCap, 
  Search, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight,
  PlayCircle,
  Building2,
  Award,
  Edit3,
  Download,
  Image as ImageIcon
} from 'lucide-react';
import { resolveImageUrl, getGoogleDriveImageFallbackUrl } from '../utils/mediaUrl';
import { PlatformInfo } from '../types';

interface HeroProps {
  onSearchClick: () => void;
  onExploreSemesters: () => void;
  onOpenVideoIntro: () => void;
  onEditIntroVideo?: () => void;
  onOpenTutor: () => void;
  onOpenDeployment?: () => void;
  heroImage?: string;
  onEditHeroImage?: () => void;
  platformInfo?: PlatformInfo;
  stats: {
    totalSubjects: number;
    totalLessons: number;
    totalVideos: number;
    totalPdfs: number;
  };
}

export const Hero: React.FC<HeroProps> = ({
  onSearchClick,
  onExploreSemesters,
  onOpenVideoIntro,
  onEditIntroVideo,
  onOpenTutor,
  onOpenDeployment,
  heroImage,
  onEditHeroImage,
  platformInfo,
  stats
}) => {
  const { canEditCurriculum, isProjectEnvironment } = useAuth();
  const { isRtl } = useLanguage();
  const rawHero = platformInfo?.heroImage || heroImage;
  const displayHeroImage = resolveImageUrl(rawHero) || '/src/assets/images/hero_chariaa_digital_1791918826933.jpg';
  const vis = platformInfo?.componentsVisibility;
  const showSearch = vis?.showSearchBar !== false;
  const showAiTutor = vis?.showAiTutor !== false;
  const showHeroStats = vis?.showHeroStats !== false;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#fbf9f4] via-[#f7f4ec] to-[#f5f1e8] text-slate-900 pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-amber-600/20">
      {/* Decorative Islamic Geometric Ambient Lighting */}
      <div className="absolute inset-0 bg-islamic-pattern opacity-[0.035] pointer-events-none" />
      <div className="absolute -top-40 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Academic Trust Bar */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-900 text-xs font-bold mb-6 shadow-xs">
          <Building2 className="w-3.5 h-3.5 text-amber-700" />
          <span>
            {platformInfo?.facultyName || 'كلية الشريعة والقانون - أيت ملول'} | {platformInfo?.universityName || 'جامعة ابن زهر'}
          </span>
        </div>

        {/* 2-Column Balanced Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Heading, Vision, and Actions */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              <span className="text-amber-800 font-serif-islamic">
                {platformInfo?.platformName || 'منصة الشريعة والابتكار الرقمي'}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed max-w-2xl text-balance">
              {platformInfo?.heroDescription ||
                'الفضاء الرقمي الجامعي المتكامل لطلبة وباحثي الماستر؛ يجمع بين الأصالة الفقهية، والعمق الأصولي، وتطبيقات الذكاء الاصطناعي والحوسبة اللغوية والبيانية، وفق أرقى المعايير الأكاديمية العالمية.'}
            </p>

            {/* Smart Search Trigger Bar */}
            {showSearch && (
              <div 
                onClick={onSearchClick}
                className="max-w-xl flex items-center justify-between p-2 pl-3 bg-white hover:bg-stone-50 border border-stone-200/90 hover:border-amber-500/60 rounded-xl cursor-pointer transition-all duration-200 group shadow-xs"
              >
                <div className="flex items-center gap-3 text-slate-500 group-hover:text-slate-800">
                  <Search className="w-5 h-5 text-amber-600 shrink-0" />
                  <span className="text-xs sm:text-sm font-normal truncate">
                    ابحث في مقررات الفصول، المحاضرات، وثائق PDF، أو نصوص الأحاديث...
                  </span>
                </div>
                <span className="hidden sm:inline-block px-3 py-1.5 text-xs font-bold bg-amber-500 text-slate-950 rounded-lg group-hover:bg-amber-400 transition-colors shrink-0">
                  بحث
                </span>
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExploreSemesters}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-md shadow-amber-500/15 active:scale-95 transition-all cursor-pointer"
              >
                <span>تصفح الفصول والمقررات</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="inline-flex items-center gap-1.5">
                <button
                  onClick={onOpenVideoIntro}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-slate-800 font-semibold text-sm transition-all hover:border-amber-500/40 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4 text-amber-600" />
                  <span>الفيديو التعريفي بالماستر</span>
                </button>
                {canEditCurriculum && onEditIntroVideo && (
                  <button
                    onClick={onEditIntroVideo}
                    className="p-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 transition-all cursor-pointer"
                    title="تغيير رابط الفيديو التعريفي (المشرف)"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {showAiTutor && (
                <button
                  onClick={onOpenTutor}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-500/30 text-amber-900 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>المساعد الذكي للماستر</span>
                </button>
              )}

              {/* Single dedicated download button on Home Page - Preview Environment only */}
              {isProjectEnvironment && onOpenDeployment && (
                <button
                  onClick={onOpenDeployment}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  title="تحميل حزمة النشر الجاهزة وحزمة كود المصدر الكاملة"
                >
                  <Download className="w-4 h-4 text-white" />
                  <span>تحميل نسختي المنصة</span>
                </button>
              )}
            </div>

          </div>

          {/* Right Column: Hero Visual Showcase (3D Perspective Card) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-amber-600/30 shadow-md bg-stone-100 group card-hover-3d">
              <img 
                src={displayHeroImage}
                alt={platformInfo?.platformName || 'ماستر الشريعة والابتكار الرقمي'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  const driveFallback = getGoogleDriveImageFallbackUrl(rawHero);
                  if (driveFallback && !img.dataset.driveTried) {
                    img.dataset.driveTried = '1';
                    img.src = driveFallback;
                    return;
                  }
                  img.src = '/src/assets/images/hero_chariaa_digital_1791918826933.jpg';
                }}
                className="w-full h-80 object-cover object-center animate-hero-kenburns transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />

              {/* Edit Hero Image Button (Supervisor / Assistant) */}
              {canEditCurriculum && onEditHeroImage && (
                <button
                  type="button"
                  onClick={onEditHeroImage}
                  className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-amber-500 text-amber-300 hover:text-slate-950 font-bold text-xs backdrop-blur-md border border-amber-500/40 shadow-xl transition-all cursor-pointer"
                  title="تعديل صورة الواجهة (خاص بالمشرف)"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل صورة الواجهة</span>
                </button>
              )}
              
              <div className="absolute bottom-0 inset-x-0 p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/90 text-slate-950 font-bold text-xs">
                  <Award className="w-3.5 h-3.5" />
                  <span>{platformInfo?.heroBadgeText || 'تكوين رائد يربط الفقه بالحوسبة'}</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  {platformInfo?.facultyName || 'كلية الشريعة والقانون - أيت ملول'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {platformInfo?.aboutSubtitle || 'تخريج أطر متخصصة قادرة على توظيف خوارزميات الذكاء الاصطناعي في الفتوى، واستنباط الأحكام، والتدقيق اللغوي والحديثي.'}
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* 4-Column Live Academic Stats Strip (Full-width row below hero) */}
        {showHeroStats && (
          <div className="mt-12 pt-8 border-t border-stone-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.totalSubjects}</p>
                <p className="text-xs text-slate-600 font-medium">مادة دراسية معتمدة</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-800">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.totalLessons}</p>
                <p className="text-xs text-slate-600 font-medium">درساً ومحوراً تفصيلياً</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-700">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.totalVideos}</p>
                <p className="text-xs text-slate-600 font-medium">محاضرة مرئية مدمجة</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-700">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.totalPdfs}</p>
                <p className="text-xs text-slate-600 font-medium">وثيقة ومخطوطاً رقمياً</p>
              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
