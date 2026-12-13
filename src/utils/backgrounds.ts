import { PlatformPageBackground } from '../types';
import { resolveImageUrl } from './mediaUrl';

export interface BackgroundPresetOption {
  id: string;
  label: string;
  subtitle: string;
  previewClass: string;
  cssBackground?: string;
  imageUrl?: string;
}

export const PLATFORM_BACKGROUND_PRESETS: BackgroundPresetOption[] = [
  {
    id: 'default',
    label: 'الافتراضي الأكاديمي الهادئ',
    subtitle: 'خلفية ورقية صافية مريحة للقراءة الطويلة',
    previewClass: 'bg-gradient-to-br from-[#faf8f5] to-[#f3efe6]',
  },
  {
    id: 'andalusian-gold',
    label: 'زخرفة أندلسية مذهبة',
    subtitle: 'نقش هندسي لطيف بدرجات الذهبي والعنبر',
    previewClass: 'bg-gradient-to-br from-amber-50 via-[#fbf6ea] to-stone-100',
    cssBackground:
      'radial-gradient(circle at 20% 20%, rgba(217, 119, 6, 0.12), transparent 55%), radial-gradient(circle at 80% 80%, rgba(180, 130, 20, 0.1), transparent 50%)',
  },
  {
    id: 'emerald-manuscript',
    label: 'مخطوطة زمردية وراقية',
    subtitle: 'تدرج هادئ مستوحى من أصول التراث والزبرجد',
    previewClass: 'bg-gradient-to-br from-emerald-50/90 via-[#f6faf7] to-stone-100',
    cssBackground:
      'radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.12), transparent 50%), radial-gradient(circle at 15% 85%, rgba(217, 119, 6, 0.08), transparent 55%)',
  },
  {
    id: 'royal-navy-light',
    label: 'سماوي جامعي رصين',
    subtitle: 'خلفية أكاديمية متوازنة بألوان المحيط والأمل',
    previewClass: 'bg-gradient-to-br from-sky-50/90 via-slate-50 to-indigo-50/60',
    cssBackground:
      'radial-gradient(circle at 20% 10%, rgba(14, 165, 233, 0.11), transparent 50%), radial-gradient(circle at 85% 90%, rgba(99, 102, 241, 0.08), transparent 55%)',
  },
  {
    id: 'parchment-warm',
    label: 'ورق بردي تراثي دافئ',
    subtitle: 'ملائم للبحوث الفقهية والقراءة المعمقة',
    previewClass: 'bg-gradient-to-br from-[#f6eedc] via-[#f9f3e6] to-[#efe3cb]',
    cssBackground:
      'linear-gradient(135deg, rgba(246, 238, 220, 0.85) 0%, rgba(239, 227, 203, 0.75) 100%)',
  },
  {
    id: 'photo-manuscript',
    label: 'خلفية مصحف ومخطوطات (صورة)',
    subtitle: 'صورة عالية الدقة بشفافية هادئة للمحتوى',
    previewClass: 'bg-amber-950/20',
    imageUrl: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'photo-library',
    label: 'خلفية مكتبة جامعية كبرى (صورة)',
    subtitle: 'أجواء خزانة الكتب والأبحاث التخصصية',
    previewClass: 'bg-stone-800/20',
    imageUrl: 'https://images.unsplash.com/photo-1507842229452-921c5f35d038?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'photo-arch',
    label: 'خلفية عمارة إسلامية (صورة)',
    subtitle: 'أقواس وزخارف معمارية أصيلة',
    previewClass: 'bg-slate-800/20',
    imageUrl: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1400&q=80',
  },
];

export function resolveBackgroundConfig(bg?: PlatformPageBackground): {
  imageUrl?: string;
  cssBackground?: string;
  opacity: number;
} {
  if (!bg) return { opacity: 0.16 };
  const opacity = typeof bg.opacity === 'number' ? Math.min(0.55, Math.max(0.04, bg.opacity)) : 0.16;
  const customImage = bg.imageUrl ? resolveImageUrl(bg.imageUrl.trim()) : '';
  if (customImage) {
    return { imageUrl: customImage, opacity };
  }
  const preset = PLATFORM_BACKGROUND_PRESETS.find((p) => p.id === bg.presetId);
  if (preset && preset.id !== 'default') {
    return {
      imageUrl: preset.imageUrl,
      cssBackground: preset.cssBackground,
      opacity: preset.imageUrl ? opacity : Math.min(1, opacity + 0.45),
    };
  }
  return { opacity };
}
export { PageBackgroundLayer } from '../components/PageBackgroundLayer';

