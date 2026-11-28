import React, { useState } from 'react';
import {
  X,
  Download,
  ExternalLink,
  Copy,
  Check,
  Cloud,
  Layers,
  FileArchive,
  ShieldCheck,
  Info,
  CheckCircle2,
  Database
} from 'lucide-react';

interface DeploymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeploymentModal: React.FC<DeploymentModalProps> = ({ isOpen, onClose }) => {
  const [copiedDeploy, setCopiedDeploy] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState<'deploy' | 'source' | null>(null);

  if (!isOpen) return null;

  const deployUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/download-deployment-package` : '/api/download-deployment-package';
  const sourceUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/download-source-package` : '/api/download-source-package';
  const repoUrl = 'https://github.com/bweb-master/digital-innovation';

  const copyToClipboard = (text: string, type: 'deploy' | 'source') => {
    try {
      navigator.clipboard.writeText(text);
      if (type === 'deploy') {
        setCopiedDeploy(true);
        setTimeout(() => setCopiedDeploy(false), 2500);
      } else {
        setCopiedSource(true);
        setTimeout(() => setCopiedSource(false), 2500);
      }
    } catch {}
  };

  const triggerSafeDownload = (endpoint: string, _filename: string, type: 'deploy' | 'source') => {
    setDownloadStarted(type);
    setTimeout(() => setDownloadStarted(null), 3500);

    try {
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = endpoint;
      document.body.appendChild(iframe);
      setTimeout(() => {
        try { document.body.removeChild(iframe); } catch {}
      }, 20000);
    } catch {
      window.open(endpoint, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                النشر عبر GitHub و Cloudflare Pages + قاعدة بيانات D1
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تحميل كود المصدر للرفع على GitHub، أو الحزمة الجاهزة للاستضافة المباشرة
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">

          {downloadStarted && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {downloadStarted === 'deploy'
                  ? 'تم بدء تنزيل حزمة النشر الجاهزة (sharia-digital-platform-deploy.zip) في جهازك بنجاح!'
                  : 'تم بدء تنزيل حزمة كود المصدر الكاملة (sharia-digital-platform-source-code.zip) في جهازك بنجاح!'}
              </span>
            </div>
          )}

          {/* GitHub + Cloudflare D1 Persistence Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2 font-bold text-amber-800 dark:text-amber-300">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-500 shrink-0" />
                <span>قاعدة البيانات السحابية المستقلة: Cloudflare D1 + GitHub</span>
              </div>
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] underline flex items-center gap-1 font-mono"
              >
                <span>bweb-master/digital-innovation</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
              تعمل المنصة الآن بدون Firebase نهائياً؛ حيث تتضمن مجلد <code className="font-mono text-amber-700 dark:text-amber-400">functions/api/</code> وملف <code className="font-mono text-amber-700 dark:text-amber-400">schema.sql</code> للكتابة والتخزين الدائم في <strong>Cloudflare D1</strong> مع نسخ احتياطي تلقائي قبل كل تعديل.
            </p>
          </div>

          {/* Download Packages 2 Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Package 1: Full Editable Source Code (Recommended for GitHub + D1) */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-950/20 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-emerald-500" />
                    <span>حزمة الكود المصدري (لـ GitHub)</span>
                  </h4>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 font-mono px-2 py-0.5 rounded-md font-bold">
                    موصى به لـ D1
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  المشروع الكامل شاملاً <code className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">functions/</code> و <code className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">schema.sql</code> و <code className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">wrangler.toml</code> جاهزاً للرفع إلى مستودع GitHub والربط مع Cloudflare Pages + D1.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => triggerSafeDownload('/api/download-source-package', 'sharia-digital-platform-source-code.zip', 'source')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل كود المصدر لـ GitHub (ZIP)</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(sourceUrl, 'source')}
                    className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedSource ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSource ? 'تم نسخ الرابط المباشر' : 'نسخ رابط التحميل المباشر'}</span>
                  </button>
                  <a
                    href="/api/download-source-package"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
                    title="فتح الرابط في تبويب مستقل"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Package 2: Standalone Ready Deployment Package */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-amber-500/50 bg-amber-500/5 dark:bg-amber-950/20 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileArchive className="w-4 h-4 text-amber-500" />
                    <span>حزمة التشغيل الثابتة (Offline)</span>
                  </h4>
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-mono px-2 py-0.5 rounded-md font-bold">
                    dist ZIP
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  نسخة مبنية للتصفح المحلي السريع بدون إنترنت عبر <code className="text-amber-600 dark:text-amber-400 font-mono text-[11px]">node serve.js</code> مع كامل ملفات الوسائط والمقررات.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => triggerSafeDownload('/api/download-deployment-package', 'sharia-digital-platform-deploy.zip', 'deploy')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل الحزمة الثابتة (ZIP)</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(deployUrl, 'deploy')}
                    className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedDeploy ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedDeploy ? 'تم نسخ الرابط المباشر' : 'نسخ رابط التحميل المباشر'}</span>
                  </button>
                  <a
                    href="/api/download-deployment-package"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
                    title="فتح الرابط في تبويب مستقل"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Step-by-Step Guide for GitHub + Cloudflare Pages + D1 */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                <Cloud className="w-4 h-4 text-amber-500" />
                <span>خطوات ربط مستودع GitHub مع Cloudflare Pages وقاعدة D1:</span>
              </span>
              <a
                href="https://dash.cloudflare.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-amber-600 dark:text-amber-400 font-bold hover:underline flex items-center gap-1"
              >
                <span>فتح لوحة Cloudflare</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 list-decimal list-inside leading-relaxed">
              <li>حمّل <strong>«حزمة الكود المصدري لـ GitHub»</strong> وارفعها إلى مستودعك <code className="font-mono text-amber-700 dark:text-amber-300">bweb-master/digital-innovation</code>.</li>
              <li>في Cloudflare: <strong>Workers & Pages &rarr; Create &rarr; Pages &rarr; Connect to Git</strong> واختر المستودع (أمر البناء: <code className="font-mono">npm run build</code>، المجلد: <code className="font-mono">dist</code>).</li>
              <li>أنشئ قاعدة بيانات <strong>D1 SQL Database</strong> واربطها في <strong>Settings &rarr; Bindings</strong> باسم المتغير <code className="font-mono font-bold text-emerald-700 dark:text-emerald-300">DB</code> ثم أعد النشر ليبدأ الحفظ الدائم فوراً!</li>
            </ol>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span>اقرأ ملف README-CLOUDFLARE-GITHUB.md داخل الحزمة للتفاصيل الكاملة.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-300 transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
