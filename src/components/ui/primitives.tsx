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
  primary: 'bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-[#F5F3FF] hover:from-[#9F7AEA] hover:to-[#7C3AED] hover:shadow-glow focus:ring-[#22D3EE]/40 border border-white/15',
  secondary: 'bg-white/[0.08] text-[#F5F3FF] hover:bg-white/[0.14] focus:ring-[#22D3EE]/35 border border-white/15 backdrop-blur-md',
  outline: 'border border-white/15 bg-white/[0.04] text-[#F5F3FF] hover:border-[#8B5CF6]/60 hover:bg-white/[0.09] focus:ring-[#22D3EE]/30',
  ghost: 'text-[#C0B8E0] hover:bg-white/[0.08] hover:text-[#F5F3FF] focus:ring-[#22D3EE]/30',
  danger: 'bg-[#F87171]/90 text-[#170F35] font-semibold hover:bg-[#F87171] focus:ring-[#F87171]/40 border border-[#F87171]/40',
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
    slate: 'bg-white/[0.08] text-[#C0B8E0] ring-white/15',
    green: 'bg-[#34D399]/15 text-[#34D399] ring-[#34D399]/35',
    red: 'bg-[#F87171]/15 text-[#F87171] ring-[#F87171]/35',
    amber: 'bg-[#FBBF24]/15 text-[#FBBF24] ring-[#FBBF24]/35',
    blue: 'bg-[#22D3EE]/15 text-[#22D3EE] ring-[#22D3EE]/35',
    yellow: 'bg-[#FBBF24]/15 text-[#FBBF24] ring-[#FBBF24]/35',
    violet: 'bg-[#8B5CF6]/20 text-[#C4B5FD] ring-[#8B5CF6]/40',
    pink: 'bg-[#F472B6]/15 text-[#F472B6] ring-[#F472B6]/35',
  };
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium ring-1 ring-inset', colors[color] || colors.slate, className)}>
      {children}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={clsx('inline-block rounded-full border-2 border-[#22D3EE] border-t-transparent animate-spin', className || 'h-5 w-5')} />;
}

export function FullPageSpinner({ message }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#170F35] relative overflow-hidden">
      <div className="aurora-bg">
        <div className="aurora-blob aurora-blob-violet" />
        <div className="aurora-blob aurora-blob-cyan" />
      </div>
      <div className="relative z-10 flex flex-col items-center gap-3 glass-panel px-8 py-6">
        <Spinner className="h-7 w-7" />
        {message && <p className="text-sm text-[#C0B8E0] font-medium">{message}</p>}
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
          <label htmlFor={inputId} className="block text-sm font-medium text-[#F5F3FF] mb-1.5">
            {label}
          </label>
        )}
        <input ref={ref} id={inputId} className={clsx('input-base', error && 'border-[#F87171]/70 focus:border-[#F87171] focus:ring-[#F87171]/20', className)} {...rest} />
        {error ? <p className="mt-1.5 text-xs text-[#F87171] font-medium">{error}</p> : hint ? <p className="mt-1.5 text-xs text-[#C0B8E0]">{hint}</p> : null}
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
          <label htmlFor={selectId} className="block text-sm font-medium text-[#F5F3FF] mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={clsx('input-base appearance-none bg-no-repeat pr-9', error && 'border-[#F87171]/70', className)}
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23C0B8E0' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
            backgroundPosition: 'right 0.7rem center',
            backgroundSize: '1rem',
          }}
          {...rest}
        >
          {children}
        </select>
        {error && <p className="mt-1.5 text-xs text-[#F87171] font-medium">{error}</p>}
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
          <label htmlFor={taId} className="block text-sm font-medium text-[#F5F3FF] mb-1.5">
            {label}
          </label>
        )}
        <textarea ref={ref} id={taId} className={clsx('input-base resize-none', error && 'border-[#F87171]/70', className)} {...rest} />
        {error && <p className="mt-1.5 text-xs text-[#F87171] font-medium">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
      {icon && <div className="mb-3.5 rounded-2xl bg-white/[0.07] p-3.5 text-[#22D3EE] border border-white/15 backdrop-blur-md">{icon}</div>}
      <p className="text-sm font-semibold text-[#F5F3FF]">{title}</p>
      {message && <p className="mt-1 text-sm text-[#C0B8E0] max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
