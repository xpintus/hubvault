import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/auth';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export interface LoginFormProps {
  idPrefix?: string;
  autoFocusEmail?: boolean;
  onSuccess: () => void;
  onError?: () => void;
  onForgotClick?: () => void;
  stagger?: boolean;
}

export default function LoginForm({
  idPrefix = '',
  autoFocusEmail = false,
  onSuccess,
  onError,
  onForgotClick,
  stagger = false,
}: LoginFormProps) {
  const { signIn } = useAuth();
  const toast = useToast();
  const emailRef = useRef<HTMLInputElement>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signInForm, setSignInForm] = useState({ email: '', password: '' });

  useEffect(() => {
    if (!autoFocusEmail) return;
    const id = window.setTimeout(() => emailRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [autoFocusEmail]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    const { error } = await signIn(signInForm.email.trim(), signInForm.password);
    if (error) {
      setAuthError(error);
      onError?.();
      toast.error(error);
      setLoading(false);
    } else {
      setLoading(false);
      onSuccess();
    }
  };

  const inputClass =
    'login-input w-full h-12 min-h-[48px] rounded-xl border border-[#D4D4D8] bg-white pl-11 pr-4 text-[16px] text-[#0A0A0A] placeholder:text-[#52525B] outline-none transition-all duration-200 hover:border-[#A1A1AA] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25';

  const emailId = idPrefix ? `${idPrefix}-email` : 'email';
  const passwordId = idPrefix ? `${idPrefix}-password` : 'password';

  return (
    <>
      {authError && (
        <div
          role="alert"
          className="login-error-slide mb-4 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] font-medium"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSignIn} className="space-y-4">
        <div
          className={`login-field ${stagger ? 'login-stagger' : ''}`}
          style={stagger ? { animationDelay: '240ms' } : undefined}
        >
          <label
            htmlFor={emailId}
            className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
            <input
              ref={emailRef}
              id={emailId}
              type="email"
              name="email"
              value={signInForm.email}
              onChange={(e) => {
                setSignInForm({ ...signInForm, email: e.target.value });
                if (authError) setAuthError(null);
              }}
              placeholder="you@company.com"
              required
              autoComplete="email"
              className={inputClass}
            />
          </div>
        </div>

        <div
          className={`login-field ${stagger ? 'login-stagger' : ''}`}
          style={stagger ? { animationDelay: '320ms' } : undefined}
        >
          <label
            htmlFor={passwordId}
            className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
            <input
              id={passwordId}
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={signInForm.password}
              onChange={(e) => {
                setSignInForm({ ...signInForm, password: e.target.value });
                if (authError) setAuthError(null);
              }}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-[#52525B] hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/[0.06] transition-colors"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>

        <div
          className={`${stagger ? 'login-stagger' : ''} flex justify-end`}
          style={stagger ? { animationDelay: '400ms' } : undefined}
        >
          <Link
            to="/forgot-password"
            onClick={onForgotClick}
            className="text-sm font-medium text-[#1D4ED8] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={stagger ? { animationDelay: '480ms' } : undefined}
          className={`${stagger ? 'login-stagger' : ''} login-btn-shine hv-cta-glow w-full h-12 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[16px] font-semibold transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:ring-offset-2`}
        >
          {loading && (
            <span className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
          )}
          <span>Sign In</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </>
  );
}
