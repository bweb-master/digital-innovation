import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { UserProfileModal } from './UserProfileModal';
import { PlatformInfo } from '../types';
import { 
  Search, 
  Sparkles,
  ShieldCheck,
  GraduationCap,
  ChevronDown,
  LogOut,
  UserCheck,
  SlidersHorizontal,
  LayoutTemplate
} from 'lucide-react';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onOpenTutor: () => void;
  onOpenSettings?: () => void;
  onOpenPlatformControl?: () => void;
  platformInfo?: PlatformInfo;
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onOpenAuth,
  onOpenTutor,
  onOpenSettings,
  onOpenPlatformControl,
  platformInfo,
  currentView,
  setCurrentView
}) => {
  const { t, isRtl } = useLanguage();
  const { user, isAdmin, isAssistant, canEditCurriculum, logout } = useAuth();
  const vis = platformInfo?.componentsVisibility;
  const showSearch = vis?.showSearchBar !== false;
  const showAiTutor = vis?.showAiTutor !== false;

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 border-b border-stone-200/90 transition-colors">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-4 md:gap-8 h-13 sm:h-18 min-w-0">
          
          {/* Zone 1: Brand Wordmark (Compact on mobile) */}
          <button 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2 sm:gap-3 text-start min-w-0 shrink group focus:outline-none cursor-pointer"
          >
            <img
              src="/icon-3d.png"
              alt="شعار ماستر الشريعة والابتكار الرقمي"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-base md:text-lg font-bold tracking-tight text-slate-900 group-hover:text-amber-700 transition-colors truncate max-w-[140px] sm:max-w-none">
                {platformInfo?.platformName || t('platformName')}
              </span>
              <span className="hidden sm:inline text-xs text-amber-800 font-medium truncate">
                {platformInfo?.facultyName || t('faculty')}
              </span>
            </div>
          </button>

          {/* Zone 2: 4-5 Concise Single-line Nav Links (whitespace-nowrap shrink-0) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setCurrentView('home')}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                currentView === 'home'
                  ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent'
              }`}
            >
              {t('home')}
            </button>

            <button
              onClick={() => setCurrentView('semesters')}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                currentView === 'semesters'
                  ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent'
              }`}
            >
              {t('semesters')}
            </button>

            <button
              onClick={() => setCurrentView('library')}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                currentView === 'library'
                  ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent'
              }`}
            >
              {t('library')}
            </button>

            <button
              onClick={() => setCurrentView('about')}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                currentView === 'about'
                  ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent'
              }`}
            >
              حول المنصة
            </button>

            {user && (
              <button
                onClick={() => setCurrentView('student-dashboard')}
                className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                  currentView === 'student-dashboard'
                    ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent'
                }`}
              >
                {t('studentDashboard')}
              </button>
            )}

            {canEditCurriculum && (
              <button
                onClick={() => setCurrentView('admin-dashboard')}
                className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                  currentView === 'admin-dashboard'
                    ? 'border-amber-600 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent'
                }`}
              >
                {isAdmin ? 'لوحة المشرف العام' : 'لوحة المساعد'}
              </button>
            )}
          </nav>

          {/* Zone 3: Actions & Utilities (shrink-0, compact on mobile to never push buttons off-screen) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick search button */}
            {showSearch && (
              <button
                onClick={onOpenSearch}
                title={t('searchPlaceholder')}
                className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* Platform Settings & Control Cards Button (Logged-in Users) */}
            {user && onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                title="بطاقات التحكم وإعدادات المنصة (الخط، الصوت، القراءة)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-amber-100/80 text-slate-800 border border-stone-200 hover:border-amber-400 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="hidden sm:inline">إعدادات وبطاقات</span>
              </button>
            )}

            {/* AI Tutor Quick Access Button */}
            {showAiTutor && (
              <button
                onClick={onOpenTutor}
                title={t('academicTutor')}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{t('academicTutor')}</span>
              </button>
            )}

            {/* User Session Action */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(prev => !prev)}
                  aria-expanded={isUserMenuOpen}
                  className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer shadow-xs active:scale-95"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    {user.firstName ? user.firstName.charAt(0) : 'ط'}
                  </div>
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[90px] sm:max-w-[120px]">{user.firstName}</span>
                  {(isAdmin || isAssistant) && (
                    <span className="text-[10px] text-amber-800 font-bold bg-amber-100 px-1.5 py-0.5 rounded">
                      {user.role}
                    </span>
                  )}
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} mt-1.5 w-60 max-w-[calc(100vw-24px)] p-2 rounded-2xl bg-white border border-stone-200 shadow-2xl transition-all duration-150 z-50 animate-in fade-in zoom-in-95`}>
                    <div className="px-3 py-2 border-b border-stone-100 bg-amber-50/50 rounded-xl mb-1.5">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] text-amber-800 font-semibold bg-amber-100 px-2 py-0.5 rounded-full">
                        الصفة: {user.role}
                      </span>
                    </div>

                    {/* معلوماتي Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="w-full text-start flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-amber-50 hover:text-amber-900 rounded-xl transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4 text-amber-600" />
                      <span>معلوماتي (تعديل الملف الشخصي)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        setCurrentView('student-dashboard');
                      }}
                      className="w-full text-start flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-amber-600" />
                      <span>{t('studentDashboard')}</span>
                    </button>

                    {onOpenSettings && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenSettings();
                        }}
                        className="w-full text-start flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                        <span>بطاقات التحكم (الخط والصوت)</span>
                      </button>
                    )}

                    {/* Admin or Assistant Dashboard link (Only for promoted accounts) */}
                    {canEditCurriculum && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setCurrentView('admin-dashboard');
                          }}
                          className="w-full text-start flex items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50/60 hover:bg-amber-100/80 rounded-xl transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                          <span>{isAdmin ? 'لوحة تحكم المشرف العام' : 'لوحة تحكم المساعد'}</span>
                        </button>
                        {onOpenPlatformControl && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              onOpenPlatformControl();
                            }}
                            className="w-full text-start flex items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer"
                          >
                            <LayoutTemplate className="w-4 h-4 text-amber-600" />
                            <span>إعدادات ومكونات المنصة</span>
                          </button>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-start flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 border border-amber-600/30 shadow-xs transition-all duration-200 cursor-pointer whitespace-nowrap active:scale-95"
              >
                <ShieldCheck className="w-4 h-4 text-slate-950 shrink-0" />
                <span>دخول</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Profile Editor Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Mobile Dropdown Navigation Bar (Only on standalone pages like student-dashboard/about; hidden on home to avoid duplicate bars) */}
      {currentView !== 'home' && currentView !== 'semesters' && (
        <div className="flex md:hidden items-center justify-between gap-2 py-2 px-3 border-t border-stone-100 bg-stone-50 text-xs">
          <div className="relative flex-1">
            <select
              value={currentView}
              onChange={(e) => setCurrentView(e.target.value)}
              className="w-full appearance-none bg-white border border-stone-200 text-slate-800 font-bold text-xs rounded-xl py-2 px-3 pr-8 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-xs"
            >
              <option value="home">🧭 الصفحة الرئيسية</option>
              <option value="semesters">📚 الفصول والمقررات الدراسية</option>
              <option value="library">📖 المكتبة الرقمية التخصصية</option>
              <option value="about">🏛️ حول المنصة والطلبة الباحثين</option>
              {user && <option value="student-dashboard">🎓 لوحة متابعة الطالب</option>}
              {canEditCurriculum && <option value="admin-dashboard">{isAdmin ? '🛡️ لوحة تحكم المشرف العام' : '🛡️ لوحة المساعد'}</option>}
            </select>
            <ChevronDown className="w-4 h-4 text-amber-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {showAiTutor && (
            <button
              onClick={onOpenTutor}
              className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              title="المساعد الذكي"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[11px]">المساعد</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
