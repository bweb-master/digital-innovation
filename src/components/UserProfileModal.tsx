import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  User as UserIcon, 
  Mail, 
  Phone, 
  ShieldCheck, 
  GraduationCap, 
  Save, 
  LogOut, 
  CheckCircle2, 
  AlertCircle,
  FileText
} from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, updateUserProfile, logout, isAdmin } = useAuth();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [gender, setGender] = useState<'ذكر' | 'أنثى'>(user?.gender || 'ذكر');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setFeedback({ text: 'يرجى إدخال الاسم الشخصي والعائلي', type: 'error' });
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender,
        phone: phone.trim(),
        bio: bio.trim()
      });

      if (res.success) {
        setFeedback({ text: 'تم حفظ وتحديث معلوماتك بنجاح ✅', type: 'success' });
        setTimeout(() => {
          setFeedback(null);
          onClose();
        }, 1500);
      } else {
        setFeedback({ text: res.message || 'تعذر حفظ البيانات', type: 'error' });
      }
    } catch {
      setFeedback({ text: 'حدث خطأ أثناء الاتصال', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-stone-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-100 bg-stone-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-sm shadow-sm">
              {user.firstName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">الملف الشخصي ومعلوماتي</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-800 border border-amber-500/30">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          
          {feedback && (
            <div className={`p-3 rounded-2xl flex items-center gap-2 font-semibold ${
              feedback.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Academic Role & ID Badge */}
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700">
              <GraduationCap className="w-4 h-4 text-amber-600" />
              <span>الرقم الأكاديمي / الهوية:</span>
            </div>
            <span className="font-mono font-bold text-amber-800">
              {user.studentId || (isAdmin ? 'ADMIN-CHARIAA-01' : 'MASTER-SDI-2026')}
            </span>
          </div>

          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">الاسم الشخصي *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">الاسم العائلي *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Email (Readonly) & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">البريد الإلكتروني المعتمد</label>
              <div className="relative">
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full p-2.5 pr-8 rounded-xl border border-stone-200 bg-stone-100 text-slate-600 font-mono cursor-not-allowed"
                />
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">الجنس</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700">رقم الهاتف / الواتساب للتواصل الأكاديمي</label>
            <div className="relative">
              <input
                type="tel"
                placeholder="+212 6..."
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full p-2.5 pr-8 rounded-xl border border-stone-200 bg-white text-slate-900 focus:outline-none focus:border-amber-500 font-mono text-left"
                dir="ltr"
              />
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Bio / Research Interest */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700">الموضوع البحثي أو نبذة أكاديمية مختصرة</label>
            <textarea
              rows={2}
              placeholder="مثال: باحث(ة) في ماستر الشريعة والابتكار الرقمي، مهتم(ة) بمقاصد الشريعة والذكاء الاصطناعي..."
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-slate-900 focus:outline-none focus:border-amber-500 leading-relaxed"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-stone-200 text-slate-700 hover:bg-stone-100 font-semibold transition-colors cursor-pointer"
              >
                إلغاء
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
