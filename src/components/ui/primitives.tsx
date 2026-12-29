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
  primary: 'bg-[#101D36] text-white hover:bg-[#172B4D] focus:ring-[#315B9A]/30 shadow-sm',
  secondary: 'bg-[#F2F5FA] text-[#101D36] hover:bg-[#E8EEF7] focus:ring-[#315B9A]/25 border border-[#E5EAF1]',
  outline: 'border border-[#E5EAF1] bg-white text-[#172033] hover:border-[#B8C4D4] hover:bg-[#F5F7FA] focus:ring-[#315B9A]/20',
  ghost: 'text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#101D36] focus:ring-[#315B9A]/20',
  danger: 'bg-[#DC4545] text-white hover:bg-[#BA3030] focus:ring-[#DC4545]/30 shadow-sm',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 min-h-[2rem]',
  md: 'px-4 py-2 text-sm gap-2 min-h-[2.5rem]',
  lg: 'px-5 py-2.5 text-sm gap-2 min-h-[2.75rem]',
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
    slate: 'bg-[#F5F7FA] text-[#475569] ring-[#E5EAF1]',
    green: 'bg-[#ECFAF4] text-[#118255] ring-[#A3E7CB]',
    red: 'bg-[#FDEFEF] text-[#BA3030] ring-[#F5B6B6]',
    amber: 'bg-[#FEF7EC] text-[#A46616] ring-[#F9D59E]',
    blue: 'bg-[#F2F5FA] text-[#172B4D] ring-[#CDDAEE]',
    yellow: 'bg-[#FEF7EC] text-[#A46616] ring-[#F9D59E]',
  };
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset', colors[color] || colors.slate, className)}>
      {children}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={clsx('inline-block rounded-full border-2 border-[#101D36] border-t-transparent animate-spin', className || 'h-5 w-5')} />;
}

export function FullPageSpinner({ message }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F5F7FA]">
      <Spinner className="h-7 w-7" />
      {message && <p className="text-sm text-[#64748B] font-medium">{message}</p>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton', className)} />;
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-9 w-9 rounded-lg" />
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
          <label htmlFor={inputId} className="block text-sm font-medium text-[#172033] mb-1.5">
            {label}
          </label>
        )}
        <input ref={ref} id={inputId} className={clsx('input-base', error && 'border-[#DC4545] focus:border-[#DC4545] focus:ring-[#DC4545]/15', className)} {...rest} />
        {error ? <p className="mt-1.5 text-xs text-[#DC4545] font-medium">{error}</p> : hint ? <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p> : null}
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
          <label htmlFor={selectId} className="block text-sm font-medium text-[#172033] mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={clsx('input-base appearance-none bg-no-repeat pr-9', error && 'border-[#DC4545]', className)}
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
            backgroundPosition: 'right 0.65rem center',
            backgroundSize: '1rem',
          }}
          {...rest}
        >
          {children}
        </select>
        {error && <p className="mt-1.5 text-xs text-[#DC4545] font-medium">{error}</p>}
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
          <label htmlFor={taId} className="block text-sm font-medium text-[#172033] mb-1.5">
            {label}
          </label>
        )}
        <textarea ref={ref} id={taId} className={clsx('input-base resize-none', error && 'border-[#DC4545]', className)} {...rest} />
        {error && <p className="mt-1.5 text-xs text-[#DC4545] font-medium">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
      {icon && <div className="mb-3.5 rounded-xl bg-[#F2F5FA] p-3.5 text-[#172B4D] border border-[#E5EAF1]">{icon}</div>}
      <p className="text-sm font-semibold text-[#172033]">{title}</p>
      {message && <p className="mt-1 text-sm text-[#64748B] max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
