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
      <div className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm animate-fade-in" onClick={closable ? onClose : undefined} />
      <div
        className={`relative w-[calc(100vw-1rem)] sm:w-full ${sizes[size]} max-h-[90vh] flex flex-col animate-scale-in overflow-hidden rounded-[16px] border border-white shadow-dropdown`}
        style={{
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] bg-white/80 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">{title}</h2>
            {subtitle && <p className="text-sm text-[#52525B] mt-0.5">{subtitle}</p>}
          </div>
          {closable && (
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#52525B] transition duration-200 hover:border-[#E4E4E7] hover:bg-[#F5F7FB] hover:text-[#0A0A0A] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 flex-1 space-y-4 text-[#0A0A0A]">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#E4E4E7] bg-[#F5F7FB]/90 px-4 py-3 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
