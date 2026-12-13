import React, { useState, useEffect } from 'react';
import { PDFDocument } from '../types';
import { resolvePdfEmbedUrl } from '../utils/mediaUrl';
import { useAuth } from '../context/AuthContext';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  BookOpen,
  Menu,
  Bookmark,
  BookmarkCheck,
  MapPin
} from 'lucide-react';

interface PDFViewerModalProps {
  pdf: PDFDocument | null;
  onClose: () => void;
  onDownload?: (pdf: PDFDocument) => void;
}

export const PDFViewerModal: React.FC<PDFViewerModalProps> = ({ pdf, onClose }) => {
  const { progress, toggleBookmarkPdf, savePdfPosition } = useAuth();
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);
  const [pageNote, setPageNote] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  useEffect(() => {
    if (!pdf) return;
    const saved = progress?.pdfPositions?.[pdf.id];
    setZoom(saved?.zoom && saved.zoom >= 60 && saved.zoom <= 220 ? saved.zoom : 100);
    setPageNote(saved?.pageNote || '');
    setIsFullscreen(false);
    setShowMobileMenu(false);
    setSavedNotice(false);
  }, [pdf?.id]);

  if (!pdf) return null;

  const { embedUrl: pdfEmbedSrc } = resolvePdfEmbedUrl(pdf.fileUrl);
  const isBookmarked = Boolean(progress?.bookmarkedPdfIds?.includes(pdf.id));
  const isExpanded = isFullscreen || zoom > 100;

  const applyZoom = (nextZoom: number) => {
    const clamped = Math.min(220, Math.max(60, nextZoom));
    setZoom(clamped);
    savePdfPosition(pdf.id, { zoom: clamped, pageNote });
  };

  const handleZoomIn = () => applyZoom(zoom + 20);
  const handleZoomOut = () => applyZoom(zoom - 20);

  const handleSavePageMarker = (nextVal?: string) => {
    const val = (nextVal !== undefined ? nextVal : pageNote).trim();
    setPageNote(val);
    savePdfPosition(pdf.id, { pageNote: val, zoom });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isExpanded ? 'p-0' : 'p-0 sm:p-4'
      } bg-slate-950/92 backdrop-blur-md animate-in fade-in duration-200`}
    >
      <div
        className={`relative w-full ${
          isExpanded
            ? 'h-full max-w-none rounded-none border-0'
            : 'h-full sm:h-[92vh] sm:max-w-6xl sm:rounded-2xl sm:border sm:border-slate-700/80'
        } bg-slate-900 shadow-2xl overflow-hidden flex flex-col transition-all duration-200`}
      >
        {/* Desktop Header Toolbar */}
        <div className="hidden sm:flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 text-white gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate max-w-xs sm:max-w-md lg:max-w-lg">
                {pdf.title}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {pdf.author ? `إعداد: ${pdf.author}` : 'المكتبة الرقمية لماستر الشريعة والابتكار الرقمي'}
                {pdf.pageCount ? ` · ${pdf.pageCount} صفحة` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Resume Last Page Marker */}
            <div className="hidden lg:flex items-center gap-1.5 bg-slate-900/80 border border-slate-700 rounded-lg px-2 py-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <input
                type="text"
                value={pageNote}
                onChange={e => setPageNote(e.target.value)}
                onBlur={() => handleSavePageMarker()}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSavePageMarker();
                }}
                placeholder="آخر صفحة (مثلاً 14)"
                className="w-28 bg-transparent text-[11px] text-white placeholder:text-slate-500 focus:outline-none"
              />
              {savedNotice && (
                <span className="text-[10px] text-emerald-400 font-bold">تم الحفظ</span>
              )}
            </div>

            {/* Bookmark PDF Button */}
            <button
              type="button"
              onClick={() => toggleBookmarkPdf(pdf.id)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-700/80 hover:bg-slate-700 text-slate-200 border-slate-600'
              }`}
              title={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ الوثيقة للمراجعة'}
            >
              {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{isBookmarked ? 'محفوظة' : 'حفظ للمراجعة'}</span>
            </button>

            <div className="flex items-center bg-slate-700/80 rounded-lg p-1 text-slate-300">
              <button
                onClick={handleZoomOut}
                className="p-1 hover:text-white hover:bg-slate-600 rounded transition-colors cursor-pointer"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs px-2 font-mono tabular-nums">{zoom}%</span>
              <button
                onClick={handleZoomIn}
                className="p-1 hover:text-white hover:bg-slate-600 rounded transition-colors cursor-pointer"
                title="تكبير القراءة"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
              title={isFullscreen ? 'تصغير الإطار' : 'تكبير كامل الشاشة'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-rose-600 transition-colors cursor-pointer"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer Frame - Full expansion when zoomed or fullscreen */}
        <div
          className={`flex-1 bg-slate-950 ${
            isExpanded ? 'p-0' : 'p-0 sm:p-3'
          } overflow-auto flex ${
            zoom > 100 ? 'items-start justify-start' : 'items-center justify-center'
          } relative`}
        >
          <div
            style={{
              width: zoom > 100 ? `${zoom}%` : '100%',
              height: zoom > 100 ? `${zoom}%` : '100%',
              maxWidth: isExpanded ? 'none' : '1150px',
              transition: 'width 0.2s ease, height 0.2s ease',
            }}
            className={`relative bg-white ${
              isExpanded ? 'rounded-none' : 'rounded-none sm:rounded-lg'
            } shadow-2xl overflow-hidden flex flex-col shrink-0`}
          >
            {/* Corner shields to hide/block Google Drive external pop-out (fenêtre externe) button in both RTL and LTR */}
            <div
              className="pointer-events-auto absolute top-0 right-0 w-16 h-14 bg-[#202124] z-20 select-none"
              aria-hidden="true"
            />
            <div
              className="pointer-events-auto absolute top-0 left-0 w-16 h-14 bg-[#202124] z-20 select-none"
              aria-hidden="true"
            />

            <iframe
              src={pdfEmbedSrc}
              title={pdf.title}
              className="w-full h-full min-h-[550px] border-0 flex-1"
              allow="autoplay"
            />
          </div>
        </div>

        {/* Desktop Footer Note (clean, without legacy protection slogan) */}
        <div className="hidden sm:flex px-5 py-2 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 items-center justify-between">
          <div className="flex items-center gap-2">
            {pageNote ? (
              <span className="text-amber-300 font-semibold">
                آخر نقطة قراءة مسجلة: {pageNote}
              </span>
            ) : (
              <span>قراءة مدمجة لملفات المقرر</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            <span>ماستر الشريعة والابتكار الرقمي</span>
          </div>
        </div>
      </div>

      {/* Mobile Consolidated Corner Menu Button */}
      <div className="sm:hidden fixed bottom-4 left-4 z-[70] flex flex-col items-start gap-2">
        {showMobileMenu && (
          <div className="w-68 p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 text-white shadow-2xl backdrop-blur-md space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-0.5 pb-2 border-b border-slate-800">
              <p className="text-xs font-black text-amber-300 line-clamp-2">{pdf.title}</p>
              <p className="text-[10px] text-slate-400">
                {pdf.author ? `إعداد: ${pdf.author}` : 'عرض PDF مباشر'}
              </p>
            </div>

            {/* Mobile Page Bookmark */}
            <div className="flex items-center gap-1.5 bg-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={pageNote}
                onChange={e => setPageNote(e.target.value)}
                placeholder="آخر صفحة توقفت عندها"
                className="flex-1 bg-transparent px-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSavePageMarker()}
                className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold cursor-pointer"
              >
                حفظ
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleBookmarkPdf(pdf.id)}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-200 border border-slate-700'
              }`}
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isBookmarked ? 'محفوظة للمراجعة' : 'حفظ للمراجعة لاحقاً'}</span>
            </button>

            <div className="flex items-center justify-between bg-slate-800 rounded-xl p-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                className="px-2.5 py-1.5 rounded-lg bg-slate-700 text-white text-xs cursor-pointer"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold text-amber-300">{zoom}%</span>
              <button
                type="button"
                onClick={handleZoomIn}
                className="px-2.5 py-1.5 rounded-lg bg-slate-700 text-white text-xs cursor-pointer"
                title="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>إغلاق الوثيقة والعودة للدرس</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowMobileMenu(prev => !prev)}
          className="w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-2xl shadow-amber-500/40 flex items-center justify-center cursor-pointer transition-transform active:scale-95 border border-amber-300"
          aria-label="قائمة التحكم والتنقل"
        >
          {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
