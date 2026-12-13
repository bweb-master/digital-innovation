import React, { useState, useRef, useEffect } from 'react';
import { AudioItem } from '../types';
import { resolveAudioSource } from '../utils/mediaUrl';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
  Headphones,
  UserCheck,
  ListMusic,
  Edit3,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Copy,
  Check,
  Link2,
  Menu,
  X,
  ArrowRight
} from 'lucide-react';

export interface AudioMobileNavItem {
  id: string;
  label: string;
  active?: boolean;
  onClick: () => void;
}

interface AudioPlayerSectionProps {
  audios: AudioItem[];
  defaultSpeaker?: string;
  lessonTitle: string;
  canEdit?: boolean;
  onEditAudio?: (audio: AudioItem) => void;
  onDeleteAudio?: (audioId: string) => void;
  mobileNavigationItems?: AudioMobileNavItem[];
  onExitMobileAudio?: () => void;
}

export const AudioPlayerSection: React.FC<AudioPlayerSectionProps> = ({
  audios,
  defaultSpeaker,
  lessonTitle,
  canEdit,
  onEditAudio,
  onDeleteAudio,
  mobileNavigationItems,
  onExitMobileAudio
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [useDriveEmbed, setUseDriveEmbed] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [copiedAudioId, setCopiedAudioId] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentAudio = audios && audios.length > 0 ? audios[currentIndex] : null;
  const audioInfo = currentAudio ? resolveAudioSource(currentAudio.audioUrl) : null;

  const handleCopyAudioUrl = async (id: string, url: string) => {
    if (!url?.trim()) return;
    try {
      await navigator.clipboard.writeText(url.trim());
      setCopiedAudioId(id);
      setTimeout(() => setCopiedAudioId(null), 2000);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioError(false);
    setUseDriveEmbed(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  }, [currentIndex]);

  const handleAudioError = () => {
    setAudioError(true);
    if (audioInfo?.isGoogleDrive) {
      setUseDriveEmbed(true);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current && !isNaN(audioRef.current.duration)) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(Math.max(audioRef.current.currentTime + seconds, 0), duration || 9999);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.25, 1.5, 2];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    const newRate = rates[nextIdx];
    setPlaybackRate(newRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate;
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!audios || audios.length === 0) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <Headphones className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          لم يتم إدراج تسجيل صوتي لهذا الدرس بعد
        </h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          تُعرض هنا المحاضرات الصوتية المعتمدة عند إضافتها للدرس.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hidden Audio Engine Element */}
      {currentAudio && (
        <audio
          ref={audioRef}
          src={audioInfo?.streamUrl || currentAudio.audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          onError={handleAudioError}
        />
      )}

      {/* Main Console: Fullscreen on Mobile (< md), Card on Desktop (md+) */}
      <div className="fixed inset-0 z-[55] md:static md:z-auto flex flex-col justify-between p-5 pb-20 md:p-8 rounded-none md:rounded-3xl bg-gradient-to-br from-[#0c1a30] via-slate-900 to-[#0e1d35] text-white border-0 md:border md:border-amber-500/30 shadow-2xl overflow-y-auto">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex-1 flex flex-col justify-between md:block space-y-6 max-w-xl md:max-w-none mx-auto w-full my-auto">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 text-center md:text-right">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                  <Headphones className="w-3.5 h-3.5 text-amber-400" />
                  <span>المحاضرة الصوتية الرسمية</span>
                </div>
                {audioInfo?.isGoogleDrive && (
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[11px] font-bold flex items-center gap-1">
                    <span>Google Drive صوتي مباشر</span>
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-xl font-black text-white leading-snug">
                {currentAudio?.title || lessonTitle}
              </h3>
              <p className="text-xs text-amber-300 font-semibold flex items-center justify-center md:justify-start gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                <span>المحاضر: {currentAudio?.speaker || defaultSpeaker || 'الأستاذ المحاضر'}</span>
              </p>
            </div>

            {/* Duration */}
            <div className="flex items-center justify-center md:justify-end gap-2">
              {currentAudio?.duration && (
                <span className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-mono text-amber-300">
                  {currentAudio.duration}
                </span>
              )}
            </div>
          </div>

          {/* Mobile Center Visual Disc */}
          <div className="md:hidden flex items-center justify-center py-4">
            <div className={`w-32 h-32 rounded-3xl bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center shadow-2xl ${isPlaying ? 'animate-pulse' : ''}`}>
              <Headphones className="w-14 h-14 text-amber-400" />
            </div>
          </div>

          {/* Conditional Player Mode */}
          {audioInfo?.isGoogleDrive ? (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-950 shadow-xl">
                <iframe
                  src={audioInfo.embedUrl}
                  className="w-full h-44 sm:h-44 border-0 bg-slate-950"
                  allow="autoplay; encrypted-media"
                  title={currentAudio?.title || lessonTitle}
                />
              </div>

              <div className="hidden md:flex p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    يعمل هذا التسجيل الصوتي مباشرة عبر Google Drive. تأكد من أن رابط الملف مضبوط على (أي شخص لديه الرابط).
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {audioInfo.viewUrl && (
                    <a
                      href={audioInfo.viewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors flex items-center gap-1"
                    >
                      <span>فتح في Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {canEdit && currentAudio && onEditAudio && (
                    <button
                      type="button"
                      onClick={() => onEditAudio(currentAudio)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 transition-colors cursor-pointer"
                      title="تعديل هذا التسجيل الصوتي"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Interactive Timeline Scrubber */}
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-2.5 md:h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 hover:accent-amber-400 transition-all"
                />
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{currentAudio?.duration || formatTime(duration)}</span>
                </div>
              </div>

              {/* Control Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-3">
                  <button
                    onClick={cyclePlaybackRate}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono font-bold text-amber-300 border border-slate-700 transition-colors cursor-pointer"
                    title="تغيير سرعة الصوت"
                  >
                    {playbackRate}x
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleMute}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-20 sm:w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>
                </div>

                {/* Central Playback Controls */}
                <div className="flex items-center gap-3 mx-auto md:mx-0">
                  <button
                    onClick={() => handleSkip(-10)}
                    className="p-2.5 md:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="تراجع 10 ثوانٍ"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={togglePlay}
                    className="w-14 h-14 md:w-12 md:h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-500/30 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                    title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 fill-slate-950" />
                    ) : (
                      <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
                    )}
                  </button>

                  <button
                    onClick={() => handleSkip(10)}
                    className="p-2.5 md:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="تقدم 10 ثوانٍ"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>

                {/* Desktop Edit/Delete Controls */}
                <div className="hidden md:flex items-center gap-2">
                  {canEdit && currentAudio && onEditAudio && (
                    <button
                      type="button"
                      onClick={() => onEditAudio(currentAudio)}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 transition-colors cursor-pointer"
                      title="تعديل هذا التسجيل الصوتي"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {canEdit && currentAudio && onDeleteAudio && (
                    <button
                      type="button"
                      onClick={() => onDeleteAudio(currentAudio.id)}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-rose-400 border border-slate-700 hover:border-rose-900 transition-colors cursor-pointer"
                      title="حذف هذا التسجيل الصوتي"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Direct Copyable Audio Link Field (Desktop Only - moved into corner menu on mobile) */}
          {currentAudio && (
            <div className="hidden md:flex p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold shrink-0">
                <Link2 className="w-3.5 h-3.5" />
                <span>رابط الصوت:</span>
              </div>
              <input
                type="text"
                readOnly
                value={currentAudio.audioUrl}
                dir="ltr"
                onFocus={e => e.target.select()}
                className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[11px] text-left focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => handleCopyAudioUrl(currentAudio.id, currentAudio.audioUrl)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer inline-flex items-center gap-1 transition-colors"
                title="نسخ رابط الملف الصوتي"
              >
                {copiedAudioId === currentAudio.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ رابط الصوت</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Playlist */}
      {audios.length > 1 && (
        <div className="hidden md:block p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <ListMusic className="w-4 h-4 text-amber-500" />
            <span>تسجيلات ومحاضرات أخرى مرتبطة بالدرس ({audios.length})</span>
          </div>

          <div className="space-y-2">
            {audios.map((aud, idx) => (
              <div
                key={aud.id}
                onClick={() => setCurrentIndex(idx)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                  idx === currentIndex
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono text-[11px]">
                    {idx + 1}
                  </span>
                  <span>{aud.title}</span>
                </div>

                <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                  <span>{aud.duration || 'صوتي'}</span>
                  {idx === currentIndex && isPlaying && (
                    <span className="text-amber-600 dark:text-amber-400 font-bold">يعمل الآن</span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyAudioUrl(aud.id, aud.audioUrl);
                    }}
                    className="p-1 hover:text-amber-500 cursor-pointer"
                    title="نسخ رابط التسجيل الصوتي"
                  >
                    {copiedAudioId === aud.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {canEdit && onEditAudio && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditAudio(aud);
                      }}
                      className="p-1 hover:text-amber-400 cursor-pointer"
                      title="تعديل التسجيل الصوتي"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canEdit && onDeleteAudio && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteAudio(aud.id);
                      }}
                      className="p-1 hover:text-rose-500 cursor-pointer"
                      title="حذف التسجيل الصوتي"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Consolidated Corner Navigation & Controls Button */}
      <div className="md:hidden fixed bottom-4 left-4 z-[70] flex flex-col items-start gap-2">
        {showMobileMenu && (
          <div className="w-72 max-h-[75vh] overflow-y-auto p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 text-white shadow-2xl backdrop-blur-md space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-0.5 pb-2 border-b border-slate-800">
              <p className="text-xs font-black text-amber-300 line-clamp-1">{currentAudio?.title || lessonTitle}</p>
              <p className="text-[10px] text-slate-400">
                {currentAudio?.speaker || defaultSpeaker || 'محاضرة صوتية'}
              </p>
            </div>

            {audios.length > 1 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-400">قائمة التسجيلات ({audios.length})</p>
                {audios.map((aud, idx) => (
                  <button
                    key={aud.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowMobileMenu(false);
                    }}
                    className={`w-full text-right px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer ${
                      idx === currentIndex ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <span className="truncate">{idx + 1}. {aud.title}</span>
                  </button>
                ))}
              </div>
            )}

            {mobileNavigationItems && mobileNavigationItems.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <p className="text-[11px] font-bold text-slate-400">أقسام الدرس والتنقل</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {mobileNavigationItems.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        item.onClick();
                      }}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-bold cursor-pointer ${
                        item.active
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentAudio && (
              <button
                type="button"
                onClick={() => handleCopyAudioUrl(currentAudio.id, currentAudio.audioUrl)}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedAudioId === currentAudio.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
                <span>{copiedAudioId === currentAudio.id ? 'تم نسخ رابط الصوت' : 'نسخ رابط الصوت'}</span>
              </button>
            )}

            {canEdit && currentAudio && (onEditAudio || onDeleteAudio) && (
              <div className="flex items-center gap-2">
                {onEditAudio && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      onEditAudio(currentAudio);
                    }}
                    className="flex-1 py-2 px-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>
                )}
                {onDeleteAudio && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      onDeleteAudio(currentAudio.id);
                    }}
                    className="py-2 px-3 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {onExitMobileAudio && (
              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu(false);
                  onExitMobileAudio();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة إلى محتوى الدرس</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowMobileMenu(prev => !prev)}
          className="w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-2xl shadow-amber-500/40 flex items-center justify-center cursor-pointer transition-transform active:scale-95 border border-amber-300"
          aria-label="قائمة المحاضرة الصوتية"
        >
          {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};

