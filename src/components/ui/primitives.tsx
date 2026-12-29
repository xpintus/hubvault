import { clsx } from 'clsx';
import { ButtonHTMLAttributes, forwardRef, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus:ring-[#2563EB]/30 shadow-sm hover:shadow-glow',
  secondary: 'bg-[#0A0A0A] text-white hover:bg-[#27272A] focus:ring-[#0A0A0A]/25 shadow-sm',
  outline: 'border border-[#D4D4D8] bg-white/80 text-[#0A0A0A] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] focus:ring-[#2563EB]/25 backdrop-blur-sm',
  ghost: 'text-[#52525B] hover:bg-[#0A0A0A]/[0.06] hover:text-[#0A0A0A] focus:ring-[#2563EB]/20',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] focus:ring-[#DC2626]/30 shadow-sm',
};

const sizes: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-xs gap-1.5 min-h-[2.25rem]',
  md: 'px-4 py-2.5 text-sm gap-2 min-h-[2.75rem]',
  lg: 'px-5 py-3 text-sm gap-2 min-h-[3rem]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }, ref) => (
    <button
      ref={ref}
      className={clsx('btn', variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : (
        icon
      )}
      {children}
    </button>
  )
);
Button.displayName = 'Button';

export function Card({ className, children, hover = false, ...rest }: { className?: string; children: ReactNode; hover?: boolean } & HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(hover ? 'card-hover' : 'card', className)} {...rest}>{children}</div>;
}

export function Badge({ children, color = 'slate', className }: { children: ReactNode; color?: string; className?: string }) {
  const colors: Record<string, string> = {
    slate: 'bg-[#F1F5F9] text-[var(--text-label)] ring-[#E4E4E7]',
    green: 'bg-[#16A34A]/10 text-[var(--status-success-text)] ring-[#16A34A]/25',
    red: 'bg-[#DC2626]/10 text-[var(--status-danger)] ring-[#DC2626]/25',
    amber: 'bg-[#B45309]/10 text-[var(--status-warning)] ring-[#B45309]/25',
    blue: 'bg-[#2563EB]/10 text-[var(--link-color)] ring-[#2563EB]/25',
    yellow: 'bg-[#B45309]/10 text-[var(--status-warning)] ring-[#B45309]/25',
  };
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap', colors[color] || colors.slate, className)}>
      {children}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={clsx('inline-block rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin', className || 'h-5 w-5')} />;
}

export function FullPageSpinner({ message }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F5F7FB] relative overflow-hidden">
      <div className="bg-blue-blobs" aria-hidden="true">
        <div className="blue-blob blue-blob-1" />
        <div className="blue-blob blue-blob-2" />
      </div>
      <div className="relative z-10 glass-card flex flex-col items-center gap-3 px-8 py-6">
        <Spinner className="h-7 w-7" />
        {message && <p className="text-sm text-[#52525B] font-medium">{message}</p>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton', className)} />;
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-10 w-10 rounded-xl" />
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-7 w-32" />
      {lines > 3 && <Skeleton className="h-3 w-20" />}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...rest }, ref) => {
    const inputId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[#0A0A0A] mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx('input-base', error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20', className)}
          {...rest}
        />
        {error ? (
          <p className="mt-1.5 text-xs text-[#DC2626] font-medium">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-[#52525B]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, id, children, ...rest }, ref) => {
    const selectId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-[#0A0A0A] mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={clsx('input-base appearance-none bg-no-repeat pr-9', error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20', className)}
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2352525B' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
            backgroundPosition: 'right 0.75rem center',
            backgroundSize: '1rem',
          }}
          {...rest}
        >
          {children}
        </select>
        {error && <p className="mt-1.5 text-xs text-[#DC2626] font-medium">{error}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...rest }, ref) => {
    const taId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={taId} className="block text-sm font-medium text-[#0A0A0A] mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={taId}
          className={clsx('input-base resize-none', error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20', className)}
          {...rest}
        />
        {error && <p className="mt-1.5 text-xs text-[#DC2626] font-medium">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
      {icon && (
        <div className="mb-3.5 rounded-2xl bg-[#2563EB]/10 p-3.5 text-[#2563EB] border border-[#2563EB]/15">
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-[#0A0A0A]">{title}</p>
      {message && <p className="mt-1 text-sm text-[#52525B] max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
