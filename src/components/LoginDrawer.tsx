import LoginForm from '@/components/LoginForm';
import { Wallet, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ALLOWED_INTERNAL_REDIRECTS = new Set(['/dashboard', '/dues', '/reports']);

export function getSafeInternalRedirect(target?: string | null): string {
  if (!target) return '/dashboard';
  if (!target.startsWith('/') || target.startsWith('//')) return '/dashboard';
  return ALLOWED_INTERNAL_REDIRECTS.has(target) ? target : '/dashboard';
}

interface LoginDrawerProps {
  open: boolean;
  redirectTo: string;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function LoginDrawer({ open, redirectTo, onClose }: LoginDrawerProps) {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    if (open) {
      lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setRendered(true);
      setClosing(false);
      setShakeCount(0);
      document.body.style.overflow = 'hidden';
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
      document.body.style.overflow = '';
      lastFocusedRef.current?.focus();
    }, reduced ? 0 : 200);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (!rendered) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !panelRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !panelRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [rendered, onClose]);

  if (!rendered) return null;

  const safeTarget = getSafeInternalRedirect(redirectTo);

  const handleSuccess = () => {
    onClose();
    navigate(safeTarget);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-drawer-title"
    >
      {/* Blurred Backdrop */}
      <div
        className={`absolute inset-0 bg-[#0A0A0A]/55 backdrop-blur-sm transition-opacity duration-200 ${
          closing ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right Slide-in Glass Panel (full screen on mobile) */}
      <div
        ref={panelRef}
        className={`relative z-10 flex h-[100dvh] w-full sm:max-w-[420px] flex-col border-l border-white/80 shadow-2xl overflow-y-auto ${
          closing ? 'hv-drawer-exit' : 'hv-drawer-enter'
        }`}
        style={{
          background: 'rgba(255, 255, 255, 0.90)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E4E4E7]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A0A0A] text-white">
              <Wallet className="h-4.5 w-4.5 h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#0A0A0A]">HubVault</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login panel"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#52525B] hover:bg-[#0A0A0A]/[0.06] hover:text-[#0A0A0A] transition-colors active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          key={shakeCount > 0 ? `drawer-shake-${shakeCount}` : 'drawer-steady'}
          className={`flex-1 flex flex-col justify-center px-6 py-8 sm:px-8 ${
            shakeCount > 0 ? 'login-card-shake' : ''
          }`}
        >
          <div className="mb-6">
            <h2 id="login-drawer-title" className="text-2xl font-bold tracking-tight text-[#0A0A0A]">
              Sign in to HubVault
            </h2>
            <p className="mt-1.5 text-sm text-[#3F3F46]">
              Enter your credentials to open{' '}
              <span className="font-semibold text-[#0A0A0A]">
                {safeTarget === '/dues'
                  ? 'Pending dues'
                  : safeTarget === '/reports'
                    ? 'Hub reports'
                    : 'your dashboard'}
              </span>
              .
            </p>
          </div>

          <LoginForm
            idPrefix="drawer"
            autoFocusEmail={open}
            onSuccess={handleSuccess}
            onError={() => setShakeCount((c) => c + 1)}
            onForgotClick={onClose}
          />

          <div className="mt-6 pt-5 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B]">
            <Link
              to="/login"
              onClick={onClose}
              className="font-medium text-[#1D4ED8] hover:underline"
            >
              Open full login page
            </Link>
            <span>
              New here?{' '}
              <Link
                to="/signup"
                onClick={onClose}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                Create account
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
