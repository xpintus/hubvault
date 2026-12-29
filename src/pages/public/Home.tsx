import { usePublicLoginPanel } from '@/components/PublicLayout';
import SEO from '@/components/SEO';
import {
  ArrowRight,
  Banknote,
  BarChart3,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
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

type StoryPhase = 'depart' | 'dropoff' | 'payment' | 'return' | 'verify';

const STORY_PHASES: Array<{ key: StoryPhase; ms: number }> = [
  { key: 'depart', ms: 2200 },   // 0.0–2.2s: Rider leaves hub with parcel
  { key: 'dropoff', ms: 1300 },  // 2.2–3.5s: Parcel moves to customer
  { key: 'payment', ms: 2200 },  // 3.5–5.7s: COD cash to rider OR Online straight to Hub
  { key: 'return', ms: 2200 },   // 5.7–7.9s: Rider returns to hub (deposits cash if COD)
  { key: 'verify', ms: 2100 },   // 7.9–10.0s: Dot Hub → HubVault, Matched / Due
];

function DeliveryStoryVisual() {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [loopCount, setLoopCount] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const current = STORY_PHASES[phaseIdx];
    const timer = window.setTimeout(() => {
      if (phaseIdx === STORY_PHASES.length - 1) {
        setPhaseIdx(0);
        setLoopCount((c) => c + 1);
      } else {
        setPhaseIdx((i) => i + 1);
      }
    }, current.ms);
    return () => window.clearTimeout(timer);
  }, [phaseIdx, inView, reducedMotion]);

  const phase: StoryPhase = reducedMotion ? 'verify' : STORY_PHASES[phaseIdx].key;
  const isOnlineLoop = !reducedMotion && loopCount % 2 === 1;
  const isDueLoop = !reducedMotion && (loopCount + 1) % 3 === 0;

  // Rider X position along the middle road (Customer left ~x=245, Hub right ~x=640)
  const riderX =
    reducedMotion ? 440 :
    phase === 'depart' ? 255 :
    phase === 'dropoff' ? 255 :
    phase === 'payment' ? 255 :
    phase === 'return' ? 635 :
    635;

  // Rider starts facing left (from hub toward customer), flips right when returning
  const facingRight = phase === 'return' || phase === 'verify';
  const riderMoving = !reducedMotion && (phase === 'depart' || phase === 'return');
  const parcelWithRider = reducedMotion || phase === 'depart';
  const parcelAtCustomer = !reducedMotion && (phase === 'dropoff' || phase === 'payment' || phase === 'return' || phase === 'verify');
  const showCashToRider = !isOnlineLoop && (phase === 'payment' || phase === 'return');
  const showOnlineArc = isOnlineLoop && phase === 'payment';
  const showHubVaultDot = !reducedMotion && phase === 'verify';
  const vaultResolved = reducedMotion || phase === 'verify';
  const showMatched = vaultResolved && !isDueLoop;
  const showDue = vaultResolved && isDueLoop;

  const caption =
    phase === 'depart' || phase === 'dropoff'
      ? 'Out for delivery'
      : phase === 'payment'
        ? 'Payment collected'
        : phase === 'return'
          ? 'Deposited at hub'
          : isDueLoop
            ? 'Due'
            : 'Matched';

  return (
    <div
      ref={containerRef}
      className={`hv-seq mt-12 lg:mt-14 mx-auto w-full max-w-[1100px] ${inView ? '' : 'hv-story-paused'}`}
      style={{ animationDelay: '320ms' }}
      aria-label="Delivery story animation showing rider, customer, payment, hub, and HubVault"
    >
      {/* Open full-width flat SVG scene */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 1000 250"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Flat vector delivery reconciliation flow"
        >
          {/* Subtle online payment arc (Customer phone straight to Hub record, bypassing rider) */}
          <path
            id="online-arc-path"
            d="M 162 128 C 280 24, 580 24, 705 112"
            fill="none"
            stroke={showOnlineArc ? 'rgba(37, 99, 235, 0.55)' : 'rgba(255, 255, 255, 0.08)'}
            strokeWidth="2"
            strokeDasharray="6 6"
            style={{ transition: 'stroke 300ms ease' }}
          />

          {/* Road surface across the middle */}
          <line x1="160" y1="202" x2="682" y2="202" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" />
          <line x1="175" y1="210" x2="670" y2="210" stroke="rgba(255,255,255,0.14)" strokeWidth="2" strokeDasharray="12 10" />

          {/* Thin glowing connector line: Hub -> HubVault */}
          <line
            x1="806"
            y1="152"
            x2="862"
            y2="152"
            stroke={showHubVaultDot ? '#2563EB' : 'rgba(37, 99, 235, 0.45)'}
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ transition: 'stroke 250ms ease' }}
          />
          {showHubVaultDot && (
            <g className="hv-hub-to-vault-dot">
              <circle cx="806" cy="152" r="5" fill="#60A5FA" />
            </g>
          )}

          {/* ================= CUSTOMER & HOUSE (LEFT) ================= */}
          <g transform="translate(54, 76)">
            {/* House roof */}
            <path d="M0 44L48 6L96 44" fill="#18181B" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinejoin="round" />
            {/* House body */}
            <rect x="10" y="44" width="76" height="82" rx="4" fill="#111114" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
            {/* Door */}
            <rect x="44" y="76" width="28" height="50" rx="3" fill="#1E293B" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <circle cx="66" cy="103" r="2" fill="#93C5FD" />
            {/* Window */}
            <rect x="20" y="62" width="16" height="18" rx="2" fill="rgba(37,99,235,0.28)" stroke="rgba(147,197,253,0.65)" strokeWidth="1.5" />
            {/* Customer standing at door */}
            <g transform="translate(88, 56)">
              <circle cx="14" cy="12" r="9" fill="#F5F3FF" />
              <path d="M4 54V34C4 28.5 8.5 24 14 24C19.5 24 24 28.5 24 34V54" fill="#2563EB" />
              <rect x="7" y="54" width="5" height="16" rx="2" fill="#D4D4D8" />
              <rect x="16" y="54" width="5" height="16" rx="2" fill="#D4D4D8" />
              {/* Phone held up during online payment loop */}
              {showOnlineArc && (
                <g transform="translate(22, 22)">
                  <rect x="0" y="0" width="9" height="15" rx="2" fill="#0A0A0A" stroke="#60A5FA" strokeWidth="1.6" />
                  <rect x="2" y="3" width="5" height="7" rx="0.8" fill="#2563EB" />
                </g>
              )}
            </g>
            {/* Delivered parcel beside customer */}
            <g
              style={{
                opacity: parcelAtCustomer ? 1 : 0,
                transform: parcelAtCustomer ? 'translate(116px, 102px)' : 'translate(168px, 84px)',
                transition: 'transform 650ms cubic-bezier(0.22,1,0.36,1), opacity 350ms ease',
              }}
            >
              <rect x="0" y="0" width="24" height="22" rx="3" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
              <line x1="12" y1="0" x2="12" y2="22" stroke="#FDE68A" strokeWidth="1.5" />
              <line x1="0" y1="10" x2="24" y2="10" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            </g>
          </g>
          <text x="108" y="232" textAnchor="middle" fill="#D4D4D8" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif">
            Customer
          </text>

          {/* ================= ONLINE PAYMENT PACKET (DIRECT TO HUB) ================= */}
          {showOnlineArc && (
            <g
              key={`online-${loopCount}`}
              className="hv-online-packet"
              style={{ offsetPath: "path('M 162 128 C 280 24, 580 24, 705 112')" }}
            >
              <circle cx="0" cy="0" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
              <text x="0" y="3.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700" fontFamily="Inter, sans-serif">
                ₹
              </text>
            </g>
          )}

          {/* Payment Tag (above road/arc during payment phase) */}
          {phase === 'payment' && (
            <g className="hv-caption-enter">
              <rect
                x={isOnlineLoop ? 368 : 190}
                y={isOnlineLoop ? 26 : 108}
                width={isOnlineLoop ? 132 : 96}
                height="28"
                rx="14"
                fill="#111114"
                stroke={isOnlineLoop ? '#2563EB' : '#16A34A'}
                strokeWidth="1.5"
              />
              <text
                x={isOnlineLoop ? 434 : 238}
                y={isOnlineLoop ? 44 : 126}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                {isOnlineLoop ? 'Online payment' : 'COD cash'}
              </text>
            </g>
          )}

          {/* ================= RIDER ON BIKE (MIDDLE) ================= */}
          <g
            style={{
              transform: `translate(${riderX}px, 146px)`,
              transition: reducedMotion
                ? 'none'
                : phase === 'depart' || phase === 'return'
                  ? 'transform 2100ms cubic-bezier(0.42, 0, 0.58, 1)'
                  : 'transform 300ms ease',
            }}
          >
            {/* Flip group horizontally to face travel direction */}
            <g
              style={{
                transform: facingRight ? 'scaleX(-1)' : 'scaleX(1)',
                transformOrigin: '0px 30px',
                transition: 'transform 220ms ease',
              }}
            >
              <g className={riderMoving ? 'hv-rider-bounce' : ''}>
                {/* Back wheel */}
                <g transform="translate(22, 46)">
                  <g className={riderMoving ? 'hv-wheel-spin' : ''}>
                    <circle cx="0" cy="0" r="12" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth="2.5" />
                    <line x1="-10" y1="0" x2="10" y2="0" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
                    <line x1="0" y1="-10" x2="0" y2="10" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
                  </g>
                </g>
                {/* Front wheel (rider faces left) */}
                <g transform="translate(-26, 46)">
                  <g className={riderMoving ? 'hv-wheel-spin' : ''}>
                    <circle cx="0" cy="0" r="12" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth="2.5" />
                    <line x1="-10" y1="0" x2="10" y2="0" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
                    <line x1="0" y1="-10" x2="0" y2="10" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
                  </g>
                </g>
                {/* Bike frame */}
                <path
                  d="M-26 46L-16 24H12L22 46M-16 24L-22 14H-10"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="-8" y="21" width="22" height="5" rx="2" fill="#FFFFFF" />
                {/* Rider body */}
                <circle cx="-2" cy="0" r="7.5" fill="#F5F3FF" />
                <path d="M-8 1H5L6 -5H-6Z" fill="#2563EB" />
                <path d="M-7 10C-7 7 5 7 5 10L6 25H-10Z" fill="#2563EB" />
                <path d="M-8 13L-18 16" stroke="#F5F3FF" strokeWidth="2.5" strokeLinecap="round" />

                {/* Parcel box on rear rack (visible leaving hub) */}
                {parcelWithRider && (
                  <g transform="translate(8, 2)">
                    <rect x="0" y="0" width="22" height="20" rx="3" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
                    <line x1="11" y1="0" x2="11" y2="20" stroke="#FDE68A" strokeWidth="1.5" />
                  </g>
                )}

                {/* COD ₹ note carried back to hub */}
                {showCashToRider && (
                  <g
                    transform={phase === 'payment' ? 'translate(-44, 6)' : 'translate(10, 6)'}
                    style={{ transition: 'transform 520ms cubic-bezier(0.22,1,0.36,1)' }}
                  >
                    <rect x="0" y="0" width="26" height="15" rx="3" fill="#16A34A" stroke="#DCFCE7" strokeWidth="1.2" />
                    <text
                      x="13"
                      y="11"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="Inter, sans-serif"
                      transform={facingRight ? 'scale(-1,1) translate(-26,0)' : undefined}
                    >
                      ₹
                    </text>
                  </g>
                )}
              </g>
            </g>
          </g>

          {/* ================= HUB BUILDING (RIGHT) ================= */}
          <g transform="translate(684, 82)">
            {/* Building base */}
            <rect x="0" y="20" width="122" height="100" rx="6" fill="#111114" stroke="rgba(255,255,255,0.65)" strokeWidth="2" />
            {/* Roof fascia */}
            <rect x="-6" y="10" width="134" height="16" rx="4" fill="#2563EB" />
            {/* Hub sign bar */}
            <rect x="26" y="34" width="70" height="10" rx="3" fill="rgba(255,255,255,0.2)" />
            {/* Shutter bay */}
            <rect x="24" y="60" width="74" height="60" rx="3" fill="#18181B" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <line x1="24" y1="74" x2="98" y2="74" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
            <line x1="24" y1="88" x2="98" y2="88" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
            <line x1="24" y1="102" x2="98" y2="102" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
          </g>
          <text x="745" y="232" textAnchor="middle" fill="#D4D4D8" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif">
            Hub
          </text>

          {/* ================= HUBVAULT SHIELD (FAR RIGHT) ================= */}
          <g transform="translate(906, 152)">
            {/* Pulse ring */}
            <circle
              cx="0"
              cy="0"
              r="46"
              fill="none"
              stroke={showDue ? '#B45309' : showMatched ? '#16A34A' : '#2563EB'}
              strokeWidth="2"
              className={vaultResolved && !reducedMotion ? 'hv-shield-ring' : ''}
              opacity={vaultResolved ? 0.85 : 0.3}
            />
            {/* Shield */}
            <path
              d="M0 -42L36 -27V0C36 22 20 39 0 45C-20 39 -36 22 -36 0V-27L0 -42Z"
              fill="#111114"
              stroke={showDue ? '#F59E0B' : showMatched ? '#4ADE80' : '#FFFFFF'}
              strokeWidth="2.5"
              strokeLinejoin="round"
              style={{ transition: 'stroke 250ms ease' }}
            />
            <path
              d="M0 -34L28 -22V0C28 17 15 31 0 36C-15 31 -28 17 -28 0V-22L0 -34Z"
              fill={showDue ? 'rgba(180,83,9,0.25)' : showMatched ? 'rgba(22,163,74,0.25)' : 'rgba(37,99,235,0.25)'}
              style={{ transition: 'fill 250ms ease' }}
            />
            {showDue ? (
              <path d="M0 -14V4M0 13V14" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
            ) : (
              <path
                d="M-13 1L-4 10L15 -10"
                fill="none"
                stroke={showMatched ? '#4ADE80' : '#93C5FD'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
          <text x="906" y="232" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif">
            HubVault
          </text>

          {/* Status tag next to/above HubVault shield */}
          {vaultResolved && (
            <g className="hv-caption-enter">
              <rect
                x="864"
                y="62"
                width="84"
                height="26"
                rx="13"
                fill={showDue ? '#B45309' : '#16A34A'}
              />
              <text
                x="906"
                y="79"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                {showDue ? 'Due' : 'Matched'}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Single short step caption under the scene */}
      <div className="mt-4 flex items-center justify-center">
        <div
          key={`${phase}-${isDueLoop}`}
          className="hv-caption-enter inline-flex min-h-[34px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-sm font-semibold text-white"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              phase === 'verify'
                ? isDueLoop
                  ? 'bg-[#B45309]'
                  : 'bg-[#16A34A]'
                : 'bg-[#2563EB]'
            }`}
          />
          <span>{caption}</span>
        </div>
      </div>
    </div>
  );
}

const QUICK_ACCESS_CARDS = [
  {
    title: 'Collections',
    desc: 'Record daily COD cash, online payments, and denominations.',
    path: '/dashboard',
    icon: Banknote,
  },
  {
    title: 'Pending dues',
    desc: 'Review rider shortages, balances, and recovery history.',
    path: '/dues',
    icon: RotateCcw,
  },
  {
    title: 'Hub reports',
    desc: 'Filter closing summaries and export Excel or PDF reports.',
    path: '/reports',
    icon: BarChart3,
  },
];

export default function Home() {
  const { isLoggedIn, openLoginPanel } = usePublicLoginPanel();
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
              {isLoggedIn ? (
                <Link
                  to="/dashboard"
                  className="hv-cta-glow w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold shadow-glow"
                >
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginPanel('/dashboard')}
                  className="hv-cta-glow w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold shadow-glow"
                >
                  Login to dashboard
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('platform-overview')}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 text-white px-7 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98]"
              >
                Explore Platform
              </button>
            </div>
          </div>

          <DeliveryStoryVisual />
        </div>
      </section>

      {/* QUICK ACCESS SHORTCUT CARDS */}
      <section className="py-10 sm:py-12 border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {QUICK_ACCESS_CARDS.map(({ title, desc, path, icon: Icon }) =>
              isLoggedIn ? (
                <Link
                  key={path}
                  to={path}
                  className="glass-card group flex items-start gap-4 p-5 sm:p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#BFDBFE] active:scale-[0.99]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)] transition-colors duration-200 group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
                      <ArrowRight className="h-4 w-4 text-[var(--link-color)] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </Link>
              ) : (
                <button
                  key={path}
                  type="button"
                  onClick={() => openLoginPanel(path)}
                  className="glass-card group flex w-full items-start gap-4 p-5 sm:p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#BFDBFE] active:scale-[0.99]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[var(--link-color)] transition-colors duration-200 group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
                      <ArrowRight className="h-4 w-4 text-[var(--link-color)] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </button>
              )
            )}
          </div>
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
                {isLoggedIn ? (
                  <Link
                    to="/dashboard"
                    className="hv-cta-glow w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold shadow-glow"
                  >
                    Open dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openLoginPanel('/dashboard')}
                    className="hv-cta-glow w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3 text-sm font-semibold shadow-glow"
                  >
                    Login to dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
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
