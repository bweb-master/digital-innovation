import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Share2, MessageCircle, Send, Globe } from 'lucide-react';
import { copyShareLinkToClipboard, getFullShareUrl, getEncodedShareUrl } from '../utils/shareLink';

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
  const shareText = subtitle ? `${title} - ${subtitle}` : title;

  const handleCopy = async () => {
    const ok = await copyShareLinkToClipboard(displayUrl);
    if (ok) {
      setCopied(true);
      if (onCopied) onCopied(`تم نسخ رابط "${title}" إلى الحافظة بنجاح`);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const socialChannels = [
    {
      id: 'whatsapp',
      name: 'واتساب',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${encodedUrl}`)}`,
      className: 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500/30',
      icon: MessageCircle
    },
    {
      id: 'telegram',
      name: 'تيليغرام',
      href: `https://t.me/share/url?url=${encodeURIComponent(encodedUrl)}&text=${encodeURIComponent(shareText)}`,
      className: 'bg-sky-600 hover:bg-sky-500 text-white border-sky-500/30',
      icon: Send
    },
    {
      id: 'facebook',
      name: 'فيسبوك',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(encodedUrl)}`,
      className: 'bg-blue-700 hover:bg-blue-600 text-white border-blue-500/30',
      icon: Globe
    },
    {
      id: 'x',
      name: 'إكس (تويتر)',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(encodedUrl)}`,
      className: 'bg-slate-900 hover:bg-slate-800 text-white border-slate-700',
      icon: Share2
    },
    {
      id: 'linkedin',
      name: 'لينكدإن',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(encodedUrl)}`,
      className: 'bg-sky-800 hover:bg-sky-700 text-white border-sky-700/40',
      icon: Globe
    }
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 space-y-5"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                مشاركة الرابط المباشر
              </h3>
              <p className="text-xs text-slate-500 truncate">{title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Copy Link Box */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            نسخ الرابط المباشر
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={displayUrl}
              dir="ltr"
              onFocus={e => e.currentTarget.select()}
              className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 font-mono focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-xs ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
            </button>
          </div>
        </div>

        {/* Social Media Direct Share Buttons */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            المشاركة المباشرة عبر واتساب ومنصات التواصل الاجتماعي
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {socialChannels.map(channel => {
              const Icon = channel.icon;
              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border shadow-xs transition-transform active:scale-95 ${channel.className}`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{channel.name}</span>
                </a>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
