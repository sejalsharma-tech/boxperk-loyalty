import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  type: 'success' | 'error';
  title: string;
  message: string;
}

interface ToastBannerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toasts, onDismiss }) => {
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      onDismiss(toasts[0].id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toasts, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-2xl p-4 shadow-2xl border backdrop-blur-md animate-fade-up flex items-start gap-3 ${
            t.type === 'success'
              ? 'bg-aubergine/95 border-brand-yellow/40 text-white'
              : 'bg-red-950/95 border-red-400/40 text-white'
          }`}
        >
          {t.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-brand-yellow shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-xs">
            <div className="font-extrabold text-sm text-brand-yellow">{t.title}</div>
            <div className="text-white/90 mt-0.5 leading-relaxed">{t.message}</div>
          </div>
          <button
            onClick={() => onDismiss(t.id)}
            className="text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
