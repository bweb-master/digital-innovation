import React, { useState } from 'react';
import { Copy, Clipboard, Check, Link2, X } from 'lucide-react';
import { detectMediaSourceBadge } from '../utils/mediaUrl';

interface MediaLinkFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  quickPath?: string;
  helperText?: string;
  onCopied?: (msg: string) => void;
  required?: boolean;
  darkSurface?: boolean;
}

export const MediaLinkField: React.FC<MediaLinkFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'https://drive.google.com/file/d/.../view أو رابط مباشر أو media\\...',
  quickPath,
  helperText,
  onCopied,
  required = false,
  darkSurface = false,
}) => {
  const [copied, setCopied] = useState(false);
  const badge = detectMediaSourceBadge(value);

  const badgeClasses = (() => {
    switch (badge.tone) {
      case 'drive':
        return 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30';
      case 'youtube':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30';
      case 'local':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
      case 'direct':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-slate-200/60 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700';
    }
  })();

  const handleCopy = async () => {
    if (!value?.trim()) return;
    try {
      await navigator.clipboard.writeText(value.trim());
      setCopied(true);
      onCopied?.('تم نسخ الرابط إلى الحافظة بنجاح');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback via hidden textarea
      try {
        const el = document.createElement('textarea');
        el.value = value.trim();
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopied(true);
        onCopied?.('تم نسخ الرابط إلى الحافظة بنجاح');
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // ignore
      }
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
        onCopied?.('تم لصق الرابط بنجاح');
      }
    } catch {
      // Clipboard read permission denied
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          className={`text-xs font-bold flex items-center gap-1.5 ${
            darkSurface ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'
          }`}
        >
          <Link2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </label>

        <span
          className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badgeClasses}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            dir="ltr"
            className={`w-full p-2.5 pl-8 rounded-xl border text-xs text-left font-mono focus:outline-none focus:border-amber-500 transition-colors ${
              darkSurface
                ? 'border-slate-700 bg-slate-900 text-white placeholder:text-slate-500'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white'
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
              title="مسح الحقل"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handlePaste}
          className="px-2.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer inline-flex items-center gap-1 transition-colors"
          title="لصق الرابط من الحافظة"
        >
          <Clipboard className="w-3.5 h-3.5" />
          <span>لصق</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!value?.trim()}
          className={`px-2.5 py-2.5 rounded-xl font-bold text-xs shrink-0 inline-flex items-center gap-1 transition-colors border ${
            !value?.trim()
              ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400'
              : copied
              ? 'cursor-pointer border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
              : darkSurface
              ? 'cursor-pointer border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
              : 'cursor-pointer border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
          }`}
          title="نسخ الرابط الحالي"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
        </button>
      </div>

      {(quickPath || helperText) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          {helperText && <span>{helperText}</span>}
          {quickPath && (
            <div className="flex items-center gap-1.5">
              <span>مسار محلي مقترح:</span>
              <button
                type="button"
                onClick={() => onChange(quickPath)}
                className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-mono hover:bg-amber-500/20 cursor-pointer border border-amber-500/20"
              >
                {quickPath}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
