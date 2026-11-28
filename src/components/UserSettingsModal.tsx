import React from 'react';
import { X, Settings, SlidersHorizontal, LayoutTemplate } from 'lucide-react';
import { PlatformSettingsCards } from './PlatformSettingsCards';
import { PlatformUiSettings } from '../types';

interface UserSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  canManagePlatform?: boolean;
  onOpenPlatformComponentsControl?: () => void;
  onSaveGlobalDefaults?: (settings: PlatformUiSettings) => Promise<void>;
  isSavingDefaults?: boolean;
}

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  isOpen,
  onClose,
  canManagePlatform = false,
  onOpenPlatformComponentsControl,
  onSaveGlobalDefaults,
  isSavingDefaults = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm animate-in fade-in"
      dir="rtl"
    >
      <div className="w-full max-w-5xl max-h-[92vh] bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>إعدادات المنصة وبطاقات التحكم</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تخصيص الخطوط، المقاس، مؤثرات النقر والتصفح الصوتية، وخلفية القراءة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canManagePlatform && onOpenPlatformComponentsControl && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPlatformComponentsControl();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 text-amber-300 dark:text-slate-950 font-bold text-xs cursor-pointer transition-colors"
              >
                <LayoutTemplate className="w-4 h-4" />
                <span>التحكم الكامل بمكونات المنصة</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <PlatformSettingsCards
            canSaveDefaults={canManagePlatform}
            isSavingDefaults={isSavingDefaults}
            onSaveGlobalDefaults={onSaveGlobalDefaults}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5 text-amber-500" />
            <span>يتم حفظ تفضيلاتك الشخصية تلقائياً على جهازك</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer transition-colors"
          >
            إغلاق وحفظ
          </button>
        </div>
      </div>
    </div>
  );
};
