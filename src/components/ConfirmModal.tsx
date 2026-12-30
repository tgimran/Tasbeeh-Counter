import React, {useEffect} from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="animate-fade-slide-up w-full max-w-md rounded-3xl border border-[#064E3B]/15 bg-[#FFFFFF] p-6 shadow-2xl dark:border-[#D8B66A]/22 dark:bg-[#0D1713]"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="confirm-modal-title"
          className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]"
        >
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
          {description}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#064E3B]/15 px-5 py-2 text-sm font-medium text-[#0D1F18] transition-colors hover:bg-[#064E3B]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] dark:border-[#D8B66A]/20 dark:text-[#F5F5F0] dark:hover:bg-[#D8B66A]/10"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
              destructive
                ? 'bg-red-700 text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500'
                : 'btn-gold-metallic'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
