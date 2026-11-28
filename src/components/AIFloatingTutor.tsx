import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  X, 
  Send, 
  RefreshCw, 
  BookOpen, 
  MessageSquare,
  HelpCircle,
  ShieldCheck,
  Maximize2,
  Minimize2,
  Trash2,
  CheckCircle2
} from 'lucide-react';

interface AIFloatingTutorProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export const AIFloatingTutor: React.FC<AIFloatingTutorProps> = ({
  isOpen,
  onClose,
  onToggle
}) => {
  const { user } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'مرحباً بك! أنا المساعد الأكاديمي الذكي المخصص لطلبة وباحثي ماستر "الشريعة والابتكار الرقمي" بكلية الشريعة والقانون - أيت ملول (جامعة ابن زهر).\n\nيسعدني تقديم الإجابات التأصيلية والأكاديمية الموثقة حول:\n• الفقه المقارن، القواعد الفقهية، ومقاصد الشريعة الإسلامية.\n• مناهج المحدثين، علوم الحديث، وتخريج الأحاديث نقدياً.\n• توظيف خوارزميات الذكاء الاصطناعي، المعالجة الآلية للغة (NLP)، وقواعد البيانات البيانية.\n• الاستشارات المنهجية وإعداد البحوث الأكاديمية والرسائل الجامعية.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const quickPrompts = [
    'كيف يوظف الذكاء الاصطناعي في تمثيل شجرة علوم القرآن؟',
    'ما هي معايير الترجيح بين المذاهب في كتاب بداية المجتهد؟',
    'ما التكييف الفقهي لمسؤولية خوارزميات الذكاء الاصطناعي؟',
    'كيف تساعد قواعد البيانات الرسومية (Graph DB) في فحص أسانيد الحديث؟',
    'ما هي ضوابط الفتوى الرقمية وتطبيقات المعالجة الآلية للنصوص الشرعية؟'
  ];

  const handleSend = async (questionText?: string) => {
    const q = (questionText || input).trim();
    if (!q || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.answer || 'لم يتم استلام إجابة' }]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: 'عذراً، حدث خطأ أثناء الاتصال بالخادم الذكي. يرجى إعادة المحاولة بعد قليل.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        role: 'assistant',
        text: 'تم مسح المحادثة. تفضل بطرح تساؤلك الفقهي أو التقني الجديد.'
      }
    ]);
  };

  return (
    <>
      {/* Large Modal / Fullscreen Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`relative w-full ${isFullscreen ? 'h-full max-w-none rounded-none' : 'max-w-4xl h-[90vh] rounded-3xl'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden transition-all duration-300`}>
            
            {/* Header */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0 border border-amber-500/30">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-white truncate">المساعد الأكاديمي الذكي للماستر</h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    كلية الشريعة والقانون - أيت ملول | جامعة ابن زهر
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
                  title="مسح المحادثة والبدء من جديد"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={isFullscreen ? 'تصغير النافذة' : 'تكبير النافذة كاملة'}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-rose-600 transition-colors cursor-pointer"
                  title="إغلاق النافذة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Prompts Carousel */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex gap-2 overflow-x-auto shrink-0">
              <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 shrink-0 self-center">
                أسئلة شائعة مقترحة:
              </span>
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap hover:border-amber-500 hover:text-amber-700 font-medium transition-colors shadow-xs cursor-pointer shrink-0"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Chat Messages Body (Spacious & Readable) */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 text-sm leading-relaxed">
              {messages.map((m, idx) => (
                <div 
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[92%] sm:max-w-[85%] p-4 rounded-3xl whitespace-pre-wrap leading-relaxed shadow-xs ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-br-none shadow-md shadow-amber-500/10'
                      : 'bg-stone-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-stone-200 dark:border-slate-700 rounded-bl-none text-xs sm:text-sm'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs sm:text-sm flex items-center gap-2.5 animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-600" />
                    <span className="font-bold">جاري التفكير والتأصيل الأكاديمي والتحليل الشرعي الرقمي...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Free Usage Assurance Strip */}
            <div className="px-5 py-1.5 bg-emerald-50/60 dark:bg-emerald-950/20 border-t border-emerald-200/40 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
              <span className="flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                استعمال مجاني وغير محدود لكافة طلبة وأساتذة الماستر
              </span>
              <span className="font-mono text-[10px]">مدعوم بالذكاء الاصطناعي الأكاديمي</span>
            </div>

            {/* Input Bar */}
            <form 
              onSubmit={e => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="اكتب استفسارك الفقهي، الأصولي، أو التقني هنا..."
                className="flex-1 bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 shadow-inner"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold transition-all shadow-md shadow-amber-500/15 flex items-center gap-2 cursor-pointer shrink-0 active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline text-xs font-black">إرسال</span>
              </button>
            </form>

          </div>
        </div>
      )}
    </>
  );
};
