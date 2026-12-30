import React from 'react';
import {AlertCircle, CheckCircle2, Info} from 'lucide-react';
import {ToastMessage} from '../types/tasbeeh';

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({toasts}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-[110] flex max-w-sm flex-col gap-2 lg:bottom-6 lg:right-6"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning'
              ? AlertCircle
              : Info;
        return (
          <div
            key={toast.id}
            className="animate-fade-slide-up flex items-center gap-2.5 rounded-2xl border border-[#D8B66A]/35 bg-[#0B1F18]/94 px-4 py-3 text-sm font-medium text-[#F5F5F0] shadow-2xl backdrop-blur-md"
          >
            <Icon className="h-4 w-4 shrink-0 text-[#D8B66A]" />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
