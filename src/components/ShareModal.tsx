import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Share2,
  MessageCircle,
  Send,
  Globe,
  Mail,
  Link2
} from 'lucide-react';
import {
  copyShareLinkToClipboard,
  getFullShareUrl,
  getEncodedShareUrl
} from '../utils/shareLink';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  path: string;
  title: string;
  subtitle?: string;
  onCopied?: (msg: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  path,
  title,
  subtitle,
  onCopied
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
    }
  }, [isOpen, path]);

  if (!isOpen) return null;

  const displayUrl = getFullShareUrl(path);
  const encodedUrl = getEncodedShareUrl(path);
  const shareText = subtitle ? `${title} — ${subtitle}` : title;
  const canUseNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    const ok = await copyShareLinkToClipboard(displayUrl);
    if (ok) {
      setCopied(true);
      if (onCopied) onCopied(`تم نسخ رابط "${title}" إلى الحافظة`);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare) return;
    try {
      await navigator.share({
        title,
        text: shareText,
        url: encodedUrl,
      });
    } catch {
      // user cancelled
    }
  };

  const socialChannels = [
    {
      id: 'whatsapp',
      name: 'واتساب',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${encodedUrl}`)}`,
      className:
        'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-700 dark:text-emerald-300 hover:text-white border-emerald-500/25',
      icon: MessageCircle,
    },
    {
      id: 'telegram',
      name: 'تيليغرام',
      href: `https://t.me/share/url?url=${encodeURIComponent(encodedUrl)}&text=${encodeURIComponent(shareText)}`,
      className:
        'bg-sky-500/10 hover:bg-sky-500 text-sky-700 dark:text-sky-300 hover:text-white border-sky-500/25',
      icon: Send,
    },
    {
      id: 'facebook',
      name: 'فيسبوك',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(encodedUrl)}`,
      className:
        'bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white border-blue-600/25',
      icon: Globe,
    },
    {
      id: 'x',
      name: 'منصة إكس',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(encodedUrl)}`,
      className:
        'bg-slate-500/10 hover:bg-slate-900 text-slate-800 dark:text-slate-200 hover:text-white border-slate-300 dark:border-slate-700',
      icon: Share2,
    },
    {
      id: 'linkedin',
      name: 'لينكدإن',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(encodedUrl)}`,
      className:
        'bg-indigo-500/10 hover:bg-indigo-600 text-indigo-700 dark:text-indigo-300 hover:text-white border-indigo-500/25',
      icon: Globe,
    },
    {
      id: 'email',
      name: 'البريد',
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${encodedUrl}`)}`,
      className:
        'bg-amber-500/10 hover:bg-amber-500 text-amber-800 dark:text-amber-300 hover:text-slate-950 border-amber-500/30',
      icon: Mail,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Minimalist Modern Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                مشاركة المحتوى الأكاديمي
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Preview Summary Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2">
              {title}
            </p>
            {subtitle && (
              <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium truncate">
                {subtitle}
              </p>
            )}
          </div>

          {/* Clean Named Link Copy Bar */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-amber-500" />
              <span>الرابط المباشر بالاسم:</span>
            </label>
            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60">
              <input
                type="text"
                readOnly
                value={displayUrl}
                dir="ltr"
                onFocus={e => e.currentTarget.select()}
                className="flex-1 px-2.5 py-1.5 bg-transparent text-xs text-slate-700 dark:text-slate-200 font-mono focus:outline-none truncate"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 text-white dark:text-slate-950'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
          </div>

          {/* Modern Social Grid */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              مشاركة فورية عبر المنصات:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {socialChannels.map(channel => {
                const Icon = channel.icon;
                return (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[11px] font-bold transition-all active:scale-95 ${channel.className}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{channel.name}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Native System Share (when available on mobile/modern browsers) */}
          {canUseNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>مشاركة عبر تطبيقات الجهاز</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
