import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  User,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type Mode = 'signin' | 'signup';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  const [signInForm, setSignInForm] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [signUpErrors, setSignUpErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string }>({});

  const triggerShake = () => setShakeCount((c) => c + 1);

  const validateSignUp = (): boolean => {
    const e: typeof signUpErrors = {};
    if (!signUpForm.name.trim()) e.name = 'Name is required';
    else if (signUpForm.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!signUpForm.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpForm.email.trim())) e.email = 'Please enter a valid email address';
    if (!signUpForm.password) e.password = 'Password is required';
    else if (signUpForm.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!signUpForm.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (signUpForm.confirmPassword !== signUpForm.password) e.confirmPassword = 'Passwords do not match';
    setSignUpErrors(e);
    if (Object.keys(e).length > 0) {
      triggerShake();
      return false;
    }
    return true;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    const { error } = await signIn(signInForm.email.trim(), signInForm.password);
    if (error) {
      setAuthError(error);
      triggerShake();
      toast.error(error);
      setLoading(false);
    } else {
      navigate('/dashboard');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!validateSignUp()) return;
    setLoading(true);
    const { error } = await signUp(signUpForm.name.trim(), signUpForm.email.trim(), signUpForm.password);
    if (error) {
      setAuthError(error);
      triggerShake();
      toast.error(error);
      setLoading(false);
    } else {
      toast.success('Account created successfully. Welcome to HubVault.');
      navigate('/dashboard');
    }
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setSignUpErrors({});
    setAuthError(null);
  };

  const inputClass =
    'login-input w-full h-12 min-h-[48px] rounded-xl border border-[#D4D4D8] bg-white pl-11 pr-4 text-[16px] text-[#0A0A0A] placeholder:text-[#52525B] outline-none transition-all duration-200 hover:border-[#A1A1AA] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25';

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-12 bg-[#0A0A0A]">
      {/* Black background with slow-moving soft blue/white blurred blobs & faint drifting grid */}
      <div className="login-bg-blobs" aria-hidden="true">
        <div className="login-grid-layer" />
        <div className="login-blob login-blob-blue" />
        <div className="login-blob login-blob-white" />
        <div className="login-blob login-blob-blue-sm" />
      </div>

      {/* Back to Home link */}
      <Link
        to="/"
        className="relative z-10 sm:fixed sm:top-5 sm:left-5 self-start mb-4 sm:mb-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors duration-200 backdrop-blur-md"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      {/* Traveling blue border light wrapper */}
      <div
        key={shakeCount > 0 ? `shake-${shakeCount}` : 'initial'}
        className={`login-card-shell relative z-10 w-full max-w-[420px] shadow-2xl ${
          shakeCount > 0 ? 'login-card-shake' : 'login-card-enter'
        }`}
      >
        {/* Centered White Glass Card */}
        <div
          className="relative z-10 w-full rounded-[20px] p-9"
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
          }}
        >
          {/* Centered Logo & Brand + Existing Heading (staggered 80ms entrance) */}
          <div className="flex flex-col items-center text-center mb-6">
            <Link
              to="/"
              className="login-stagger flex flex-col items-center gap-2.5 group"
              style={{ animationDelay: '0ms' }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A0A0A] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Wallet className="h-6 w-6" strokeWidth={2.2} />
              </div>
              <span className="text-xl font-bold tracking-tight text-[#0A0A0A]">HubVault</span>
            </Link>

            <h2
              className="login-stagger mt-4 text-xl font-bold text-[#0A0A0A] tracking-tight"
              style={{ animationDelay: '80ms' }}
            >
              {mode === 'signin' ? 'Sign in to HubVault' : 'Create your account'}
            </h2>
            <p
              className="login-stagger text-sm text-[#3F3F46] mt-1"
              style={{ animationDelay: '160ms' }}
            >
              {mode === 'signin'
                ? 'Enter your credentials to access your hub workspace.'
                : 'Start managing collections free — no credit card needed.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div
            className="login-stagger flex gap-1 p-1 rounded-xl bg-[#0A0A0A]/[0.06] border border-[#E4E4E7] mb-5"
            style={{ animationDelay: '240ms' }}
          >
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`flex-1 flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                mode === 'signin'
                  ? 'bg-[#0A0A0A] text-white shadow-sm'
                  : 'text-[#3F3F46] hover:text-[#0A0A0A]'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                mode === 'signup'
                  ? 'bg-[#0A0A0A] text-white shadow-sm'
                  : 'text-[#3F3F46] hover:text-[#0A0A0A]'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Create Account
            </button>
          </div>

          {/* Clear inline error alert (slides in) */}
          {authError && (
            <div
              role="alert"
              className="login-error-slide mb-4 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] font-medium"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="login-field login-stagger" style={{ animationDelay: '320ms' }}>
                <label htmlFor="email" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Email
                </label>
                <div className="relative">
                  <Mail className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="email"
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

              <div className="login-field login-stagger" style={{ animationDelay: '400ms' }}>
                <label htmlFor="password" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Password
                </label>
                <div className="relative">
                  <Lock className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="password"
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

              <div className="login-stagger flex justify-end" style={{ animationDelay: '480ms' }}>
                <Link to="/forgot-password" className="text-sm font-medium text-[#1D4ED8] hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ animationDelay: '560ms' }}
                className="login-stagger login-btn-shine w-full h-12 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[16px] font-semibold transition-all duration-200 shadow-sm hover:shadow-glow active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:ring-offset-2"
              >
                {loading && (
                  <span className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                <span>Sign In</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="login-field login-stagger" style={{ animationDelay: '320ms' }}>
                <label htmlFor="name" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Full Name
                </label>
                <div className="relative">
                  <User className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={signUpForm.name}
                    onChange={(e) => {
                      setSignUpForm({ ...signUpForm, name: e.target.value });
                      if (signUpErrors.name) setSignUpErrors({ ...signUpErrors, name: undefined });
                    }}
                    placeholder="Your full name"
                    required
                    autoComplete="name"
                    className={`${inputClass} ${signUpErrors.name ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20' : ''}`}
                  />
                </div>
                {signUpErrors.name && (
                  <p className="login-error-slide mt-1.5 text-xs font-medium text-[#DC2626]">{signUpErrors.name}</p>
                )}
              </div>

              <div className="login-field login-stagger" style={{ animationDelay: '400ms' }}>
                <label htmlFor="signup-email" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Email
                </label>
                <div className="relative">
                  <Mail className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    value={signUpForm.email}
                    onChange={(e) => {
                      setSignUpForm({ ...signUpForm, email: e.target.value });
                      if (signUpErrors.email) setSignUpErrors({ ...signUpErrors, email: undefined });
                    }}
                    placeholder="you@company.com"
                    required
                    autoComplete="email"
                    className={`${inputClass} ${signUpErrors.email ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20' : ''}`}
                  />
                </div>
                {signUpErrors.email && (
                  <p className="login-error-slide mt-1.5 text-xs font-medium text-[#DC2626]">{signUpErrors.email}</p>
                )}
              </div>

              <div className="login-field login-stagger" style={{ animationDelay: '480ms' }}>
                <label htmlFor="signup-password" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Password
                </label>
                <div className="relative">
                  <Lock className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={signUpForm.password}
                    onChange={(e) => {
                      setSignUpForm({ ...signUpForm, password: e.target.value });
                      if (signUpErrors.password) setSignUpErrors({ ...signUpErrors, password: undefined });
                    }}
                    placeholder="At least 6 characters"
                    required
                    autoComplete="new-password"
                    className={`${inputClass} pr-12 ${signUpErrors.password ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20' : ''}`}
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
                {signUpErrors.password && (
                  <p className="login-error-slide mt-1.5 text-xs font-medium text-[#DC2626]">{signUpErrors.password}</p>
                )}
              </div>

              <div className="login-field login-stagger" style={{ animationDelay: '560ms' }}>
                <label htmlFor="confirmPassword" className="login-field-label block text-sm font-medium text-[#3F3F46] mb-1.5 transition-colors duration-200">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="login-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#52525B] transition-colors duration-200" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={signUpForm.confirmPassword}
                    onChange={(e) => {
                      setSignUpForm({ ...signUpForm, confirmPassword: e.target.value });
                      if (signUpErrors.confirmPassword) setSignUpErrors({ ...signUpErrors, confirmPassword: undefined });
                    }}
                    placeholder="Re-enter password"
                    required
                    autoComplete="new-password"
                    className={`${inputClass} pr-12 ${signUpErrors.confirmPassword ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-[#52525B] hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/[0.06] transition-colors"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                  </button>
                </div>
                {signUpErrors.confirmPassword && (
                  <p className="login-error-slide mt-1.5 text-xs font-medium text-[#DC2626]">{signUpErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ animationDelay: '640ms' }}
                className="login-stagger login-btn-shine w-full h-12 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[16px] font-semibold transition-all duration-200 shadow-sm hover:shadow-glow active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:ring-offset-2"
              >
                {loading && (
                  <span className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                <span>Create Free Account</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>

              <p className="login-stagger text-center text-xs text-[#3F3F46]" style={{ animationDelay: '720ms' }}>
                By continuing, you agree to our{' '}
                <Link to="/terms" className="font-medium text-[#1D4ED8] hover:underline">Terms</Link>
                {' '}and{' '}
                <Link to="/privacy" className="font-medium text-[#1D4ED8] hover:underline">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
