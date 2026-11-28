import React, { useState } from 'react';
import { Semester, Subject } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { IslamicTechThumbnail } from './IslamicTechThumbnail';
import { resolveImageUrl, getGoogleDriveImageFallbackUrl } from '../utils/mediaUrl';
import { getCleanSemesterPath, copyShareLinkToClipboard } from '../utils/shareLink';
import { 
  BookOpen, 
  FileText, 
  Video, 
  Headphones,
  UserCheck, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight,
  Sparkles,
  Layers,
  Share2,
  Check,
  Link2
} from 'lucide-react';

interface SemesterSectionProps {
  semesters: Semester[];
  onSelectSubject: (subject: Subject) => void;
  activeSemesterId?: string;
  onSelectSemesterTab?: (id: string) => void;
  onNotify?: (msg: string) => void;
}

export const SemesterSection: React.FC<SemesterSectionProps> = ({
  semesters,
  onSelectSubject,
  activeSemesterId: controlledActiveId,
  onSelectSemesterTab,
  onNotify
}) => {
  const [internalActiveId, setInternalActiveId] = useState<string>(semesters[0]?.id || 'sem-1');
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const { progress } = useAuth();
  const { t, isRtl } = useLanguage();

  const activeSemesterId = controlledActiveId || internalActiveId;
  const currentSemester = semesters.find(s => s.id === activeSemesterId) || semesters[0];

  const handleTabChange = (id: string) => {
    setInternalActiveId(id);
    if (onSelectSemesterTab) {
      onSelectSemesterTab(id);
    }
  };

  const handleCopySemesterShare = async (sem: Semester) => {
    const path = getCleanSemesterPath(sem.code);
    const ok = await copyShareLinkToClipboard(path);
    if (ok) {
      setCopiedShareId(sem.id);
      if (onNotify) onNotify(`تم نسخ رابط ${sem.title.split(':')[0]} بنجاح (${path})`);
      setTimeout(() => setCopiedShareId(null), 2500);
    }
  };

  const handleCopySubjectShare = async (e: React.MouseEvent, subject: Subject) => {
    e.stopPropagation();
    const path = `/subject/${subject.id}`;
    const ok = await copyShareLinkToClipboard(path);
    if (ok) {
      setCopiedShareId(subject.id);
      if (onNotify) onNotify(`تم نسخ رابط مادة "${subject.title}" بنجاح (${path})`);
      setTimeout(() => setCopiedShareId(null), 2500);
    }
  };

  return (
    <section id="semesters-section" className="py-16 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/20">
            <Layers className="w-3.5 h-3.5" />
            <span>الهيكلة البيداغوجية الشاملة</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            الفصول والمقررات الدراسية
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            برنامج أكاديمي متميز يمتد على أربعة فصول دراسية تعنى بالتأصيل الشرعي، الفقه المقارن، وعلوم الحديث، وربطها بأنظمة الذكاء الاصطناعي والحوسبة اللغوية والبيانية.
          </p>
        </div>

        {/* Semester Interactive Selector Tabs */}
        <div className="flex items-center justify-center gap-2 p-1.5 bg-slate-200/70 dark:bg-slate-900/90 rounded-2xl max-w-2xl mx-auto overflow-x-auto border border-slate-300/60 dark:border-slate-800 shadow-inner">
          {semesters.map(sem => {
            const isActive = sem.id === activeSemesterId;
            return (
              <button
                key={sem.id}
                onClick={() => handleTabChange(sem.id)}
                className={`flex-1 min-w-[120px] py-2.5 px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap text-center cursor-pointer select-none ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>{sem.title.split(':')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Stable Container for Semester Details & Subjects Grid without jumping slide effects */}
        {currentSemester && (
          <div className="space-y-8">
            {/* Current Semester Description Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-[#0e1d35] text-white border border-amber-900/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <span className="text-xs text-amber-400 font-bold uppercase tracking-wider font-mono">
                  {currentSemester.code}
                </span>
                <h3 className="text-lg font-bold text-white">
                  {currentSemester.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentSemester.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopySemesterShare(currentSemester)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 font-bold text-xs border border-amber-500/40 shadow-sm transition-all cursor-pointer"
                  title="نسخ رابط هذا الفصل للمشاركة السريعة"
                >
                  {copiedShareId === currentSemester.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>تم نسخ الرابط!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>مشاركة رابط الفصل ({getCleanSemesterPath(currentSemester.code)})</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 px-3.5 py-2 rounded-xl border border-amber-500/20 shrink-0">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>{currentSemester.subjects.length} مواد مقررة</span>
                </div>
              </div>
            </div>

            {/* Subject Cards Grid with Islamic & Digital Geometric Thumbnails */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentSemester.subjects.map((subject, idx) => {
              // Calculate statistics
              const totalLessons = subject.lessons.length;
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
                <div
                  key={subject.id}
                  onClick={() => onSelectSubject(subject)}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-amber-400/60 hover:shadow-xl cursor-pointer transition-all duration-200 card-hover-3d flex flex-col justify-between overflow-hidden group"
                >
                  {/* Card Cover with Thumbnail Image or Geometric Pattern */}
                  <div className="relative h-44 overflow-hidden bg-slate-900">
                    {subject.image ? (
                      <img 
                        src={resolveImageUrl(subject.image)} 
                        alt={subject.title} 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          const driveFallback = getGoogleDriveImageFallbackUrl(subject.image);
                          if (driveFallback && !img.dataset.driveTried) {
                            img.dataset.driveTried = '1';
                            img.src = driveFallback;
                            return;
                          }
                          img.src = 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    ) : (
                      <IslamicTechThumbnail 
                        code={subject.code}
                        title={subject.title}
                        index={idx}
                      />
                    )}

                    {/* Share Subject Link Button */}
                    <button
                      type="button"
                      onClick={(e) => handleCopySubjectShare(e, subject)}
                      className="absolute top-3 right-3 z-20 p-2 rounded-xl bg-slate-950/70 hover:bg-amber-500 text-white hover:text-slate-950 backdrop-blur-md border border-white/20 hover:border-amber-400 transition-all shadow-md cursor-pointer"
                      title="نسخ رابط هذه المادة للمشاركة"
                    >
                      {copiedShareId === subject.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Progress Badge */}
                    {progressPercent > 0 && (
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-emerald-600/90 text-white text-[10px] font-bold shadow-sm z-20">
                        {progressPercent}% مكتمل
                      </div>
                    )}

                    {/* Professor Overlay Bar at Bottom */}
                    <div className="absolute bottom-2 inset-x-3 text-white z-20">
                      <div className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-between">
                        <p className="text-[11px] text-amber-300 flex items-center gap-1.5 font-semibold truncate">
                          <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{subject.professor}</span>
                        </p>
                        <span className="text-[10px] text-slate-300 font-mono font-bold">{subject.code}</span>
                      </div>
                    </div>
                  </div>

                  {/* Subject Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug">
                        {subject.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {subject.description}
                      </p>
                    </div>

                    {/* Quantitative Metrics & Progress Bar */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
                          <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                            <span>{totalLessons} دروس</span>
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{totalPdfs} PDF</span>
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Video className="w-3.5 h-3.5 text-rose-500" />
                            <span>{totalVideos} مرئي</span>
                          </span>
                          {totalAudios > 0 && (
                            <>
                              <span>·</span>
                              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                                <Headphones className="w-3.5 h-3.5" />
                                <span>{totalAudios} صوتي</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Small visual bar */}
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-amber-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 font-bold group-hover:text-amber-600">
                    <span>عرض الدروس والمحتوى</span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
