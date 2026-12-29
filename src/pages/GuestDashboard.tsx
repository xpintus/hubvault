import { Card } from '@/components/ui/primitives';
import { formatDateLong } from '@/lib/format';
import { ArrowRight, Banknote, BookOpen, Calendar, RotateCcw, Scale, Smartphone, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

const OVERVIEW_ITEMS = [
  { label: 'Total FEs', desc: 'Assigned field executives per hub', icon: Wallet },
  { label: 'Cash Collected', desc: 'Physical denomination tracking', icon: Banknote },
  { label: 'Online Collection', desc: 'UPI and bank transfer totals', icon: Smartphone },
  { label: 'COD Reconciliation', desc: 'Expected vs actual variance', icon: Scale },
  { label: 'Outstanding Dues', desc: 'Pending rider balance & recovery', icon: RotateCcw },
];

export default function GuestDashboard() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101D36]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Welcome to HubVault. Your account currently has access to KhataBook and the free calculators.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#64748B]">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateLong(new Date())}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#A3E7CB] bg-[#ECFAF4] px-3 py-1.5 text-xs font-semibold text-[#118255]">
          100% Free Workspace
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {OVERVIEW_ITEMS.map(({ label, desc, icon: Icon }) => (
          <Card key={label} className="p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F5FA] text-[#101D36] border border-[#E5EAF1]">
              <Icon className="h-4 w-4" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#101D36]">{label}</p>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{desc}</p>
          </Card>
        ))}
      </div>

      <Card className="p-8 text-center">
        <div className="mx-auto max-w-lg space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2F5FA] text-[#101D36] border border-[#E5EAF1]">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-[#101D36]">Start with your private KhataBook</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Record party ledgers, cash/online payments, and running balances right away — or create a Hub Admin
            workspace from the registration page to manage hubs, collections, and daily closing.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <Link
              to="/khatabook"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D36] hover:bg-[#172B4D] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Open KhataBook
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/tools/cash-calculator"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5EAF1] bg-white hover:bg-[#F5F7FA] text-[#172033] px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Cash Calculator
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}
