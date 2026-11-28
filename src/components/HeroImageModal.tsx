import React, { useState } from 'react';
import { resolveImageUrl, getGoogleDriveImageFallbackUrl, detectMediaSourceBadge } from '../utils/mediaUrl';
import { 
  X, 
  Link2, 
  Image as ImageIcon, 
  Check, 
  Copy,
  RotateCcw, 
  Save, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

export const PRESET_HERO_IMAGES = [
  {
    id: 'chariaa-digital-original',
    title: 'صورة الماستر الأصلية المعتمدة',
    url: '/src/assets/images/hero_chariaa_digital_1791918826933.jpg'
  },
  {
    id: 'islamic-geometric-ai',
    title: 'زخرفة إسلامية وهندسة رقمية',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'academic-library',
    title: 'خزانة المراجع والمخطوطات',
    url: 'https://images.unsplash.com/photo-1507842229452-921c5f35d038?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'digital-knowledge-network',
    title: 'شبكات المعرفة والذكاء الاصطناعي',
    url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'manuscript-heritage',
    title: 'تراث المخطوطات والتحقيق',
    url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'university-hall',
    title: 'قاعة المحاضرات والمدرج الجامعي',
    url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80'
  }
];

interface HeroImageModalProps {
  isOpen: boolean;
  currentImage?: string;
  onClose: () => void;
  onSave: (newImageUrl: string) => Promise<void>;
}

export const HeroImageModal: React.FC<HeroImageModalProps> = ({
  isOpen,
  currentImage,
  onClose,
  onSave
}) => {
  const [imageUrl, setImageUrl] = useState<string>(currentImage || '');
  const [inputUrl, setInputUrl] = useState<string>(currentImage || '');
  const [isSaving, setIsSaving] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [driveTried, setDriveTried] = useState(false);

  if (!isOpen) return null;

  const primaryPreview = resolveImageUrl(imageUrl);
  const driveFallback = getGoogleDriveImageFallbackUrl(inputUrl || imageUrl);
  const resolvedPreview =
    (driveTried && driveFallback ? driveFallback : primaryPreview) ||
    '/src/assets/images/hero_chariaa_digital_1791918826933.jpg';
  const sourceBadge = detectMediaSourceBadge(inputUrl || imageUrl);

  // Handle Copy URL
  const handleCopyUrl = async () => {
    const val = (inputUrl || imageUrl).trim();
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore
    }
  };

  // Handle Paste from Clipboard
  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        handleUrlChange(text.trim());
      }
    } catch {
      // Fallback if clipboard permission denied
    }
  };

  // Handle URL change
  const handleUrlChange = (val: string) => {
    setInputUrl(val);
    const resolved = resolveImageUrl(val);
    setImageUrl(resolved);
    setPreviewError(false);
    setDriveTried(false);
  };

  // Handle Save
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const finalImage = (inputUrl || imageUrl).trim();
      await onSave(finalImage);
      onClose();
    } catch {
      alert('حدث خطأ أثناء حفظ صورة الواجهة');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                تعديل صورة الواجهة الرئيسية (Hero Banner)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                أدخل رابط صورة مباشر أو مسار الصورة من مجلد media (مثل media\images\example.jpg)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Live Preview Card */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              معاينة حية لصورة الواجهة:
            </label>
            <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-950 shadow-inner aspect-[16/9] sm:h-56 w-full flex items-center justify-center">
              <img
                src={resolvedPreview}
                alt="معاينة الواجهة"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!driveTried && driveFallback && driveFallback !== resolvedPreview) {
                    setDriveTried(true);
                  } else {
                    setPreviewError(true);
                  }
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 right-3 left-3 text-white pointer-events-none">
                <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold text-[10px]">
                  معاينة مباشرة
                </span>
                <p className="text-sm font-bold truncate mt-1">منصة الشريعة والابتكار الرقمي</p>
              </div>

              {previewError && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-4 text-center text-rose-400 text-xs">
                  <AlertCircle className="w-8 h-8 mb-2" />
                  <p className="font-bold">تعذر تحميل الصورة من المسار المحدد</p>
                  <p className="text-slate-400 text-[10px] mt-1">تأكد من أن رابط Google Drive متاح للجميع (Anyone with link) أو وجود الصورة في media/images/</p>
                </div>
              )}
            </div>
          </div>

          {/* Input Method 1: URL or Local Media Path */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-amber-500" />
                <span>1. رابط Google Drive أو رابط مباشر أو مسار media:</span>
              </label>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                  {sourceBadge.label}
                </span>
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-bold text-[11px] transition-colors cursor-pointer border border-amber-500/20"
                  title="لصق الرابط من الحافظة"
                >
                  <span>لصق</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  disabled={!(inputUrl || imageUrl).trim()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-40"
                  title="نسخ الرابط الحالي"
                >
                  {copiedUrl ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedUrl ? 'تم النسخ' : 'نسخ'}</span>
                </button>
              </div>
            </div>

            <input
              type="text"
              value={inputUrl}
              onChange={e => handleUrlChange(e.target.value)}
              placeholder="مثال: https://drive.google.com/file/d/.../view أو media\images\example.jpg"
              dir="ltr"
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-left font-mono"
            />

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>مسارات مقترحة وسريعة:</span>
              <button
                type="button"
                onClick={() => handleUrlChange('media\\images\\example.jpg')}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-amber-700 dark:text-amber-300 hover:border-amber-400 cursor-pointer"
              >
                media\images\example.jpg
              </button>
              <button
                type="button"
                onClick={() => handleUrlChange('media/images/subjects/quran-ai.jpg')}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-amber-700 dark:text-amber-300 hover:border-amber-400 cursor-pointer"
              >
                media/images/subjects/quran-ai.jpg
              </button>
            </div>
          </div>

          {/* Input Method 3: Presets Gallery */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>3. أو اختيار من الصور المقترحة الأكاديمية:</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PRESET_HERO_IMAGES.map(preset => {
                const isSelected = imageUrl === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setImageUrl(preset.url);
                      setInputUrl(preset.url);
                      setPreviewError(false);
                    }}
                    className={`relative rounded-xl overflow-hidden border-2 text-right transition-all group ${
                      isSelected
                        ? 'border-amber-500 ring-2 ring-amber-400 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 hover:border-amber-300'
                    }`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-slate-950">
                      <img
                        src={preset.url}
                        alt={preset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-2 bg-slate-900/90 text-white text-[10px] font-semibold truncate flex items-center justify-between">
                      <span className="truncate">{preset.title}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setImageUrl('');
                setInputUrl('');
                setPreviewError(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استعادة الصورة الافتراضية</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'جاري الحفظ السحابي...' : 'حفظ وتطبيق الصورة'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
