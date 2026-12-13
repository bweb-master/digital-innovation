import React, { useState, useMemo } from 'react';
import { Semester, PDFDocument, PlatformInfo } from '../types';
import { getLessonSharePath } from '../utils/shareLink';
import { PageBackgroundLayer } from '../utils/backgrounds';
import { useAuth } from '../context/AuthContext';
import { ShareModal } from './ShareModal';
import {
  FileText,
  Search,
  BookOpen,
  Building2,
  X,
  Share2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Bookmark,
  BookmarkCheck
} from 'lucide-react';

interface DigitalLibraryProps {
  semesters: Semester[];
  platformInfo?: PlatformInfo;
  onOpenPdf: (pdf: PDFDocument) => void;
}

interface PdfItemWithContext {
  pdf: PDFDocument;
  lessonId: string;
  lessonTitle: string;
  subjectTitle: string;
  semesterCode: string;
  semesterTitle: string;
}

const ITEMS_PER_PAGE = 21;

export const DigitalLibrary: React.FC<DigitalLibraryProps> = ({
  semesters,
  platformInfo,
  onOpenPdf
}) => {
  const { progress, toggleBookmarkPdf } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedSemesterCode, setSelectedSemesterCode] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedDetail, setSelectedDetail] = useState<PdfItemWithContext | null>(null);
  const [shareItem, setShareItem] = useState<PdfItemWithContext | null>(null);

  // Collect all PDFs with academic context
  const allPdfItems: PdfItemWithContext[] = useMemo(() => {
    const items: PdfItemWithContext[] = [];
    semesters.forEach(sem => {
      sem.subjects.forEach(sub => {
        sub.lessons.forEach(les => {
          les.pdfs.forEach(pdf => {
            items.push({
              pdf,
              lessonId: les.id,
              lessonTitle: les.title,
              subjectTitle: sub.title,
              semesterCode: sem.code,
              semesterTitle: sem.title.split(':')[0]
            });
          });
        });
      });
    });
    return items;
  }, [semesters]);

  // Filtered PDFs
  const filteredPdfs = useMemo(() => {
    return allPdfItems.filter(item => {
      const matchesSem = selectedSemesterCode === 'all' || item.semesterCode === selectedSemesterCode;
      const q = search.trim().toLowerCase();
      const matchesSearch = !q ||
        item.pdf.title.toLowerCase().includes(q) ||
        item.lessonTitle.toLowerCase().includes(q) ||
        item.subjectTitle.toLowerCase().includes(q) ||
        (item.pdf.author && item.pdf.author.toLowerCase().includes(q));

      return matchesSem && matchesSearch;
    });
  }, [allPdfItems, selectedSemesterCode, search]);

  // Total pages
  const totalPages = Math.max(1, Math.ceil(filteredPdfs.length / ITEMS_PER_PAGE));

  // Current page slice (21 items per page)
  const paginatedPdfs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPdfs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPdfs, currentPage]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const handleOpenShare = (e: React.MouseEvent, item: PdfItemWithContext) => {
    e.stopPropagation();
    setShareItem(item);
  };

  return (
    <div className="relative py-12 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors overflow-hidden">
      <PageBackgroundLayer background={platformInfo?.pageBackgrounds?.library} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0e1d35] via-slate-900 to-[#122442] border border-amber-500/30 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-25 pointer-events-none" />
          <div className="absolute top-0 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>المستودع الرقمي للوثائق والمراجع الأكاديمية</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              المكتبة الرقمية لماستر الشريعة والابتكار الرقمي
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              تصفح واقرأ مئات الوثائق، والبحوث الأكاديمية، وكتب الأصول، والمذكرات الرقمية المعتمدة بكلية الشريعة والقانون أيت ملول.
            </p>
          </div>

          <div className="relative p-4 rounded-2xl bg-white/5 border border-white/10 text-center min-w-[140px] shrink-0">
            <p className="text-3xl font-black text-amber-400 font-mono tabular-nums">{allPdfItems.length}</p>
            <p className="text-xs text-slate-300 font-medium">وثيقة ومخطوطاً متاحاً</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Semester Selector Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {[
              { code: 'all', label: 'جميع الفصول' },
              { code: 'S1', label: 'الفصل الأول' },
              { code: 'S2', label: 'الفصل الثاني' },
              { code: 'S3', label: 'الفصل الثالث' },
              { code: 'S4', label: 'الفصل الرابع' }
            ].map(tab => (
              <button
                key={tab.code}
                onClick={() => {
                  setSelectedSemesterCode(tab.code);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedSemesterCode === tab.code
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ابحث بالعنوان، الباحث، أو المادة..."
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Results Counter & Pagination Summary */}
        <div className="flex items-center justify-between px-2 text-xs text-slate-500">
          <p>
            عرض <strong className="text-amber-600 dark:text-amber-400">{paginatedPdfs.length}</strong> من أصل{' '}
            <strong className="text-slate-900 dark:text-white">{filteredPdfs.length}</strong> مرجعاً ووثيقة
          </p>
          <p className="font-mono">
            صفحة <strong className="text-amber-600 dark:text-amber-400">{currentPage}</strong> من {totalPages}
          </p>
        </div>

        {/* PDF Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedPdfs.map((item) => {
            const { pdf, lessonTitle, subjectTitle, semesterCode, semesterTitle } = item;
            const authorName = pdf.author || 'الطلبة الباحثون وأساتذة الماستر';
            const isBookmarked = Boolean(progress?.bookmarkedPdfIds?.includes(pdf.id));

            return (
              <div
                key={pdf.id}
                onClick={() => setSelectedDetail(item)}
                className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-amber-500/80 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer card-hover-3d"
              >
                {/* Cover Thumbnail */}
                <div className="relative h-44 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-[#122442] flex flex-col justify-between p-3.5">
                  <div className="absolute inset-0 bg-islamic-pattern opacity-20 pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/90 text-slate-950 text-[10px] font-extrabold shadow-sm">
                      {semesterCode} · {semesterTitle}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmarkPdf(pdf.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-black/50 text-amber-300 border-white/15 hover:bg-black/70'
                      }`}
                      title={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ للمراجعة لاحقاً'}
                    >
                      {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center opacity-15 group-hover:opacity-25 group-hover:scale-110 transition-all duration-300 pointer-events-none">
                    <BookOpen className="w-24 h-24 text-amber-400" />
                  </div>

                  <div className="relative z-10 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-white text-[10px] font-medium truncate max-w-[200px]">
                      {subjectTitle}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 font-bold truncate">
                      <span>المقرر:</span>
                      <span className="truncate">{subjectTitle}</span>
                      <span>·</span>
                      <span className="text-slate-500 font-normal truncate">{lessonTitle}</span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug line-clamp-2">
                      {pdf.title}
                    </h3>

                    <div className="flex items-center gap-2.5 pt-1">
                      <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                        {authorName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {authorName}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          كلية الشريعة والقانون · أيت ملول
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-stone-100 dark:border-slate-800">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{pdf.pageCount ? `${pdf.pageCount} صفحة` : 'مرجع بيداغوجي'}</span>
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                      {pdf.size || 'PDF'}
                    </span>
                  </div>
                </div>

                {/* Card Actions (Read + Share via Modern Modal) */}
                <div className="p-3.5 pt-0 bg-white dark:bg-slate-900 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPdf(pdf);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <BookOpen className="w-4 h-4 text-slate-950" />
                    <span>تصفح المرجع وقراءته</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleOpenShare(e, item)}
                    className="p-2.5 rounded-xl bg-stone-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                    title="مشاركة المرجع والدرس"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty Search Result Fallback */}
        {filteredPdfs.length === 0 && (
          <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">لم يتم العثور على أي وثيقة تطابق البحث</h3>
            <p className="text-xs text-slate-500">جرب البحث بكلمات أخرى أو تغيير تصنيف الفصل الدراسي.</p>
          </div>
        )}

        {/* PAGINATION CONTROLLER */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الصفحة السابقة</span>
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                const isActive = page === currentPage;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-9 h-9 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 shadow-md font-black ring-2 ring-amber-400'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
            >
              <span>الصفحة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* DOCUMENT DETAILS MODAL */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-amber-500/40 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
            <div className="relative p-6 bg-gradient-to-r from-slate-950 via-slate-900 to-[#122442] text-white border-b border-amber-500/20 overflow-hidden">
              <div className="absolute inset-0 bg-islamic-pattern opacity-15 pointer-events-none" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-amber-400 font-bold">
                    <span>{selectedDetail.semesterCode}</span>
                    <span>·</span>
                    <span>{selectedDetail.semesterTitle}</span>
                    <span>·</span>
                    <span>{selectedDetail.subjectTitle}</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {selectedDetail.pdf.title}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedDetail(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative z-10 flex items-center gap-2.5 mt-4 pt-3 border-t border-white/10">
                <div className="w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                  {(selectedDetail.pdf.author || 'م').charAt(0)}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-white">{selectedDetail.pdf.author || 'فريق البحث البيداغوجي'}</p>
                  <p className="text-[10px] text-slate-300">كلية الشريعة والقانون · أيت ملول</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 block mb-0.5">المقرر الدراسي:</span>
                  <span className="font-bold text-slate-900 dark:text-white truncate block">{selectedDetail.subjectTitle}</span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 block mb-0.5">المحور / الدرس:</span>
                  <span className="font-bold text-slate-900 dark:text-white truncate block">{selectedDetail.lessonTitle}</span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 block mb-0.5">حجم الوثيقة:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold block">{selectedDetail.pdf.size || 'PDF معتمد'}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>تأصيل ومحاور المرجع الأكاديمي</span>
                </h4>
                <p className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-slate-700 dark:text-slate-300">
                  مرجع بحثي معتمد ومذكرة بيداغوجية تخصصية تخدم طلبة ماستر الشريعة والابتكار الرقمي، تجمع بين التأصيل الفقهي والتقني.
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => toggleBookmarkPdf(selectedDetail.pdf.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  progress?.bookmarkedPdfIds?.includes(selectedDetail.pdf.id)
                    ? 'border-amber-500 bg-amber-500 text-slate-950'
                    : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{progress?.bookmarkedPdfIds?.includes(selectedDetail.pdf.id) ? 'محفوظة' : 'حفظ'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShareItem(selectedDetail)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = selectedDetail.pdf;
                  setSelectedDetail(null);
                  onOpenPdf(target);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-slate-950" />
                <span>قراءة المرجع</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {shareItem && (
        <ShareModal
          isOpen={Boolean(shareItem)}
          onClose={() => setShareItem(null)}
          title={shareItem.pdf.title}
          subtitle={`${shareItem.subjectTitle} · ${shareItem.lessonTitle}`}
          path={getLessonSharePath({ id: shareItem.lessonId, title: shareItem.lessonTitle })}
        />
      )}
    </div>
  );
};
