import React, { useState } from 'react';
import { PDFDocument } from '../types';
import { resolvePdfEmbedUrl } from '../utils/mediaUrl';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  BookOpen,
  Menu
} from 'lucide-react';

interface PDFViewerModalProps {
  pdf: PDFDocument | null;
  onClose: () => void;
  onDownload?: (pdf: PDFDocument) => void;
}

export const PDFViewerModal: React.FC<PDFViewerModalProps> = ({ pdf, onClose }) => {
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);

  if (!pdf) return null;

  const { embedUrl: pdfEmbedSrc } = resolvePdfEmbedUrl(pdf.fileUrl);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 20, 180));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 20, 60));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full ${isFullscreen ? 'h-full max-w-none' : 'h-full sm:h-[90vh] sm:max-w-5xl'} bg-slate-900 border-0 sm:border sm:border-slate-700/80 rounded-none sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col`}
      >
        {/* Desktop Header Toolbar (Hidden on Mobile for True Fullscreen) */}
        <div className="hidden sm:flex items-center justify-between px-5 py-3.5 bg-slate-800 border-b border-slate-700 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold truncate max-w-xs sm:max-w-md lg:max-w-lg">
                {pdf.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                {pdf.author ? `الباحث: ${pdf.author}` : 'المكتبة الرقمية لماستر الشريعة والابتكار الرقمي'} · {pdf.size || '3.2 MB'} {pdf.pageCount ? `· ${pdf.pageCount} صفحة` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
                title="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
              title={isFullscreen ? 'تصغير' : 'ملء الشاشة'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-rose-600 transition-colors cursor-pointer"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer Frame */}
        <div className="flex-1 bg-slate-950 p-0 sm:p-4 overflow-auto flex items-center justify-center relative">
          <div
            style={{ width: `${zoom}%`, maxWidth: '1000px', transition: 'width 0.2s ease' }}
            className="w-full h-full bg-white rounded-none sm:rounded-lg shadow-2xl overflow-hidden flex flex-col"
          >
            <iframe
              src={pdfEmbedSrc}
              title={pdf.title}
              className="w-full h-full min-h-[550px] border-0"
              allow="autoplay"
            />
          </div>
        </div>

        {/* Desktop Footer Note */}
        <div className="hidden sm:flex px-5 py-2.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 items-center justify-between">
          <span>عرض تفاعلي مباشر داخل المنصة وفق معايير الحماية الأكاديمية</span>
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            <span>ماستر الشريعة والابتكار الرقمي - كلية الشريعة والقانون أيت ملول</span>
          </div>
        </div>
      </div>

      {/* Mobile Consolidated Corner Menu Button */}
      <div className="sm:hidden fixed bottom-4 left-4 z-[70] flex flex-col items-start gap-2">
        {showMobileMenu && (
          <div className="w-64 p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 text-white shadow-2xl backdrop-blur-md space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-0.5 pb-2 border-b border-slate-800">
              <p className="text-xs font-black text-amber-300 line-clamp-2">{pdf.title}</p>
              <p className="text-[10px] text-slate-400">
                {pdf.author ? `الباحث: ${pdf.author}` : 'عرض PDF مباشر'}
              </p>
            </div>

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

