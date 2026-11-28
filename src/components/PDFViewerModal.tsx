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
  ExternalLink,
  BookOpen
} from 'lucide-react';

interface PDFViewerModalProps {
  pdf: PDFDocument | null;
  onClose: () => void;
  onDownload?: (pdf: PDFDocument) => void;
}

export const PDFViewerModal: React.FC<PDFViewerModalProps> = ({ pdf, onClose }) => {
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  if (!pdf) return null;

  const { embedUrl: pdfEmbedSrc, isGoogleDrive } = resolvePdfEmbedUrl(pdf.fileUrl);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 20, 180));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 20, 60));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`relative w-full ${isFullscreen ? 'h-full max-w-none' : 'h-[90vh] max-w-5xl'} bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col`}
      >
        {/* PDF Viewer Header Toolbar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-800 border-b border-slate-700 text-white">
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

          {/* Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center bg-slate-700/80 rounded-lg p-1 text-slate-300">
              <button
                onClick={handleZoomOut}
                className="p-1 hover:text-white hover:bg-slate-600 rounded transition-colors"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs px-2 font-mono tabular-nums">{zoom}%</span>
              <button
                onClick={handleZoomIn}
                className="p-1 hover:text-white hover:bg-slate-600 rounded transition-colors"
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
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-rose-600 transition-colors"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer Frame */}
        <div className="flex-1 bg-slate-950 p-4 overflow-auto flex items-center justify-center relative">
          <div 
            style={{ width: `${zoom}%`, maxWidth: '1000px', transition: 'width 0.2s ease' }}
            className="h-full bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Embedded Native / Google Docs Viewer / Google Drive preview iframe for full PDF rendering without leaving site */}
            <iframe
              src={pdfEmbedSrc}
              title={pdf.title}
              className="w-full h-full min-h-[550px] border-0"
              allow="autoplay"
            />
          </div>
        </div>

        {/* Footer Note */}
        <div className="px-5 py-2.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>عرض تفاعلي مباشر داخل المنصة وفق معايير الحماية الأكاديمية</span>
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            <span>ماستر الشريعة والابتكار الرقمي - كلية الشريعة والقانون أيت ملول</span>
          </div>
        </div>
      </div>
    </div>
  );
};
