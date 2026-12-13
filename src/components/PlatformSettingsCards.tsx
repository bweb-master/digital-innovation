import React from 'react';
import {
  Type,
  Volume2,
  VolumeX,
  Palette,
  RotateCcw,
  Sparkles,
  Check,
  SlidersHorizontal,
  Save,
  BookOpenCheck,
  Gauge,
  AlignJustify,
} from 'lucide-react';
import { usePlatformSettings } from '../context/PlatformSettingsContext';
import {
  PlatformFontFamily,
  PlatformReadingTheme,
  PlatformSoundStyle,
  PlatformUiSettings,
} from '../types';

interface PlatformSettingsCardsProps {
  canSaveDefaults?: boolean;
  isSavingDefaults?: boolean;
  onSaveGlobalDefaults?: (settings: PlatformUiSettings) => Promise<void>;
}

const FONT_OPTIONS: {
  id: PlatformFontFamily;
  label: string;
  desc: string;
  sampleStyle: React.CSSProperties;
}[] = [
  {
    id: 'Cairo',
    label: 'خط القاهرة (Cairo)',
    desc: 'حديث، متوازن ومثالي للشاشات والواجهات الأكاديمية',
    sampleStyle: { fontFamily: "'Cairo', sans-serif" },
  },
  {
    id: 'Amiri',
    label: 'الخط الأميري (Amiri)',
    desc: 'خط نسخي تراثي أصيل للنصوص الشرعية والأبحاث',
    sampleStyle: { fontFamily: "'Amiri', serif" },
  },
  {
    id: 'Tajawal',
    label: 'خط تجوال (Tajawal)',
    desc: 'واضح ومريح للعين في القراءة السريعة والملخصات',
    sampleStyle: { fontFamily: "'Tajawal', sans-serif" },
  },
  {
    id: 'Readex Pro',
    label: 'خط ريدكس (Readex Pro)',
    desc: 'هندسي معاصر ممتاز للجداول والبيانات التقنية',
    sampleStyle: { fontFamily: "'Readex Pro', sans-serif" },
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'خط النسخ (Noto Naskh)',
    desc: 'كلاسيكي رصين واضح الحروف والتشكيل',
    sampleStyle: { fontFamily: "'Noto Naskh Arabic', serif" },
  },
];

const SOUND_STYLES: { id: PlatformSoundStyle; label: string; desc: string }[] = [
  { id: 'chime', label: 'رنين ناعم', desc: 'نغمة بلورية هادئة' },
  { id: 'wood', label: 'نقرة خشبية', desc: 'إحساس تفاعلي دافئ' },
  { id: 'pop', label: 'نبضة رقمية', desc: 'صوت خفيف وسريع' },
];

const READING_THEMES: {
  id: PlatformReadingTheme;
  label: string;
  bgPreview: string;
  desc: string;
}[] = [
  {
    id: 'warm',
    label: 'الورق الدافئ (الافتراضي)',
    bgPreview: '#faf8f5',
    desc: 'مريح للعين وموازن للإضاءة',
  },
  {
    id: 'parchment',
    label: 'المخطوطة التراثية',
    bgPreview: '#f4ecd8',
    desc: 'لون هادئ للقراءة المطولة',
  },
  {
    id: 'crisp',
    label: 'الأبيض النقي',
    bgPreview: '#ffffff',
    desc: 'تباين عالٍ وصفاء تام',
  },
];

export const PlatformSettingsCards: React.FC<PlatformSettingsCardsProps> = ({
  canSaveDefaults = false,
  isSavingDefaults = false,
  onSaveGlobalDefaults,
}) => {
  const { settings, updateSettings, resetSettings, testSound } = usePlatformSettings();

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-l from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              بطاقات التحكم في تجربة القراءة والتفاعل
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              خصص نوع الخط وحجمه، التباعد، المؤثرات الصوتية عند النقر والتصفح، ومظهر القراءة فوراً.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSaveDefaults && onSaveGlobalDefaults && (
            <button
              type="button"
              onClick={() => onSaveGlobalDefaults(settings)}
              disabled={isSavingDefaults}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm cursor-pointer disabled:opacity-50 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingDefaults ? 'جاري الاعتماد...' : 'اعتماد هذه الإعدادات افتراضياً للجميع'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>
        </div>
      </div>

      {/* 4 Control Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Font Family Control */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Type className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  بطاقة نوع الخط العربي
                </h4>
                <p className="text-[11px] text-slate-500">اختر الخط الأنسب للقراءة والأبحاث</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-amber-600 dark:text-amber-400">
              {settings.fontFamily}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {FONT_OPTIONS.map(font => {
              const active = settings.fontFamily === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => updateSettings({ fontFamily: font.id })}
                  className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:border-amber-400/60 bg-slate-50/50 dark:bg-slate-800/30'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p
                      style={font.sampleStyle}
                      className="text-sm font-bold text-slate-900 dark:text-white truncate"
                    >
                      {font.label} — بسم الله الرحمن الرحيم
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {font.desc}
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'border border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card 2: Font Size & Line Spacing */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    بطاقة حجم الخط وتباعد الأسطر
                  </h4>
                  <p className="text-[11px] text-slate-500">تحكم فوري في حجم النصوص والقراءة</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 font-mono text-xs font-bold">
                {settings.fontSizePx}px
              </span>
            </div>

            {/* Size slider & A- / A+ buttons */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ fontSizePx: Math.max(13, Number((settings.fontSizePx - 0.5).toFixed(1))) })
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  A- تصغير
                </button>
                <input
                  type="range"
                  min={13}
                  max={22}
                  step={0.5}
                  value={settings.fontSizePx}
                  onChange={e => updateSettings({ fontSizePx: parseFloat(e.target.value) })}
                  className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ fontSizePx: Math.min(22, Number((settings.fontSizePx + 0.5).toFixed(1))) })
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  A+ تكبير
                </button>
              </div>

              {/* Quick size presets */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { label: 'مدمج', val: 14.5 },
                  { label: 'قياسي', val: 16.5 },
                  { label: 'مريح', val: 18 },
                  { label: 'كبير', val: 20 },
                ].map(p => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => updateSettings({ fontSizePx: p.val })}
                    className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                      Math.abs(settings.fontSizePx - p.val) < 0.3
                        ? 'border-amber-500 bg-amber-500 text-slate-950'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Line Height Presets */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                تباعد الأسطر في المحاضرات:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'مضغوط (1.5)', val: 1.5 },
                  { label: 'متوازن (1.75)', val: 1.75 },
                  { label: 'واسع (2.0)', val: 2.0 },
                ].map(lh => (
                  <button
                    key={lh.val}
                    type="button"
                    onClick={() => updateSettings({ lineHeight: lh.val })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                      Math.abs(settings.lineHeight - lh.val) < 0.1
                        ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-sky-400/50'
                    }`}
                  >
                    {lh.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Text Preview */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mb-1">
              معاينة حية للنص:
            </p>
            <p
              style={{
                fontFamily: FONT_OPTIONS.find(f => f.id === settings.fontFamily)?.sampleStyle.fontFamily,
                fontSize: `${settings.fontSizePx}px`,
                lineHeight: settings.lineHeight,
              }}
              className="text-slate-800 dark:text-slate-200"
            >
              إنّ الجمع بين أصالة المقاصد الشرعية وأدوات الابتكار الرقمي يفتح آفاقاً رحبة لخدمة البحث العلمي الرصين.
            </p>
          </div>
        </div>

        {/* Card 3: Media & Interaction Settings (Audio Speed + Sound Control) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                {settings.clickSoundEnabled || settings.navigationSoundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  بطاقة إعدادات الوسائط والتفاعل
                </h4>
                <p className="text-[11px] text-slate-500">
                  سرعة تشغيل الصوتيات الافتراضية والمؤثرات التفاعلية
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => testSound()}
              className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer"
            >
              تجربة الصوت
            </button>
          </div>

          {/* Default Audio Playback Speed */}
          <div className="p-3.5 rounded-xl border border-amber-500/25 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-amber-500" />
                <span>سرعة التشغيل الافتراضية للصوتيات</span>
              </label>
              <span className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-300" dir="ltr">
                {settings.defaultAudioSpeed || 1}x
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              تُحفظ تلقائياً في تفضيلات الزائر والطالب وتُطبَّق عند فتح المحاضرات الصوتية.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1" dir="ltr">
              {([1, 1.25, 1.5] as const).map(spd => {
                const active = (settings.defaultAudioSpeed || 1) === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => updateSettings({ defaultAudioSpeed: spd })}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">صوت النقر على الأزرار</p>
                <p className="text-[11px] text-slate-500">إصدار نغمة خفيفة عند الضغط على أي زر أو رابط</p>
              </div>
              <input
                type="checkbox"
                checked={settings.clickSoundEnabled}
                onChange={e => updateSettings({ clickSoundEnabled: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">صوت التصفح والانتقال</p>
                <p className="text-[11px] text-slate-500">نغمة انتقال لطيفة عند التنقل بين المواد والدروس</p>
              </div>
              <input
                type="checkbox"
                checked={settings.navigationSoundEnabled}
                onChange={e => updateSettings({ navigationSoundEnabled: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Sound Style */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              نمط الصوت التفاعلي:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SOUND_STYLES.map(st => {
                const active = settings.soundStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      updateSettings({ soundStyle: st.id });
                      testSound(st.id);
                    }}
                    className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold">{st.label}</p>
                    <p className="text-[10px] text-slate-500">{st.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sound Volume */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300">مستوى الصوت</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={settings.soundVolume}
              onChange={e => updateSettings({ soundVolume: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>

        {/* Card 4: Reading Theme & Visual Effects */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  بطاقة الخلفية والتأثيرات البصرية
                </h4>
                <p className="text-[11px] text-slate-500">مظهر صفحات القراءة والحركات الانتقالية</p>
              </div>
            </div>
          </div>

          {/* Reading Theme */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              خلفية القراءة (الوضع الفاتح):
            </label>
            <div className="grid grid-cols-3 gap-2">
              {READING_THEMES.map(theme => {
                const active = settings.readingTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateSettings({ readingTheme: theme.id })}
                    className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer space-y-1.5 ${
                      active
                        ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-amber-400/50'
                    }`}
                  >
                    <div
                      className="w-full h-6 rounded-lg border border-slate-300"
                      style={{ backgroundColor: theme.bgPreview }}
                    />
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                      {theme.label}
                    </p>
                    <p className="text-[10px] text-slate-500 leading-tight">{theme.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Toggles */}
          <div className="space-y-2 pt-1">
            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                إظهار الزخرفة الهندسية الإسلامية في الخلفية
              </span>
              <input
                type="checkbox"
                checked={settings.showIslamicPattern}
                onChange={e => updateSettings({ showIslamicPattern: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                تفعيل الحركات والانتقالات السلسة
              </span>
              <input
                type="checkbox"
                checked={settings.animationsEnabled}
                onChange={e => updateSettings({ animationsEnabled: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                التمرير السلس داخل الصفحات (Smooth Scroll)
              </span>
              <input
                type="checkbox"
                checked={settings.smoothScroll}
                onChange={e => updateSettings({ smoothScroll: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Card 5: Sharia Text Formatting Card */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  بطاقة تنسيق النصوص الشرعية
                </h4>
                <p className="text-[11px] text-slate-500">
                  ضبط محاذاة البحوث الشرعية، إبراز الآيات والأحاديث والقواعد الفقهية، وتباعد الفقرات
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <AlignJustify className="w-3.5 h-3.5" />
              <span>مطبق على كافة الدروس والمحاور</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  المحاذاة الكاملة للفقرات (Justify)
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  ضبط حواف الأسطر يميناً ويساراً في البحوث والمحاور النصية لتبدو كالمطبوعات الأكاديمية.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.justifyText !== false}
                onChange={e => updateSettings({ justifyText: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer mt-1 shrink-0"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  إبراز النصوص الشرعية والقواعد الفقهية
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  تمييز الآيات القرآنية والأحاديث النبوية والقواعد الفقهية بإطار ولون خاص عن الشرح التحليلي والتقني.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.highlightShariaTexts !== false}
                onChange={e => updateSettings({ highlightShariaTexts: e.target.checked })}
                className="w-4 h-4 accent-amber-500 cursor-pointer mt-1 shrink-0"
              />
            </label>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">تباعد الفقرات</p>
                <p className="text-[11px] text-slate-500">الفراغ الفاصل بين الفقرات (مستقل عن تباعد الأسطر)</p>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'compact', label: 'متقارب' },
                  { id: 'balanced', label: 'متوسط' },
                  { id: 'wide', label: 'موسع' },
                ].map(ps => {
                  const active = (settings.paragraphSpacing || 'balanced') === ps.id;
                  return (
                    <button
                      key={ps.id}
                      type="button"
                      onClick={() =>
                        updateSettings({
                          paragraphSpacing: ps.id as 'compact' | 'balanced' | 'wide',
                        })
                      }
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-500 text-slate-950'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                      }`}
                    >
                      {ps.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
