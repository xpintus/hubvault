import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface NDRToastProps {
  message: string | null;
  onClose: () => void;
  duration?: number;
}

export const NDRToast: React.FC<NDRToastProps> = ({ message, onClose, duration = 4000 }) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-neutral-900 text-white shadow-2xl border border-neutral-700/50">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
        <span className="text-xs font-bold">{message}</span>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-neutral-800 transition"
        >
          <X className="h-4 w-4 text-neutral-400 hover:text-white" />
        </button>
      </div>
    </div>
  );
};
