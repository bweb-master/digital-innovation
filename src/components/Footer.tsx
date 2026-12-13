import React from 'react';
import { PlatformInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Mail, 
  MapPin, 
  Award, 
  Users, 
  GraduationCap,
  Globe,
  Youtube,
  ShieldCheck
} from 'lucide-react';

interface FooterProps {
  onNavigate?: (view: string) => void;
  onOpenAuth?: () => void;
  platformInfo?: PlatformInfo;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAuth, platformInfo }) => {
  const { user } = useAuth();
  const brandName = platformInfo?.platformName || 'منصة الشريعة والابتكار الرقمي';
  const facultyName = platformInfo?.facultyName || 'كلية الشريعة والقانون - أيت ملول';
  const universityName = platformInfo?.universityName || 'جامعة ابن زهر - أكادير';
  const cityName = platformInfo?.city || 'أيت ملول، أكادير - المملكة المغربية';
  const supervisorName = platformInfo?.supervisor?.name || 'الدكتور عبد الكريم خلفي';
  const contactEmail = platformInfo?.contactEmail || 'apptice.educ@gmail.com';
  const youtubeUrl = platformInfo?.youtubeChannelUrl || 'https://www.youtube.com/@allmarifa';
  const websiteUrl = platformInfo?.officialWebsiteUrl || 'https://www.allmarifa.com/';
  const showSocials = platformInfo?.componentsVisibility?.showFooterSocials !== false;

  return (
    <footer className="relative bg-[#f8f6f0] text-slate-700 border-t border-amber-900/15 transition-colors overflow-hidden">
      {/* Subtle Islamic Geometric Pattern Background */}
      <div className="absolute inset-0 bg-islamic-pattern opacity-[0.05] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand & Overview */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/icon-3d.png"
                alt="شعار ماستر الشريعة والابتكار الرقمي"
                className="w-11 h-11 object-contain drop-shadow-sm shrink-0"
              />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {brandName}
                </h3>
                <p className="text-xs text-amber-800 font-semibold">
                  {platformInfo?.aboutTitle || 'ماستر الشريعة والابتكار الرقمي'}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed max-w-md">
              {platformInfo?.aboutDescription ||
                `منصة الدروس الرسمية الخاصة بماستر الشريعة والابتكار الرقمي ب${facultyName}، ${universityName}. تجسد المنصة التلاقي العلمي بين فقه الشريعة ومقاصدها وأنظمة الذكاء الاصطناعي والحوسبة المعاصرة.`}
            </p>

            <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 max-w-md space-y-1 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-amber-800 font-bold">
                <GraduationCap className="w-4 h-4 text-amber-600" />
                <span>إعداد طلبة ماستر الشريعة والابتكار الرقمي</span>
              </div>
              <p className="text-[11px] text-slate-600">
                تحت إشراف الأستاذ المشرف: <strong className="text-slate-900">{supervisorName}</strong>
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-600" />
                <span>{cityName}</span>
              </div>
            </div>
          </div>

          {/* Quick Academic Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              روابط المنصة
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate && onNavigate('home')}
                  className="hover:text-amber-700 transition-colors text-start cursor-pointer font-medium"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate && onNavigate('semesters')}
                  className="hover:text-amber-700 transition-colors text-start cursor-pointer font-medium"
                >
                  الفصول والمقررات الدراسية
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate && onNavigate('library')}
                  className="hover:text-amber-700 transition-colors text-start cursor-pointer font-medium"
                >
                  المكتبة الرقمية والوثائق
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate && onNavigate('about')}
                  className="hover:text-amber-700 transition-colors text-start flex items-center gap-1.5 text-amber-800 font-bold cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>حول المنصة والطلبة الباحثين</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Faculty Credentials & Administration & Contact Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              الإشراف والتواصل الأكاديمي
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2 font-bold text-slate-900">
                <GraduationCap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{brandName}</span>
              </li>
              <li className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{facultyName}</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{universityName}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <a 
                  href={`mailto:${contactEmail}`}
                  className="font-mono text-amber-800 hover:text-amber-600 font-bold transition-colors"
                >
                  {contactEmail}
                </a>
              </li>
            </ul>

            {/* Social & Official Channels - Icons only with 3D tactile hover effects */}
            {showSocials && (
              <div className="pt-2 border-t border-stone-200/80 space-y-2.5">
                <p className="text-[11px] font-bold text-slate-700">روابط التواصل والمحتوى:</p>
                <div className="flex items-center gap-3 pt-1">
                  {/* YouTube 3D Icon */}
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="قناة المعرفة على يوتيوب"
                    aria-label="قناة المعرفة على يوتيوب"
                    className="group relative inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-600 to-red-600 text-white shadow-[0_5px_0_0_#9f1239,0_8px_15px_rgba(225,29,72,0.35)] transition-all duration-200 transform hover:-translate-y-1.5 hover:shadow-[0_9px_0_0_#9f1239,0_16px_24px_rgba(225,29,72,0.45)] active:translate-y-0.5 active:shadow-[0_2px_0_0_#9f1239] cursor-pointer"
                  >
                    <Youtube className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>

                  {/* Website 3D Icon */}
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="الموقع الرسمي"
                    aria-label="الموقع الرسمي"
                    className="group relative inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-white shadow-[0_5px_0_0_#92400e,0_8px_15px_rgba(217,119,6,0.35)] transition-all duration-200 transform hover:-translate-y-1.5 hover:shadow-[0_9px_0_0_#92400e,0_16px_24px_rgba(217,119,6,0.45)] active:translate-y-0.5 active:shadow-[0_2px_0_0_#92400e] cursor-pointer"
                  >
                    <Globe className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>

                  {/* Email 3D Icon */}
                  <a
                    href={`mailto:${contactEmail}`}
                    title={`البريد الإلكتروني الرسمي (${contactEmail})`}
                    aria-label="البريد الإلكتروني الرسمي"
                    className="group relative inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 text-white shadow-[0_5px_0_0_#1e3a8a,0_8px_15px_rgba(37,99,235,0.35)] transition-all duration-200 transform hover:-translate-y-1.5 hover:shadow-[0_9px_0_0_#1e3a8a,0_16px_24px_rgba(37,99,235,0.45)] active:translate-y-0.5 active:shadow-[0_2px_0_0_#1e3a8a] cursor-pointer"
                  >
                    <Mail className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Quiet Bottom Bar */}
        <div className="pt-8 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="text-center sm:text-start">
            <p>
              {platformInfo?.footerCopyrightText ||
                `جميع الحقوق محفوظة © ${new Date().getFullYear()} ${brandName} · ${facultyName}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px]">
            <span>إعداد الطلبة الباحثين</span>
            <span>·</span>
            <span>إشراف {supervisorName}</span>
            {!user && onOpenAuth && (
              <>
                <span>·</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200/70 hover:bg-amber-100 text-slate-600 hover:text-amber-900 border border-stone-300/70 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3 text-amber-700" />
                  <span>دخول</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
