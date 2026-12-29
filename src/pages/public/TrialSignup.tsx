import SEO from '@/components/SEO';
import { useToast } from '@/components/ui/Toast';
import { Button, Card, Input, Select } from '@/components/ui/primitives';
import { supabase, SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const COMPANIES = ['Valmo', 'Amazon', 'Flipkart', 'Shadowfax', 'Delhivery'];
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/manage-user`;

interface RegistrationForm {
  name: string;
  phone: string;
  email: string;
  company: string;
  hub_code: string;
  location: string;
  password: string;
}

const EMPTY_FORM: RegistrationForm = {
  name: '',
  phone: '',
  email: '',
  company: '',
  hub_code: '',
  location: '',
  password: '',
};

export default function TrialSignup() {
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState<RegistrationForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<RegistrationForm>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const validate = (): boolean => {
    const e: Partial<RegistrationForm> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';

    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(phoneDigits)) e.phone = 'Enter a valid 10-digit Indian mobile number';

    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Please enter a valid email address';

    if (!form.company) e.company = 'Please select a company';
    if (!form.hub_code.trim()) e.hub_code = 'Hub code is required';
    if (!form.location.trim()) e.location = 'Location is required';

    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const response = await fetch(`${FUNCTION_URL}?action=create-buyer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.replace(/\D/g, ''),
          email: form.email.trim(),
          company: form.company,
          logistics_company: form.company,
          hub_name: `${form.company} ${form.hub_code.trim()}`,
          hub_code: form.hub_code.trim().toUpperCase(),
          hub_location: form.location.trim(),
          password: form.password,
          plan_type: 'lifetime',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      });
      if (signInError) {
        throw new Error('Account created, but automatic sign-in failed. Please log in manually.');
      }
      toast.success('Your HubVault workspace is ready!');
      setDone(true);
      setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setSaving(false);
    }
  };

  const update = <K extends keyof RegistrationForm>(key: K, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  if (done) {
    return (
      <>
        <SEO title="Account Created" description="Your HubVault account is ready." noindex />
        <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
          <Card className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#15803D]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="text-2xl font-bold text-[#0A0A0A]">Your HubVault Account Is Ready</h1>
            <p className="mt-3 text-sm text-[#52525B] leading-relaxed">
              Your workspace has been created. Redirecting you to the dashboard…
            </p>
            <div className="mt-5 rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] p-4 text-left">
              <p className="text-xs text-[#52525B] mb-1">Your login email</p>
              <p className="text-sm font-semibold text-[#0A0A0A]">{form.email}</p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to="/login" className="flex-1">
                <Button className="w-full" size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                  Go to Login
                </Button>
              </Link>
              <Link to="/" className="flex-1">
                <Button variant="outline" className="w-full" size="lg">
                  Back to Home
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Register HubVault Account"
        description="Register your HubVault hub workspace account."
        path="/trial-signup"
      />
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <Card className="p-7 sm:p-9 bg-white/90">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A0A0A] text-white mb-3">
              <Wallet className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0A0A0A]">Create Your HubVault Account</h1>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Register your hub workspace to manage daily collections and reconciliation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                error={errors.name}
                placeholder="Your full name"
                autoComplete="name"
              />
              <Input
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                error={errors.phone}
                placeholder="10-digit mobile number"
                autoComplete="tel"
              />
            </div>

            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              error={errors.email}
              placeholder="you@company.com"
              autoComplete="email"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Company"
                name="company"
                value={form.company}
                onChange={(e) => update('company', e.target.value)}
                error={errors.company}
              >
                <option value="">Select company…</option>
                {COMPANIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <Input
                label="Hub Code"
                name="hub_code"
                value={form.hub_code}
                onChange={(e) => update('hub_code', e.target.value)}
                error={errors.hub_code}
                placeholder="e.g. DEL01"
              />
            </div>

            <Input
              label="Location"
              name="location"
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              error={errors.location}
              placeholder="City or area"
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                error={errors.password}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-2 top-[34px] flex h-9 w-9 items-center justify-center rounded-lg text-[#52525B] hover:text-[#0A0A0A] hover:bg-[#F5F7FB]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <Button type="submit" size="lg" loading={saving} disabled={saving} className="w-full mt-2">
              Create Account
              {!saving && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-center text-sm text-[#52525B] pt-2">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#1D4ED8] hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </>
  );
}
