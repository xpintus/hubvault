import { Button, Input } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/auth';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  RotateCcw,
  Scale,
  ShieldCheck,
  User,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const HIGHLIGHTS = [
  { icon: Scale, label: 'Cash & Online Reconciliation', desc: 'Track COD, UPI, and bank transfers separately.' },
  { icon: RotateCcw, label: 'Dues & Recovery Control', desc: 'Manage rider shortages and FIFO recoveries.' },
  { icon: Building2, label: 'Multi-Hub Management', desc: 'Role-scoped views across all branches.' },
  { icon: BarChart3, label: 'Closing Reports & Analytics', desc: 'One-click Excel and PDF exports.' },
];

type Mode = 'signin' | 'signup';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [signInForm, setSignInForm] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [signUpErrors, setSignUpErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string }>({});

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
    return Object.keys(e).length === 0;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(signInForm.email.trim(), signInForm.password);
    if (error) {
      toast.error(error);
      setLoading(false);
    } else {
      navigate('/dashboard');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignUp()) return;
    setLoading(true);
    const { error } = await signUp(signUpForm.name.trim(), signUpForm.email.trim(), signUpForm.password);
    if (error) {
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
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Left Navy Brand Panel */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between bg-[#101D36] text-white p-12 border-r border-[#172B4D]">
        <Link to="/" className="flex items-center gap-2.5 w-fit">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#315B9A] text-white">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight">HubVault</p>
            <p className="text-[11px] text-white/60">Collection Reconciliation Suite</p>
          </div>
        </Link>

        <div className="max-w-md space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A2B9DC] mb-2">100% Free Platform</p>
            <h1 className="text-3xl font-bold tracking-tight leading-tight">
              Complete collection reconciliation for logistics hubs.
            </h1>
            <p className="mt-3 text-sm text-white/70 leading-relaxed">
              Manage daily cash handovers, online payments, COD reconciliation, deposits, and rider dues in one clean
              workspace.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {HIGHLIGHTS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3 rounded-lg bg-[#172B4D] border border-white/10 p-3.5">
                <Icon className="h-4 w-4 text-[#A2B9DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="text-xs text-white/65 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs text-white/60">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" /> Secure Auth</span>
          <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#A2B9DC]" /> Role-Based Access</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" /> Free Forever</span>
        </div>
      </div>

      {/* Right White Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#F5F7FA] relative">
        <Link
          to="/"
          className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#101D36] hover:bg-[#F5F7FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="w-full max-w-md rounded-xl border border-[#E5EAF1] bg-white p-7 sm:p-8 shadow-card">
          <Link to="/" className="flex items-center gap-2.5 mb-6 lg:hidden w-fit">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#101D36] text-white">
              <Wallet className="h-4 w-4" />
            </div>
            <span className="text-base font-bold text-[#101D36]">HubVault</span>
          </Link>

          <div className="flex gap-1 p-1 rounded-lg bg-[#F5F7FA] border border-[#E5EAF1] mb-6">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                mode === 'signin' ? 'bg-[#101D36] text-white' : 'text-[#64748B] hover:text-[#101D36]'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                mode === 'signup' ? 'bg-[#101D36] text-white' : 'text-[#64748B] hover:text-[#101D36]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Account
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#101D36] tracking-tight">
              {mode === 'signin' ? 'Sign in to HubVault' : 'Create your account'}
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              {mode === 'signin'
                ? 'Enter your credentials to access your hub workspace.'
                : 'Start managing collections free — no credit card needed.'}
            </p>
          </div>

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <Input
                label="Email"
                type="email"
                name="email"
                value={signInForm.email}
                onChange={(e) => setSignInForm({ ...signInForm, email: e.target.value })}
                placeholder="you@company.com"
                required
                autoComplete="email"
              />
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={signInForm.password}
                  onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-[34px] text-[#64748B] hover:text-[#101D36]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs font-medium text-[#315B9A] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={loading}>
                Sign In
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="relative">
                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  value={signUpForm.name}
                  onChange={(e) => {
                    setSignUpForm({ ...signUpForm, name: e.target.value });
                    if (signUpErrors.name) setSignUpErrors({ ...signUpErrors, name: undefined });
                  }}
                  placeholder="Your full name"
                  error={signUpErrors.name}
                  required
                  className="pr-10"
                />
                <User className="absolute right-3 top-[34px] h-4 w-4 text-[#94A3B8]" />
              </div>
              <Input
                label="Email"
                type="email"
                name="email"
                value={signUpForm.email}
                onChange={(e) => {
                  setSignUpForm({ ...signUpForm, email: e.target.value });
                  if (signUpErrors.email) setSignUpErrors({ ...signUpErrors, email: undefined });
                }}
                placeholder="you@company.com"
                error={signUpErrors.email}
                required
              />
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={signUpForm.password}
                  onChange={(e) => {
                    setSignUpForm({ ...signUpForm, password: e.target.value });
                    if (signUpErrors.password) setSignUpErrors({ ...signUpErrors, password: undefined });
                  }}
                  placeholder="At least 6 characters"
                  error={signUpErrors.password}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-[34px] text-[#64748B] hover:text-[#101D36]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="relative">
                <Input
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={signUpForm.confirmPassword}
                  onChange={(e) => {
                    setSignUpForm({ ...signUpForm, confirmPassword: e.target.value });
                    if (signUpErrors.confirmPassword) setSignUpErrors({ ...signUpErrors, confirmPassword: undefined });
                  }}
                  placeholder="Re-enter password"
                  error={signUpErrors.confirmPassword}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  className="absolute right-3 top-[34px] text-[#64748B] hover:text-[#101D36]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={loading}>
                Create Free Account
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
              <p className="text-center text-xs text-[#64748B]">
                By continuing, you agree to our{' '}
                <Link to="/terms" className="font-medium text-[#315B9A] hover:underline">Terms</Link>
                {' '}and{' '}
                <Link to="/privacy" className="font-medium text-[#315B9A] hover:underline">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
