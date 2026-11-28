import React, { useState } from 'react';
import { VideoItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { resolveVideoEmbedUrl, detectMediaSourceBadge } from '../utils/mediaUrl';
import { X, Maximize2, Minimize2, Video, Shield, Edit3, Check, Link, Copy } from 'lucide-react';

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
  onUpdateVideoUrl?: (newUrl: string) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ video, onClose, onUpdateVideoUrl }) => {
  const { canEditCurriculum } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [editUrlInput, setEditUrlInput] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!video) return null;

  const handleCopyVideoUrl = async (urlToCopy: string) => {
    if (!urlToCopy?.trim()) return;
    try {
      await navigator.clipboard.writeText(urlToCopy.trim());
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleStartEdit = () => {
    setEditUrlInput(video.youtubeUrl);
    setIsEditingUrl(true);
  };

  const handleSaveUrl = () => {
    const rawUrl = editUrlInput.trim();
    if (!rawUrl) return;

    const resolution = resolveVideoEmbedUrl(rawUrl);
    const finalUrl = resolution.embedUrl;

    if (onUpdateVideoUrl) {
      onUpdateVideoUrl(finalUrl);
    }
    video.youtubeUrl = finalUrl;
    setIsEditingUrl(false);
  };

  // Resolve embed format for Google Drive, YouTube, Vimeo, or direct video
  const { embedUrl, sourceType } = resolveVideoEmbedUrl(video.youtubeUrl);

  // Google Drive preview URLs must NOT have autoplay query params which break preview
  const videoSrc = sourceType === 'google-drive' 
    ? embedUrl 
    : (embedUrl.includes('?') 
        ? `${embedUrl}&autoplay=1&playsinline=1` 
        : `${embedUrl}?autoplay=1&playsinline=1&rel=0`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`relative w-full ${isFullscreen ? 'h-full max-w-none' : 'max-w-4xl'} bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300`}
      >
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3.5 bg-slate-800/90 border-b border-slate-700/80 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-600/20 text-rose-400 flex items-center justify-center shrink-0">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white truncate max-w-md sm:max-w-lg">
                {video.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                {video.speaker ? `المحاضر: ${video.speaker}` : 'المحاضرة المرئية المدمجة بالمنصة'} · المدة: {video.duration}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => handleCopyVideoUrl(video.youtubeUrl)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
              title="نسخ رابط الفيديو"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
              <span>{copiedUrl ? 'تم النسخ' : 'نسخ الرابط'}</span>
            </button>

            {canEditCurriculum && (
              <button
                onClick={handleStartEdit}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                title="تعديل رابط الفيديو"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>تعديل الرابط</span>
              </button>
            )}

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-colors"
              title={isFullscreen ? 'تصغير' : 'تكبير الشاشة'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-rose-600 transition-colors"
              title="إغلاق النافذة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Inline URL Editing Bar */}
        {isEditingUrl && (
          <div className="p-3 bg-slate-950 border-b border-amber-500/30 flex flex-col gap-2 text-xs animate-in slide-in-from-top-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-1.5 shrink-0 text-amber-300 font-bold">
                <Link className="w-4 h-4 text-amber-400 shrink-0" />
                <span>رابط الفيديو أو مسار media:</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-sky-300 font-semibold">
                  {detectMediaSourceBadge(editUrlInput).label}
                </span>
              </div>
              <div className="flex-1 flex items-center gap-1.5">
                <input
                  type="text"
                  value={editUrlInput}
                  onChange={e => setEditUrlInput(e.target.value)}
                  placeholder="رابط Google Drive أو YouTube أو media\videos\example.mp4"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text) setEditUrlInput(text.trim());
                    } catch {
                      // fallback
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
                  title="لصق الرابط من الحافظة"
                >
                  لصق
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyVideoUrl(editUrlInput)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs shrink-0 cursor-pointer inline-flex items-center gap-1"
                  title="نسخ الرابط"
                >
                  <Copy className="w-3 h-3" />
                  <span>نسخ</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5 self-end sm:self-center">
                <button
                  onClick={handleSaveUrl}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ وتحديث</span>
                </button>
                <button
                  onClick={() => setIsEditingUrl(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors shrink-0 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span>مسار محلي:</span>
              <button
                type="button"
                onClick={() => setEditUrlInput('media\\videos\\example.mp4')}
                className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono hover:bg-amber-500/20 cursor-pointer"
              >
                media\videos\example.mp4
              </button>
            </div>
          </div>
        )}

        {/* Video Player Stage (Autoplay enabled) */}
        <div className={`relative bg-black flex-1 min-h-[360px] ${isFullscreen ? 'h-full' : 'aspect-video'}`}>
          {sourceType === 'direct' ? (
            <video
              src={embedUrl}
              autoPlay
              controls
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <iframe
              src={videoSrc}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
              allowFullScreen
            />
          )}
        </div>

        {/* Player Bottom Bar */}
        <div className="px-5 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            <span>مشاهدة آمنة ومباشرة داخل المنصة</span>
            {sourceType === 'google-drive' && (
              <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold text-[10px]">
                Google Drive مباشر
              </span>
            )}
            {sourceType === 'youtube' && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-bold text-[10px]">
                YouTube مدمج
              </span>
            )}
          </div>
          <span className="font-mono text-slate-400">{video.duration}</span>
        </div>
      </div>
    </div>
  );
};
