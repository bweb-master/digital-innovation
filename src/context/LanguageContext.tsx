import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    platformName: 'منصة الشريعة والابتكار الرقمي',
    platformSubtitle: 'دروس ومحتوى تعليمي أكاديمي لماستر الشريعة والابتكار الرقمي',
    faculty: 'كلية الشريعة والقانون - أيت ملول (جامعة ابن زهر)',
    home: 'الرئيسية',
    semesters: 'الفصول الدراسية',
    subjects: 'المقررات',
    library: 'المكتبة الرقمية',
    studentDashboard: 'لوحة تحكم الطالب',
    adminDashboard: 'لوحة الإشراف والتسيير',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    searchPlaceholder: 'ابحث في الدروس، المصطلحات، ملفات PDF، والفيديوهات...',
    exploreCourses: 'تصفح المقررات',
    academicTutor: 'المساعد الأكاديمي الذكي',
    statsSubjects: 'مادة دراسية',
    statsLessons: 'درساً تعليمياً',
    statsVideos: 'فيديو أكاديمي',
    statsDocs: 'وثيقة ومخطوطاً',
    latestLessons: 'آخر الدروس المضافة',
    supervisorProfessor: 'الأستاذ المشرف',
    researcherStudent: 'الباحث(ة)',
    duration: 'المدة',
    viewLesson: 'عرض الدرس والتفاصيل',
    downloadPdf: 'تحميل الوثيقة',
    viewPdf: 'عرض الوثيقة داخل المنصة',
    watchVideo: 'مشاهدة المحاضرة',
    markCompleted: 'إتمام الدرس',
    completed: 'مكتمل',
    lessonContent: 'المحتوى النصي الأكاديمي',
    documentsSection: 'ملفات ومراجع PDF',
    videosSection: 'المحاضرات المرئية',
    interactiveQuiz: 'الاختبار التفاعلي',
    aiSummary: 'الملخص الذكي للدرس',
    discussions: 'المناقشات والتقييمات',
    askTutor: 'اسأل المساعد الذكي عن هذا الدرس',
    progress: 'نسبة التقدم',
    roleAdmin: 'مشرف المنصة',
    roleAssistant: 'مساعد أكاديمي',
    roleStudent: 'طالب باحث',
    welcome: 'مرحباً',
    allSemesters: 'جميع الفصول',
  },
  en: {
    platformName: 'Sharia & Digital Innovation Platform',
    platformSubtitle: 'Academic Courses & Educational Content for Master of Sharia & Digital Innovation',
    faculty: 'Faculty of Sharia & Law - Ait Melloul (Ibn Zohr University)',
    home: 'Home',
    semesters: 'Semesters',
    subjects: 'Subjects',
    library: 'Digital Library',
    studentDashboard: 'Student Portal',
    adminDashboard: 'Admin Console',
    login: 'Sign In',
    register: 'Create Account',
    logout: 'Sign Out',
    searchPlaceholder: 'Search lessons, terms, PDFs, and video lectures...',
    exploreCourses: 'Explore Syllabus',
    academicTutor: 'AI Academic Tutor',
    statsSubjects: 'Subjects',
    statsLessons: 'Lessons',
    statsVideos: 'Videos',
    statsDocs: 'Documents & PDFs',
    latestLessons: 'Latest Uploaded Lessons',
    supervisorProfessor: 'Supervising Professor',
    researcherStudent: 'Researcher',
    duration: 'Duration',
    viewLesson: 'View Lesson',
    downloadPdf: 'Download PDF',
    viewPdf: 'View PDF in Platform',
    watchVideo: 'Watch Lecture',
    markCompleted: 'Mark Completed',
    completed: 'Completed',
    lessonContent: 'Scholarly Content',
    documentsSection: 'PDF References & Books',
    videosSection: 'Educational Videos',
    interactiveQuiz: 'Interactive Assessment',
    aiSummary: 'AI Lesson Summary',
    discussions: 'Reviews & Discussions',
    askTutor: 'Ask AI Tutor about this lesson',
    progress: 'Academic Progress',
    roleAdmin: 'Administrator',
    roleAssistant: 'Assistant',
    roleStudent: 'Researcher Student',
    welcome: 'Welcome',
    allSemesters: 'All Semesters',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('sdi_lang');
    return (saved as Language) || 'ar';
  });

  const isRtl = language === 'ar';

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', language);
    html.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    localStorage.setItem('sdi_lang', language);
  }, [language, isRtl]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState(prev => (prev === 'ar' ? 'en' : 'ar'));
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
