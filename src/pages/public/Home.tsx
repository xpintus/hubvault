import SEO from '@/components/SEO';
import {
  ArrowRight,
  Banknote,
  BarChart3,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Landmark,
  Layers,
  Lock,
  Package,
  RefreshCcw,
  RotateCcw,
  Scale,
  ShieldCheck,
  Smartphone,
  Truck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const OPERATION_TYPES = [
  { icon: Truck, label: 'Courier & Express Hubs' },
  { icon: Package, label: 'Last-Mile Delivery Stations' },
  { icon: Layers, label: '3PL & E-Commerce Fulfillment' },
  { icon: Building2, label: 'Multi-Branch Networks' },
  { icon: Users, label: 'Hub Managers & Cashiers' },
];

const DASHBOARD_MODULES = [
  { label: 'Total FEs', note: 'Active field executives' },
  { label: 'Waybills Assigned', note: 'From uploaded DRS' },
  { label: 'Delivered Shipments', note: 'Confirmed deliveries' },
  { label: 'Delivery Percentage', note: 'Calculated automatically' },
  { label: 'FAD Percentage', note: 'First-attempt delivery' },
  { label: 'Cash Collected', note: 'Physical cash handover' },
  { label: 'Online Collection', note: 'UPI & bank transfers' },
  { label: 'Outstanding Dues', note: 'Pending rider balance' },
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

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

      {/* 1. HERO SECTION */}
      <section className="bg-white border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-16 lg:pt-24 lg:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5EAF1] bg-[#F5F7FA] px-3.5 py-1 text-xs font-semibold text-[#172B4D] mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
              100% Free Enterprise Platform for Logistics Hubs
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#101D36] leading-[1.1]">
              Complete Collection Reconciliation. One Powerful Platform.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl mx-auto">
              Manage cash collections, online payments, COD reconciliation and rider dues across all your logistics
              hubs with complete visibility and control.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/trial-signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D36] hover:bg-[#172B4D] text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('platform-overview')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5EAF1] bg-white hover:bg-[#F5F7FA] text-[#172033] px-6 py-3 text-sm font-semibold transition-colors"
              >
                Explore Platform
              </button>
            </div>
          </div>

          {/* Structural Dashboard Representation (No fabricated metrics) */}
          <div className="mt-14 mx-auto max-w-5xl rounded-xl border border-[#E5EAF1] bg-white shadow-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E5EAF1] bg-[#F5F7FA] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#CDD6E2]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#CDD6E2]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#CDD6E2]" />
                <span className="ml-2 text-xs font-medium text-[#64748B]">HubVault Workspace — Interface Overview</span>
              </div>
              <span className="text-[11px] font-medium text-[#315B9A] bg-[#F2F5FA] border border-[#E5EAF1] rounded px-2 py-0.5">
                Live data loads after sign-in
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
              {/* Mini Navy Sidebar Preview */}
              <div className="hidden md:flex flex-col bg-[#101D36] text-white/75 p-4 space-y-1 text-xs">
                <div className="flex items-center gap-2 pb-4 mb-2 border-b border-white/10">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#315B9A] text-white">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <span className="font-semibold text-white text-sm">HubVault</span>
                </div>
                {['Dashboard', 'Daily Closing', 'Dues Book', 'CMS Deposition', 'Recovery', 'Hub Operations', 'KhataBook', 'Reports'].map((item, idx) => (
                  <div
                    key={item}
                    className={`rounded-md px-2.5 py-2 font-medium ${idx === 0 ? 'bg-[#172B4D] text-white' : 'text-white/65'}`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              {/* Dashboard Grid Preview */}
              <div className="p-5 sm:p-6 bg-[#F5F7FA] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#101D36]">Hub Dashboard</p>
                    <p className="text-xs text-[#64748B]">Daily collections, DRS performance &amp; rider dues</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-[#E5EAF1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172033]">Date Filter</span>
                    <span className="rounded-md border border-[#E5EAF1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172033]">Hub Selector</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {DASHBOARD_MODULES.map((card) => (
                    <div key={card.label} className="rounded-lg border border-[#E5EAF1] bg-white p-3.5">
                      <p className="text-[11px] font-medium text-[#64748B]">{card.label}</p>
                      <div className="mt-2 h-5 w-20 rounded bg-[#EEF2F6]" />
                      <p className="mt-2 text-[10px] text-[#64748B]">{card.note}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-[#E5EAF1] bg-white overflow-hidden">
                  <div className="grid grid-cols-5 gap-2 border-b border-[#E5EAF1] bg-[#F5F7FA] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    <span>Employee</span>
                    <span>Expected COD</span>
                    <span>Cash</span>
                    <span>Online</span>
                    <span>Status</span>
                  </div>
                  {[
                    { status: 'Reconciled', tone: 'text-[#118255] bg-[#ECFAF4] border-[#A3E7CB]' },
                    { status: 'Shortage', tone: 'text-[#BA3030] bg-[#FDEFEF] border-[#F5B6B6]' },
                    { status: 'Pending', tone: 'text-[#A46616] bg-[#FEF7EC] border-[#F9D59E]' },
                  ].map((row, i) => (
                    <div key={i} className="grid grid-cols-5 items-center gap-2 border-t border-[#E5EAF1] px-4 py-2.5">
                      <div className="h-3 w-24 rounded bg-[#EEF2F6]" />
                      <div className="h-3 w-14 rounded bg-[#EEF2F6]" />
                      <div className="h-3 w-14 rounded bg-[#EEF2F6]" />
                      <div className="h-3 w-14 rounded bg-[#EEF2F6]" />
                      <div>
                        <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium ${row.tone}`}>
                          {row.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BUILT FOR LOGISTICS & LAST-MILE OPERATIONS */}
      <section id="operations" className="bg-[#F5F7FA] border-b border-[#E5EAF1] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-7">
            Built for logistics and last-mile delivery operations
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {OPERATION_TYPES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center gap-2.5 rounded-lg border border-[#E5EAF1] bg-white px-4 py-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F5FA] text-[#172B4D]">
                  <Icon className="h-4.5 w-4.5 h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-[#172033]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PLATFORM OVERVIEW */}
      <section id="platform-overview" className="bg-white py-20 lg:py-24 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">Platform Overview</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#101D36]">
              Every daily hub workflow connected in one system
            </h2>
            <p className="mt-4 text-base text-[#64748B] leading-relaxed">
              Replace scattered spreadsheets, handwritten cash slips, and chat-based follow-ups with structured records
              from morning load assignment to evening closing approval.
            </p>
          </div>
          <div id="features" className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Banknote, title: 'Collection Management', desc: 'Record daily expected COD, physical cash denominations, and online collections per employee.' },
              { icon: Scale, title: 'COD Reconciliation', desc: 'Automatically compute cash variance, online variance, shortages, and excesses.' },
              { icon: CalendarCheck2, title: 'Daily Closing Control', desc: 'Submit, review, approve, reject, lock, and finalize collector-wise daily closing records.' },
              { icon: RotateCcw, title: 'Rider Dues & Recovery', desc: 'Track outstanding balances, partial or FIFO recoveries, and WhatsApp reminder templates.' },
              { icon: Landmark, title: 'CMS Deposition', desc: 'Log cash and online CMS deposits alongside references and shortfall tracking.' },
              { icon: Building2, title: 'Multi-Hub Management', desc: 'Operate multiple branches with scoped access for Super Admins, Hub Admins, and Supervisors.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-[#E5EAF1] bg-white p-6 hover:border-[#CDD6E2] transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2F5FA] text-[#101D36] border border-[#E5EAF1]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#101D36]">{title}</h3>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COLLECTION MANAGEMENT & 5. COD RECONCILIATION */}
      <section className="bg-[#F5F7FA] py-20 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-7 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">Collection Management</p>
            <h3 className="mt-2 text-2xl font-bold text-[#101D36]">Structured daily collection entry</h3>
            <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
              Capture each field executive’s handover in one clean modal or import rows directly from Excel/CSV templates.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#172033]">
              {[
                'Note-by-note Indian cash denomination counter',
                'Separate fields for cash and online amounts',
                'Excel/CSV bulk import with row-level validation',
                'Offline queue support when hub connectivity drops',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E5EAF1] bg-white p-7 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">COD Reconciliation</p>
            <h3 className="mt-2 text-2xl font-bold text-[#101D36]">Clear variance from expected to actual</h3>
            <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
              Compare expected COD against submitted cash and online totals so every mismatch is caught before day close.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#172033]">
              {[
                'Automatic Reconciled, Shortage, Excess, and Pending statuses',
                'Independent cash and online variance breakdown',
                'Supervisor approval, rejection, and controlled reopening',
                'Immutable daily closing audit history',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. CASH & ONLINE TRACKING + 7. RIDER DUES & RECOVERY */}
      <section className="bg-white py-20 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">Cash &amp; Online Tracking</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#101D36]">
                Keep physical cash and digital payments separate
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#64748B] leading-relaxed">
                Track physical rupee denominations alongside UPI, bank transfer, and other online payment modes with
                reference numbers—so a digital collection never masks a physical cash shortfall.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E5EAF1] bg-[#F5F7FA] p-5">
                <Banknote className="h-5 w-5 text-[#101D36]" />
                <h4 className="mt-3 text-sm font-semibold text-[#101D36]">Cash Handover</h4>
                <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                  Count ₹500 to ₹1 denominations, verify handover totals, and reconcile CMS cash deposits.
                </p>
              </div>
              <div className="rounded-xl border border-[#E5EAF1] bg-[#F5F7FA] p-5">
                <Smartphone className="h-5 w-5 text-[#101D36]" />
                <h4 className="mt-3 text-sm font-semibold text-[#101D36]">Online Payments</h4>
                <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                  Capture UPI, bank transfer, and reference details cleanly for deposit verification.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center pt-10 border-t border-[#E5EAF1]">
            <div className="order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E5EAF1] bg-[#F5F7FA] p-5">
                <ClipboardCheck className="h-5 w-5 text-[#101D36]" />
                <h4 className="mt-3 text-sm font-semibold text-[#101D36]">Chronological Statements</h4>
                <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                  View rider-wise dues, recoveries, reversals, and running balances in one clear ledger.
                </p>
              </div>
              <div className="rounded-xl border border-[#E5EAF1] bg-[#F5F7FA] p-5">
                <RefreshCcw className="h-5 w-5 text-[#101D36]" />
                <h4 className="mt-3 text-sm font-semibold text-[#101D36]">FIFO Recovery Allocation</h4>
                <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                  Record partial or lump-sum recoveries applied oldest-due-first with complete history.
                </p>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">Rider Dues &amp; Recovery</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#101D36]">
                Accountability for every pending rupee
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#64748B] leading-relaxed">
                Manage COD shortages, manual dues, penalties, advances, and recoveries with clear employee ledgers,
                printable statements, and ready-to-send reminder messages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. MULTI-HUB MANAGEMENT & 9. REPORTS AND ANALYTICS */}
      <section className="bg-[#F5F7FA] py-20 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-7 sm:p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2F5FA] text-[#101D36] border border-[#E5EAF1]">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-[#101D36]">Multi-Hub Management</h3>
            <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
              Manage one branch or an entire network of hubs from a single account. Switch views cleanly between
              individual hubs and consolidated oversight based on your assigned role.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
              {['Super Admin', 'Hub Admin', 'Supervisor'].map((role) => (
                <div key={role} className="rounded-lg border border-[#E5EAF1] bg-[#F5F7FA] px-3 py-2.5 text-center font-semibold text-[#172033]">
                  {role}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5EAF1] bg-white p-7 sm:p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2F5FA] text-[#101D36] border border-[#E5EAF1]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-[#101D36]">Reports &amp; Analytics</h3>
            <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
              Filter by date range, hub, collector, or reconciliation status. Visualize collection trends and export
              structured Excel and PDF reports in one click.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-[#172B4D]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF1] bg-[#F5F7FA] px-3 py-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel Export
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF1] bg-[#F5F7FA] px-3 py-1.5">
                <ClipboardCheck className="h-3.5 w-3.5" /> Closing PDFs
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF1] bg-[#F5F7FA] px-3 py-1.5">
                <BarChart3 className="h-3.5 w-3.5" /> DRS Analytics
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 10. WHY HUBVAULT? & 11. HOW IT WORKS */}
      <section className="bg-white py-20 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
          <div>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">Why HubVault?</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#101D36]">
                Designed for clarity, accuracy, and daily operational speed
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: '100% Free Forever', desc: 'No subscriptions, no trial expiry, and no per-hub or per-rider fees.' },
                { title: 'Built for COD Ops', desc: 'Purpose-built workflows for Indian logistics cash, UPI, CMS, and DRS teams.' },
                { title: 'Offline Resilient', desc: 'Continue supported collection work during network drops and sync afterward.' },
                { title: 'Audit Traceability', desc: 'Clear history for closing approvals, reopenings, recoveries, and user actions.' },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-[#E5EAF1] bg-[#F5F7FA] p-5">
                  <h3 className="text-sm font-semibold text-[#101D36]">{item.title}</h3>
                  <p className="mt-2 text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-12 border-t border-[#E5EAF1]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">How It Works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#101D36]">
                From setup to verified closing in four steps
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-5">
              {[
                { step: '01', title: 'Set Up Your Hub', desc: 'Create your free account, add your hubs, employees, and assign roles.' },
                { step: '02', title: 'Record Collections', desc: 'Enter expected COD, cash denominations, and online amounts daily.' },
                { step: '03', title: 'Reconcile & Close', desc: 'Review variances, verify handovers, and approve daily closing records.' },
                { step: '04', title: 'Recover & Report', desc: 'Track pending dues, record recoveries, log deposits, and export reports.' },
              ].map((item) => (
                <div key={item.step} className="rounded-xl border border-[#E5EAF1] bg-white p-5">
                  <span className="text-xs font-bold text-[#315B9A]">{item.step}</span>
                  <h3 className="mt-2 text-sm font-semibold text-[#101D36]">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. SECURITY AND DATA PROTECTION */}
      <section id="security" className="bg-[#101D36] text-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A2B9DC]">Security &amp; Data Protection</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Role-scoped access and structured audit trails
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75 leading-relaxed">
              Your operational records are protected through authenticated sessions, role-based access control,
              hub-level isolation, and traceable approval history.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Lock, title: 'Authenticated Access', desc: 'Supabase Auth manages user sign-in, session tokens, and password recovery securely.' },
              { icon: UserCheck, title: 'Role-Based Permissions', desc: 'Separate permissions for Super Admin, Hub Admin, Supervisor, and Employee roles.' },
              { icon: Database, title: 'Audit & Backup Ready', desc: 'Action logs, closing history, and one-click Excel exports keep your records verifiable.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-[#172B4D] p-6">
                <Icon className="h-5 w-5 text-[#A2B9DC]" />
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-2 text-xs text-white/70 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-white/70">
            <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
            HubVault is a reconciliation software platform and never holds or processes your business funds.
          </div>
        </div>
      </section>

      {/* 13. FREQUENTLY ASKED QUESTIONS */}
      <section className="bg-white py-20 border-b border-[#E5EAF1]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B9A]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#101D36]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="divide-y divide-[#E5EAF1] rounded-xl border border-[#E5EAF1] bg-white">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F5F7FA] transition-colors"
                  >
                    <span className="text-sm font-semibold text-[#101D36]">{item.q}</span>
                    <ChevronDown className={`h-4 w-4 text-[#64748B] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-[#64748B] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. FINAL CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#E5EAF1] bg-[#101D36] px-6 py-12 sm:px-12 text-center text-white">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Bring clarity to daily hub reconciliation
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75 max-w-xl mx-auto leading-relaxed">
              Create your free HubVault account and manage collections, closing, deposits, and dues from one platform.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/trial-signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-[#F2F5FA] text-[#101D36] px-6 py-3 text-sm font-semibold transition-colors"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 hover:bg-[#172B4D] text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                Contact Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
