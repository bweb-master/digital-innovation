import React from 'react';
import { usePlatformSettings } from '../context/PlatformSettingsContext';

interface ShariaFormattedTextProps {
  text: string;
  isQuote?: boolean;
  className?: string;
}

type BlockCategory = 'quran' | 'hadith' | 'maxim' | 'normal';

function classifyParagraph(paragraph: string): BlockCategory {
  const p = paragraph.trim();
  if (!p) return 'normal';

  // Quranic verses
  if (
    /[﴿﴾]/.test(p) ||
    /قال\s+(?:الله\s+)?تعالى/.test(p) ||
    /قوله\s+(?:سبحانه\s+وتعالى\s+|عز\s+وجل\s+)?تعالى/.test(p) ||
    /سورة\s+[ء-ي]+/.test(p)
  ) {
    return 'quran';
  }

  // Prophetic Hadith
  if (
    /قال\s+رسول\s+الله/.test(p) ||
    /قال\s+النبي/.test(p) ||
    /صلى\s+الله\s+عليه\s+وسلم/.test(p) ||
    /ﷺ/.test(p) ||
    /(?:رواه|أخرجه)\s+(?:البخاري|مسلم|أحمد|أبو\s+داود|الترمذي|النسائي|ابن\s+ماجه|مالك)/.test(p)
  ) {
    return 'hadith';
  }

  // Fiqh maxims & Usul principles
  if (
    /القاعدة\s*(?:الفقهية|الأصولية|الشرعية)?\s*:/.test(p) ||
    /قواعد\s+الفقه/.test(p) ||
    /الأمور\s+بمقاصدها|اليقين\s+لا\s+يزول\s+بالشك|المشقة\s+تجلب\s+التيسير|الضرر\s+يزال|العادة\s+محكمة|لا\s+ضرر\s+ولا\s+ضرار|درء\s+المفاسد\s+مقدم/.test(p)
  ) {
    return 'maxim';
  }

  return 'normal';
}

export const ShariaFormattedText: React.FC<ShariaFormattedTextProps> = ({
  text,
  isQuote = false,
  className = '',
}) => {
  const { settings } = usePlatformSettings();
  const highlightEnabled = settings.highlightShariaTexts !== false;

  const paragraphs = (text || '')
    .split(/\n{2,}|\n/)
    .map(p => p.trim())
    .filter(Boolean);

  return (
    <div className={`sharia-prose text-sm sm:text-base leading-[var(--app-line-height,1.8)] text-slate-700 dark:text-slate-300 ${className}`}>
      {paragraphs.map((para, idx) => {
        const category = highlightEnabled ? classifyParagraph(para) : 'normal';

        if (category === 'quran') {
          return (
            <div
              key={idx}
              className="my-2 p-4 rounded-xl bg-amber-50/85 dark:bg-amber-950/25 border border-amber-300/70 dark:border-amber-700/50 text-amber-950 dark:text-amber-100 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black tracking-wide text-amber-700 dark:text-amber-300">
                  نص قرآني كريم
                </span>
              </div>
              <p className="font-serif-islamic text-base sm:text-lg leading-loose font-semibold text-amber-950 dark:text-amber-50">
                {para}
              </p>
            </div>
          );
        }

        if (category === 'hadith') {
          return (
            <div
              key={idx}
              className="my-2 p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-300/70 dark:border-emerald-700/50 text-emerald-950 dark:text-emerald-100 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black tracking-wide text-emerald-700 dark:text-emerald-300">
                  حديث نبوي شريف
                </span>
              </div>
              <p className="font-serif-islamic text-[15px] sm:text-base leading-relaxed font-medium text-emerald-950 dark:text-emerald-50">
                {para}
              </p>
            </div>
          );
        }

        if (category === 'maxim') {
          return (
            <div
              key={idx}
              className="my-2 p-3.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/25 border border-sky-300/70 dark:border-sky-700/50 text-sky-950 dark:text-sky-100 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black tracking-wide text-sky-700 dark:text-sky-300">
                  قاعدة فقهية / أصولية
                </span>
              </div>
              <p className="font-semibold text-sky-950 dark:text-sky-100 leading-relaxed">
                {para}
              </p>
            </div>
          );
        }

        return (
          <p
            key={idx}
            className={
              isQuote
                ? 'font-serif-islamic text-amber-950 dark:text-amber-100 font-medium'
                : ''
            }
          >
            {para}
          </p>
        );
      })}
    </div>
  );
};
