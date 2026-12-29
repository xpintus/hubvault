import LoginForm from '@/components/LoginForm';
import { ArrowLeft, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const FLOATING_DOCS: Array<{
  kind: 'note' | 'receipt';
  left: string;
  duration: string;
  delay: string;
  driftX: string;
  rotStart: string;
  rotEnd: string;
  opacity: number;
  mobile: boolean;
}> = [
  { kind: 'note', left: '6%', duration: '18s', delay: '-2s', driftX: '14px', rotStart: '-8deg', rotEnd: '6deg', opacity: 0.14, mobile: true },
  { kind: 'receipt', left: '19%', duration: '22s', delay: '-9s', driftX: '-12px', rotStart: '5deg', rotEnd: '-7deg', opacity: 0.12, mobile: true },
  { kind: 'note', left: '78%', duration: '20s', delay: '-5s', driftX: '-16px', rotStart: '7deg', rotEnd: '-5deg', opacity: 0.13, mobile: true },
  { kind: 'receipt', left: '89%', duration: '24s', delay: '-14s', driftX: '10px', rotStart: '-6deg', rotEnd: '8deg', opacity: 0.12, mobile: true },
  { kind: 'note', left: '54%', duration: '25s', delay: '-11s', driftX: '-10px', rotStart: '4deg', rotEnd: '-6deg', opacity: 0.08, mobile: true },
  { kind: 'receipt', left: '31%', duration: '23s', delay: '-4s', driftX: '16px', rotStart: '-7deg', rotEnd: '5deg', opacity: 0.10, mobile: false },
  { kind: 'note', left: '67%', duration: '21s', delay: '-16s', driftX: '-14px', rotStart: '6deg', rotEnd: '-8deg', opacity: 0.10, mobile: false },
  { kind: 'receipt', left: '12%', duration: '26s', delay: '-19s', driftX: '12px', rotStart: '-5deg', rotEnd: '7deg', opacity: 0.11, mobile: false },
  { kind: 'note', left: '94%', duration: '19s', delay: '-7s', driftX: '-18px', rotStart: '8deg', rotEnd: '-4deg', opacity: 0.11, mobile: false },
];

const SAMPLE_SLIP_LEFT = {
  title: 'Entry Slip #01',
  tag: 'Sample',
  lines: [
    { label: 'Cash', value: '₹12,500' },
    { label: 'Online', value: '₹4,200' },
    { label: 'Total', value: '₹16,700' },
  ],
};

const SAMPLE_SLIP_RIGHT = {
  title: 'Entry Slip #02',
  tag: 'Sample',
  lines: [
    { label: 'Cash', value: '₹8,400' },
    { label: 'Online', value: '₹3,100' },
    { label: 'Total', value: '₹11,500' },
  ],
};

function FloatingNoteSvg({ kind }: { kind: 'note' | 'receipt' }) {
  if (kind === 'note') {
    return (
      <svg width="86" height="44" viewBox="0 0 86 44" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="83" height="41" rx="6" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" />
        <rect x="6.5" y="6.5" width="73" height="31" rx="3" stroke="rgba(37,99,235,0.55)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="43" y="28" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="18" fontWeight="600" fontFamily="Inter, sans-serif">
          ₹
        </text>
        <line x1="12" y1="14" x2="24" y2="14" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
        <line x1="62" y1="30" x2="74" y2="30" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg width="56" height="72" viewBox="0 0 56 72" fill="none" aria-hidden="true">
      <path
        d="M4 4H52V68L46 64L40 68L34 64L28 68L22 64L16 68L10 64L4 68V4Z"
        stroke="rgba(255,255,255,0.58)"
        strokeWidth="1.2"
      />
      <text x="28" y="24" textAnchor="middle" fill="rgba(147,197,253,0.78)" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif">
        ₹
      </text>
      <line x1="12" y1="34" x2="44" y2="34" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
      <line x1="12" y1="42" x2="38" y2="42" stroke="rgba(255,255,255,0.32)" strokeWidth="1.2" />
      <line x1="12" y1="50" x2="44" y2="50" stroke="rgba(37,99,235,0.5)" strokeWidth="1.2" />
    </svg>
  );
}

function SampleEntrySlip({
  slip,
  delayOffset,
  className,
}: {
  slip: typeof SAMPLE_SLIP_LEFT;
  delayOffset: string;
  className: string;
}) {
  return (
    <div className={`login-entry-slip hidden lg:block absolute w-52 p-4 text-xs ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
        <span className="font-semibold text-white/80">{slip.title}</span>
        <span className="text-[10px] font-medium text-white/50 uppercase tracking-wider">{slip.tag}</span>
      </div>
      <div className="space-y-2 tabular-nums">
        {slip.lines.map((line, i) => (
          <div
            key={line.label}
            className="login-slip-line flex items-center justify-between text-white/75"
            style={{ animationDelay: `calc(${delayOffset} + ${i * 0.9}s)` }}
          >
            <span className="text-white/55">{line.label}</span>
            <span className="font-medium text-white/85">{line.value}</span>
          </div>
        ))}
      </div>
      <div
        className="login-slip-tick mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[#16A34A]"
        style={{ animationDelay: delayOffset }}
      >
        <span className="font-semibold">Matched</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="4" stroke="#16A34A" strokeWidth="1.2" />
          <path d="M4.5 8.2L7 10.6L11.6 5.6" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [shakeCount, setShakeCount] = useState(0);

  const triggerShake = () => setShakeCount((c) => c + 1);

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-12 bg-[#0A0A0A]">
      {/* Daily cash collection ledger background (no blobs/circles, pointer-events: none) */}
      <div className="login-bg-blobs" aria-hidden="true">
        <div className="login-ledger-grid" />

        {FLOATING_DOCS.map((doc, idx) => (
          <div
            key={idx}
            className={`login-float-item ${doc.mobile ? '' : 'login-float-desktop-only'}`}
            style={
              {
                left: doc.left,
                animationDuration: doc.duration,
                animationDelay: doc.delay,
                '--drift-x': doc.driftX,
                '--rot-start': doc.rotStart,
                '--rot-end': doc.rotEnd,
                '--note-opacity': String(doc.opacity),
              } as React.CSSProperties
            }
          >
            <FloatingNoteSvg kind={doc.kind} />
          </div>
        ))}

        {/* Side glass entry slips (desktop only, clear of center card) */}
        <SampleEntrySlip slip={SAMPLE_SLIP_LEFT} delayOffset="0s" className="left-[5%] xl:left-[9%] top-[28%]" />
        <SampleEntrySlip slip={SAMPLE_SLIP_RIGHT} delayOffset="-4.5s" className="right-[5%] xl:right-[9%] bottom-[22%]" />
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
              Sign in to HubVault
            </h2>
            <p
              className="login-stagger text-sm text-[#3F3F46] mt-1"
              style={{ animationDelay: '160ms' }}
            >
              Enter your credentials to access your hub workspace.
            </p>
          </div>

          <LoginForm
            stagger
            onSuccess={() => navigate('/dashboard')}
            onError={triggerShake}
          />
        </div>
      </div>
    </div>
  );
}
