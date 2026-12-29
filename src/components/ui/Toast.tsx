import { AlertTriangle,CheckCircle2,Info,X,XCircle } from 'lucide-react';
import { createContext,ReactNode,useCallback,useContext,useState } from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const styles = {
  success: 'border-[#16A34A]/30 bg-white/95 text-[#0A0A0A]',
  error: 'border-[#DC2626]/30 bg-white/95 text-[#0A0A0A]',
  warning: 'border-[#B45309]/30 bg-white/95 text-[#0A0A0A]',
  info: 'border-[#2563EB]/30 bg-white/95 text-[#0A0A0A]',
};

const iconColors = {
  success: 'text-[#16A34A] bg-[#16A34A]/10',
  error: 'text-[#DC2626] bg-[#DC2626]/10',
  warning: 'text-[#B45309] bg-[#B45309]/10',
  info: 'text-[#2563EB] bg-[#2563EB]/10',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, type, message }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const value: ToastContextValue = {
    toast,
    success: (m) => toast(m, 'success'),
    error: (m) => toast(m, 'error'),
    warning: (m) => toast(m, 'warning'),
    info: (m) => toast(m, 'info'),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-[16px] border px-4 py-3 shadow-dropdown backdrop-blur-xl animate-slide-up ${styles[t.type]}`}
            >
              <div className={`shrink-0 rounded-lg p-1.5 ${iconColors[t.type]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-sm font-medium flex-1 leading-snug pt-0.5 text-[#0A0A0A]">{t.message}</p>
              <button onClick={() => remove(t.id)} className="shrink-0 text-[#52525B] hover:text-[#0A0A0A] transition pt-0.5">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
