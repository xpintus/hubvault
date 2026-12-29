import SEO from '@/components/SEO';
import {
  ArrowRight,
  Banknote,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Database,
  FileSpreadsheet,
  Landmark,
  Layers,
  Lock,
  Package,
  RotateCcw,
  Scale,
  ShieldCheck,
  Smartphone,
  Truck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const OPERATION_TYPES = [
  { icon: Truck, label: 'Courier & Express Hubs' },
  { icon: Package, label: 'Last-Mile Delivery Stations' },
  { icon: Layers, label: '3PL & E-Commerce Fulfillment' },
  { icon: Building2, label: 'Multi-Branch Networks' },
  { icon: Users, label: 'Hub Managers & Cashiers' },
];

const SAMPLE_HUBS = [
  { name: 'Hub A — North', percent: 100, expected: 48200, collected: 48200, status: 'Matched' as const, delayMs: 350 },
  { name: 'Hub B — Central', percent: 100, expected: 62500, collected: 62500, status: 'Matched' as const, delayMs: 650 },
  { name: 'Hub C — East', percent: 78, expected: 39000, collected: 30420, status: 'Due' as const, delayMs: 950 },
  { name: 'Hub D — West', percent: 100, expected: 51800, collected: 51800, status: 'Matched' as const, delayMs: 1250 },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: FileSpreadsheet,
    title: 'Record',
    desc: 'Enter expected COD, physical cash denominations, and online collections daily—or import Excel/CSV sheets with row validation.',
  },
  {
    step: '02',
    icon: Scale,
    title: 'Match',
    desc: 'Compare expected totals against submitted cash and online amounts to catch shortages, excesses, and pending closings immediately.',
  },
  {
    step: '03',
    icon: RotateCcw,
    title: 'Follow Up',
    desc: 'Track rider dues with FIFO recovery history, log CMS deposits, send reminders, and export clean closing reports.',
  },
];

const FAQS = [
  {
    q: 'Is HubVault really free to use?',
    a: 'Yes. HubVault is 100% free with no monthly subscriptions, yearly plans, license keys, or hidden fees.',
  },
  {
    q: 'Can HubVault separate cash and online COD collections?',
    a: 'Yes. Cash collections (including denomination counts) and online payments (UPI, bank transfer, other) are tracked independently so payment-mode mismatches stay visible.',
  },
  {
    q: 'How are rider shortages and dues tracked?',
    a: 'Verified shortages flow into dues management with recovery history, FIFO allocation, and balance tracking so nothing is forgotten across shifts.',
  },
  {
    q: 'Can we manage multiple hubs and role permissions?',
    a: 'Yes. HubVault supports Super Admin, Hub Admin, Supervisor, and Employee roles with hub-level data scoping and audit logging.',
  },
  {
    q: 'Does HubVault support Excel and PDF exports?',
    a: 'Yes. Collection entries, daily closing reports, dues ledgers, DRS analytics, and KhataBook statements can be exported cleanly.',
  },
  {
    q: 'Does it work when hub internet connectivity drops?',
    a: 'Supported collection, collector, dues, recovery, and daily closing submission workflows use local IndexedDB storage with an offline sync queue and conflict resolution.',
  },
];

function formatSampleINR(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function useRevealOnce<T extends HTMLElement>(threshold = 0.16) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function AnimatedDashboardPreview() {
  const reducedMotion = usePrefersReducedMotion();
  const totalExpected = SAMPLE_HUBS.reduce((sum, h) => sum + h.expected, 0);
  const totalCollected = SAMPLE_HUBS.reduce((sum, h) => sum + h.collected, 0);
  const totalMatched = SAMPLE_HUBS.filter((h) => h.status === 'Matched').length;
  const totalPending = totalExpected - totalCollected;

  const [countProgress, setCountProgress] = useState(reducedMotion ? 1 : 0);
  const [filledBars, setFilledBars] = useState<boolean[]>(() => SAMPLE_HUBS.map(() => reducedMotion));
  const [resolvedHubs, setResolvedHubs] = useState<boolean[]>(() => SAMPLE_HUBS.map(() => reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      setCountProgress(1);
      setFilledBars(SAMPLE_HUBS.map(() => true));
      setResolvedHubs(SAMPLE_HUBS.map(() => true));
      return;
    }

    let rafId = 0;
    const start = performance.now() + 260;
    const duration = 1400;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed <= 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const raw = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      setCountProgress(eased);
      if (raw < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const timers: number[] = [];
    SAMPLE_HUBS.forEach((hub, idx) => {
      timers.push(
        window.setTimeout(() => {
          setFilledBars((prev) => prev.map((v, i) => (i === idx ? true : v)));
        }, hub.delayMs)
      );
      timers.push(
        window.setTimeout(() => {
          setResolvedHubs((prev) => prev.map((v, i) => (i === idx ? true : v)));
        }, hub.delayMs + 560)
      );
    });

    return () => {
      cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion]);

  return (
    <div
      className="hv-seq mt-12 lg:mt-14 mx-auto max-w-5xl rounded-2xl border border-white/15 bg-[#111114]/95 shadow-2xl overflow-hidden text-left"
      style={{ animationDelay: '340ms' }}
    >
      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          <span className="ml-2 text-xs font-medium text-[#D4D4D8]">HubVault Workspace Preview</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/45 bg-[#2563EB]/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          Sample Data — Preview Only
        </span>
      </div>

      {/* Preview Body */}
      <div className="p-4 sm:p-6 space-y-5">
        {/* Sample Summary Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
            <p className="text-xs font-medium text-[#D4D4D8]">Sample Collected</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {formatSampleINR(totalCollected * countProgress)}
            </p>
            <p className="mt-0.5 text-xs text-[#D4D4D8]">of {formatSampleINR(totalExpected)} expected</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
            <p className="text-xs font-medium text-[#D4D4D8]">Sample Hubs Matched</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {Math.round(totalMatched * countProgress)} / {SAMPLE_HUBS.length}
            </p>
            <p className="mt-0.5 text-xs text-[#D4D4D8]">Reconciliation check</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
            <p className="text-xs font-medium text-[#D4D4D8]">Sample Balance Due</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {formatSampleINR(totalPending * countProgress)}
            </p>
            <p className="mt-0.5 text-xs text-[#D4D4D8]">Tracked for follow-up</p>
          </div>
        </div>

        {/* Animated Hub Bars */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] divide-y divide-white/10">
          <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#D4D4D8]">
            <span>Sample Hub</span>
            <span>Status</span>
          </div>
          {SAMPLE_HUBS.map((hub, idx) => {
            const filled = filledBars[idx];
            const resolved = resolvedHubs[idx];
            const isMatched = hub.status === 'Matched';
            return (
              <div key={hub.name} className="px-4 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{hub.name}</p>
                    <p className="text-xs text-[#D4D4D8] tabular-nums">
                      {formatSampleINR(hub.collected)} / {formatSampleINR(hub.expected)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-300 ${
                      !resolved
                        ? 'bg-white/10 text-white border border-white/15'
                        : isMatched
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#B45309] text-white'
                    }`}
                  >
                    {!resolved ? (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        Checking…
                      </>
                    ) : isMatched ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Matched
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        Due
                      </>
                    )}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-transform duration-700 ease-out origin-left ${
                      !resolved ? 'bg-[#2563EB]' : isMatched ? 'bg-[#16A34A]' : 'bg-[#B45309]'
                    }`}
                    style={{
                      width: `${hub.percent}%`,
                      transform: filled ? 'scaleX(1)' : 'scaleX(0)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const opsReveal = useRevealOnce<HTMLElement>(0.15);
  const featuresReveal = useRevealOnce<HTMLElement>(0.12);
  const howReveal = useRevealOnce<HTMLElement>(0.18);
  const securityReveal = useRevealOnce<HTMLElement>(0.15);
  const faqReveal = useRevealOnce<HTMLElement>(0.15);

  const softwareSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'HubVault',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: 'https://www.hubvault.in/',
      description:
        'Manage cash collections, online payments, COD reconciliation and rider dues across all your logistics hubs with complete visibility and control.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
      },
    },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <SEO
        title="HubVault — Complete Collection Reconciliation Platform"
        description="Manage cash collections, online payments, COD reconciliation and rider dues across all your logistics hubs with complete visibility and control. 100% free."
        path="/"
        structuredData={softwareSchema}
      />

      {/* 1. BLACK HERO WITH SOFT MOVING BLUE GLOW & ANIMATED PREVIEW */}
      <section className="relative overflow-hidden bg-[#0A0A0A] text-white border-b border-white/10">
        <div className="hv-hero-glow hv-hero-glow-1" aria-hidden="true" />
        <div className="hv-hero-glow hv-hero-glow-2" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-16 lg:pt-24 lg:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div
              className="hv-seq inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white mb-6"
              style={{ animationDelay: '40ms' }}
            >
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              100% Free Enterprise Platform for Logistics Hubs
            </div>

            <h1
              className="hv-seq text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08]"
              style={{ animationDelay: '120ms' }}
            >
              Complete Collection Reconciliation. One Powerful Platform.
            </h1>

            <p
              className="hv-seq mt-6 text-base sm:text-lg text-[#D4D4D8] leading-relaxed max-w-2xl mx-auto"
              style={{ animationDelay: '200ms' }}
            >
              Manage cash collections, online payments, COD reconciliation and rider dues across all your logistics
              hubs with complete visibility and control.
            </p>

            <div
              className="hv-seq mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
              style={{ animationDelay: '270ms' }}
            >
              <Link
                to="/trial-signup"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold transition-all duration-200 shadow-glow active:scale-[0.98]"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('platform-overview')}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 text-white px-7 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98]"
              >
                Explore Platform
              </button>
            </div>
          </div>

          <AnimatedDashboardPreview />
        </div>
      </section>

      {/* 2. BUILT FOR LOGISTICS & LAST-MILE OPERATIONS */}
      <section id="operations" ref={opsReveal.ref} className="py-12 border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] mb-7">
            Built for logistics and last-mile delivery operations
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {OPERATION_TYPES.map(({ icon: Icon, label }, idx) => (
              <div
                key={label}
                className={`hv-reveal ${opsReveal.visible ? 'is-visible' : ''} glass-card flex flex-col items-center text-center gap-2.5 px-4 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover`}
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURES BENTO GRID (WHITE GLASS CARDS) */}
      <section id="platform-overview" ref={featuresReveal.ref} className="py-20 lg:py-24 border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} max-w-2xl`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--link-color)]">Platform Overview</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Every daily hub workflow connected in one system
            </h2>
            <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed">
              Replace scattered spreadsheets, handwritten cash slips, and chat-based follow-ups with structured records
              from morning load assignment to evening closing approval.
            </p>
          </div>

          <div id="features" className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
            {/* COD Reconciliation (Wide Bento Card) */}
            <div
              className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} glass-card lg:col-span-4 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-[#BFDBFE]`}
              style={{ transitionDelay: '60ms' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
                <Scale className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-[var(--text-primary)]">COD Reconciliation</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
                Compare expected COD against submitted cash and online totals so every cash variance, online variance,
                shortage, and excess is caught before day close.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  { label: 'Reconciled', tone: 'bg-[#F0FDF4] text-[var(--status-success-text)] border-[#BBF7D0]' },
                  { label: 'Pending', tone: 'bg-[#FFFBEB] text-[var(--status-warning)] border-[#FDE68A]' },
                  { label: 'Shortage', tone: 'bg-[#FEF2F2] text-[var(--status-danger)] border-[#FECACA]' },
                  { label: 'Excess', tone: 'bg-[#EFF6FF] text-[var(--link-color)] border-[#BFDBFE]' },
                ].map((tag) => (
                  <span key={tag.label} className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${tag.tone}`}>
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Online Payments */}
            <div
              className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} glass-card lg:col-span-2 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-[#BFDBFE]`}
              style={{ transitionDelay: '120ms' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)]">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[var(--text-primary)]">Online Payments</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Track UPI, bank transfer, and reference numbers separately so digital payments never mask a physical cash
                shortfall.
              </p>
            </div>

            {/* Dues & Recovery */}
            <div
              className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} glass-card lg:col-span-2 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-[#BFDBFE]`}
              style={{ transitionDelay: '180ms' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)]">
                <RotateCcw className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[var(--text-primary)]">Dues &amp; Recovery</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Manage outstanding balances, partial or FIFO recoveries, chronological rider statements, and WhatsApp
                reminder templates.
              </p>
            </div>

            {/* Employee Collections */}
            <div
              className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} glass-card lg:col-span-2 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-[#BFDBFE]`}
              style={{ transitionDelay: '240ms' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)]">
                <Banknote className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[var(--text-primary)]">Employee Collections</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Record note-by-note ₹500 to ₹1 cash denominations, Excel/CSV bulk imports, and offline sync queue entries
                per executive.
              </p>
            </div>

            {/* Multi-Hub View */}
            <div
              className={`hv-reveal ${featuresReveal.visible ? 'is-visible' : ''} glass-card lg:col-span-2 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-[#BFDBFE]`}
              style={{ transitionDelay: '300ms' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A0A0A] text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[var(--text-primary)]">Multi-Hub View</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Switch between branches or consolidated oversight with role-scoped access for Super Admins, Hub Admins,
                and Supervisors.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[var(--text-label)]">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E4E4E7] px-2.5 py-1">
                  <CalendarCheck2 className="h-3.5 w-3.5 text-[var(--link-color)]" /> Daily Closing
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E4E4E7] px-2.5 py-1">
                  <Landmark className="h-3.5 w-3.5 text-[var(--link-color)]" /> CMS Deposition
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS — 3 STEPS WITH SCROLL-DRAWN LINE */}
      <section ref={howReveal.ref} className="py-20 lg:py-24 border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`hv-reveal ${howReveal.visible ? 'is-visible' : ''} max-w-2xl mx-auto text-center`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--link-color)]">How It Works</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Record, match, and follow up in three steps
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Desktop horizontal scroll-draw line */}
            <div className="hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-[#E4E4E7]" aria-hidden="true">
              <div className={`hv-draw-line-x ${howReveal.visible ? 'is-visible' : ''} h-full w-full bg-[#2563EB]`} />
            </div>

            {/* Mobile vertical scroll-draw line */}
            <div className="md:hidden absolute top-6 bottom-6 left-7 w-0.5 bg-[#E4E4E7]" aria-hidden="true">
              <div className={`hv-draw-line-y ${howReveal.visible ? 'is-visible' : ''} h-full w-full bg-[#2563EB]`} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }, idx) => (
                <div
                  key={step}
                  className={`hv-reveal ${howReveal.visible ? 'is-visible' : ''} flex md:flex-col md:items-center md:text-center gap-5`}
                  style={{ transitionDelay: `${idx * 140}ms` }}
                >
                  <div className="flex h-14 w-14 md:h-[88px] md:w-[88px] shrink-0 flex-col items-center justify-center rounded-2xl bg-[#0A0A0A] text-white border-4 border-[#F5F7FB] shadow-card">
                    <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                    <span className="mt-0.5 text-[10px] font-bold tracking-wider text-[#D4D4D8]">{step}</span>
                  </div>
                  <div className="glass-card p-6 w-full text-left md:text-center">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{title}</h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECURITY & DATA PROTECTION */}
      <section id="security" ref={securityReveal.ref} className="bg-[#0A0A0A] text-white py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`hv-reveal ${securityReveal.visible ? 'is-visible' : ''} max-w-2xl`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#93C5FD]">Security &amp; Data Protection</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Role-scoped access and structured audit trails
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
              Your operational records are protected through authenticated sessions, role-based access control,
              hub-level isolation, and traceable approval history.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Lock, title: 'Authenticated Access', desc: 'Supabase Auth manages user sign-in, session tokens, and password recovery securely.' },
              { icon: UserCheck, title: 'Role-Based Permissions', desc: 'Separate permissions for Super Admin, Hub Admin, Supervisor, and Employee roles.' },
              { icon: Database, title: 'Audit & Backup Ready', desc: 'Action logs, closing history, and one-click Excel exports keep your records verifiable.' },
            ].map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={title}
                className={`hv-reveal ${securityReveal.visible ? 'is-visible' : ''} rounded-2xl border border-white/15 bg-white/[0.06] p-6`}
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                <Icon className="h-5 w-5 text-[#60A5FA]" />
                <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-[#D4D4D8] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-[#D4D4D8]">
            <ShieldCheck className="h-4 w-4 text-[#16A34A] shrink-0" />
            HubVault is a reconciliation software platform and never holds or processes your business funds.
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section ref={faqReveal.ref} className="py-20 border-b border-[#E4E4E7]">
        <div className={`hv-reveal ${faqReveal.visible ? 'is-visible' : ''} mx-auto max-w-3xl px-4 sm:px-6 lg:px-8`}>
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--link-color)]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="divide-y divide-[#E4E4E7] rounded-2xl border border-[#E4E4E7] bg-white shadow-card overflow-hidden">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full min-h-[52px] items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F5F7FB] transition-colors"
                  >
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{item.q}</span>
                    <ChevronDown className={`h-4 w-4 text-[var(--text-secondary)] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-[var(--text-secondary)] leading-relaxed animate-fade-in">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA BAND */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] px-6 py-14 sm:px-12 text-center text-white shadow-2xl">
            <div className="hv-hero-glow hv-hero-glow-1" style={{ opacity: 0.22 }} aria-hidden="true" />
            <div className="relative z-10">
              <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                <Wallet className="h-5 w-5" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Bring clarity to daily hub reconciliation
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#D4D4D8] max-w-xl mx-auto leading-relaxed">
                Create your free HubVault account and manage collections, closing, deposits, and dues from one platform.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/trial-signup"
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold transition-all duration-200 shadow-glow active:scale-[0.98]"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 text-white px-7 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98]"
                >
                  Contact Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
