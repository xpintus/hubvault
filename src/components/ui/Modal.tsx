import { X } from 'lucide-react';
import { ReactNode, useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closable?: boolean;
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', closable = true }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closable) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose, closable]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-[#0D0722]/65 backdrop-blur-sm animate-fade-in" onClick={closable ? onClose : undefined} />
      <div
        className={`relative w-[calc(100vw-1rem)] sm:w-full ${sizes[size]} max-h-[90vh] flex flex-col animate-scale-in overflow-hidden rounded-[20px] border border-white/[0.16] shadow-dropdown`}
        style={{
          background: 'var(--modal-surface)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.12] bg-white/[0.03] px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#F5F3FF]">{title}</h2>
            {subtitle && <p className="text-xs sm:text-sm text-[#C0B8E0] mt-0.5">{subtitle}</p>}
          </div>
          {closable && (
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#C0B8E0] transition duration-200 hover:border-white/25 hover:bg-white/[0.12] hover:text-[#F5F3FF] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 flex-1 space-y-4 text-[#F5F3FF]">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2.5 border-t border-white/[0.12] bg-white/[0.03] px-4 py-3 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
