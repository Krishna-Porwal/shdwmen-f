'use client';

import { useStore } from '@/store';

export default function Toast() {
  const toasts = useStore((state) => state.toasts);
  const removeToast = useStore((state) => state.removeToast);

  return (
    <div className="fixed bottom-8 right-8 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`bg-black text-white px-6 py-3 rounded-base text-sm font-bold letter-spacing-[0.02em] animate-slideIn flex items-center gap-3 pointer-events-auto border-l-[3px] ${
            toast.type === 'success'
              ? 'border-l-success'
              : toast.type === 'error'
                ? 'border-l-danger'
                : 'border-l-accent'
          }`}
        >
          {toast.message}
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-2 text-white/50 hover:text-white"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
