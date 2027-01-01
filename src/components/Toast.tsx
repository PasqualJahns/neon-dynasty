import React from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast, type ToastType } from '../hooks/useToast';

const TOAST_STYLES: Record<ToastType, { border: string; text: string; icon: React.ReactNode }> = {
  success: {
    border: 'border-emerald-500/70 bg-emerald-950/90',
    text: 'text-emerald-200',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
  },
  error: {
    border: 'border-rose-500/70 bg-rose-950/90',
    text: 'text-rose-200',
    icon: <XCircle className="w-4 h-4 text-rose-400 shrink-0" />,
  },
  warning: {
    border: 'border-amber-500/70 bg-amber-950/90',
    text: 'text-amber-200',
    icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
  },
  info: {
    border: 'border-cyan-500/70 bg-slate-950/95',
    text: 'text-cyan-200',
    icon: <Info className="w-4 h-4 text-cyan-400 shrink-0" />,
  },
};

/**
 * Zeigt alle aktiven Toasts rechts unten an (über allen Modals).
 * Jeder Toast verschwindet automatisch nach seiner Dauer oder per Klick auf X.
 */
export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type];
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 shadow-lg backdrop-blur-md text-sm ${style.border} ${style.text}`}
          >
            {style.icon}
            <span className="flex-1 break-words">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="opacity-70 hover:opacity-100 transition"
              aria-label="Meldung schließen"
              title="Schließen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};