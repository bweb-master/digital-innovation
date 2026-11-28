import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  X,
  Lock,
  Mail,
  CheckCircle2,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register' | 'reset';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login'
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'reset' | 'setup-admin'>(initialMode);
  const { login, register, resetPassword, bootstrapAdmin, checkAdminNeedsSetup } = useAuth();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState<'ذكر' | 'أنثى'>('ذكر');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEmailBlur = async () => {
    if (mode === 'login' && email.trim().includes('@')) {
      const needs = await checkAdminNeedsSetup(email);
      if (needs) {
        setMode('setup-admin');
        setError(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === 'setup-admin') {
        if (password.length < 6) {
          setError('يجب أن تكون كلمة المرور 6 أحرف على الأقل');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('كلمتا المرور غير متطابقتين');
          setLoading(false);
          return;
        }
        const res = await bootstrapAdmin(email, password, confirmPassword);
        if (res.success) {
          setSuccess(res.message);
          setTimeout(() => {
            onClose();
          }, 1200);
        } else {
          setError(res.message);
        }
      } else if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          setSuccess(res.message || 'تم تسجيل الدخول بنجاح! جاري تحويلك...');
          setTimeout(() => {
            onClose();
          }, 1200);
        } else if (res.needsAdminSetup) {
          setMode('setup-admin');
          setPassword('');
          setConfirmPassword('');
          setError('هذه أول مرة تسجل فيها الدخول بهذا الحساب؛ يرجى تعيين كلمة المرور التأسيسية للمشرف أدناه.');
        } else {
          setError(res.message);
        }
      } else if (mode === 'register') {
        if (password !== confirmPassword) {
          setError('كلمتا المرور غير متطابقتين');
          setLoading(false);
          return;
        }
        const res = await register({
          firstName,
          lastName,
          gender,
          email,
          password
        });
        if (res.success) {
          setSuccess(res.message || 'تم إنشاء الحساب بنجاح!');
          setTimeout(() => {
            onClose();
          }, 1400);
        } else {
          setError(res.message);
        }
      } else if (mode === 'reset') {
        const res = await resetPassword(email);
        setSuccess(res.message || 'تم إرسال طلب استرجاع كلمة المرور بنجاح');
        setTimeout(() => {
          onClose();
        }, 2200);
      }
    } catch {
      setError('حدث خطأ أثناء معالجة الطلب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl space-y-6">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Brand Lockup */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-serif-islamic text-2xl font-bold flex items-center justify-center mx-auto shadow-md">
            {mode === 'setup-admin' ? <ShieldCheck className="w-6 h-6" /> : 'ش'}
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {mode === 'login' && 'تسجيل الدخول إلى المنصة'}
            {mode === 'register' && 'إنشاء حساب طالب باحث جديد'}
            {mode === 'reset' && 'استرجاع كلمة المرور'}
            {mode === 'setup-admin' && 'إعداد كلمة المرور التأسيسية للمشرف'}
          </h3>
          <p className="text-xs text-slate-500">
            ماستر الشريعة والابتكار الرقمي - كلية الشريعة والقانون أيت ملول
          </p>
        </div>

        {/* Setup Admin Info Notice */}
        {mode === 'setup-admin' && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
            سيتم تشفير كلمة المرور التأسيسية وحفظها مباشرة في قاعدة بيانات Cloudflare D1 / الخادم لحماية حساب الإشراف العام.
          </div>
        )}

        {/* Error Notice */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success screen */}
        {success ? (
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border-2 border-emerald-500/40 shadow-lg">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {mode === 'login' ? 'تم تسجيل الدخول بنجاح!' : mode === 'setup-admin' ? 'تم تفعيل حساب المشرف!' : mode === 'register' ? 'تم إنشاء الحساب بنجاح!' : 'تم إرسال الطلب!'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs mx-auto leading-relaxed">
                {success}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>جاري الإغلاق تلقائياً...</span>
            </div>
          </div>
        ) : (
          <>
            {/* Main Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الاسم الشخصي *</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الاسم العائلي *</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">الجنس *</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGender('ذكر')}
                        className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                          gender === 'ذكر'
                            ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        ذكر
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('أنثى')}
                        className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                          gender === 'أنثى'
                            ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        أنثى
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">البريد الإلكتروني الأكاديمي *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute top-3 right-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onBlur={handleEmailBlur}
                    className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {mode === 'setup-admin' ? 'كلمة المرور الجديدة (6 أحرف على الأقل) *' : 'كلمة المرور *'}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('reset')}
                        className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline"
                      >
                        نسيت كلمة المرور؟
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-3 right-3" />
                    <input
                      type="password"
                      required
                      minLength={mode === 'setup-admin' || mode === 'register' ? 6 : undefined}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              {(mode === 'register' || mode === 'setup-admin') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">تأكيد كلمة المرور *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-3 right-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? 'جاري المعالجة...'
                  : mode === 'login'
                  ? 'دخول'
                  : mode === 'setup-admin'
                  ? 'حفظ كلمة المرور والدخول'
                  : mode === 'register'
                  ? 'إنشاء حساب جديد'
                  : 'إرسال طلب الاسترجاع'}
              </button>
            </form>

            {/* Mode Switcher Footer */}
            <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              {mode === 'login' ? (
                <p>
                  ليس لديك حساب بعد؟{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(null); }}
                    className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                  >
                    إنشاء حساب جديد
                  </button>
                </p>
              ) : (
                <p>
                  لديك حساب بالفعل؟{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(null); }}
                    className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                  >
                    تسجيل الدخول
                  </button>
                </p>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
};
