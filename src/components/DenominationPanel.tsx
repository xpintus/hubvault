import { denomCashTotal } from '@/lib/calc';
import { formatINR } from '@/lib/format';
import { DenominationInput,DENOMINATIONS } from '@/types';
import { clsx } from 'clsx';
import { Minus,Plus } from 'lucide-react';
import { useMemo } from 'react';

interface Props {
  value: DenominationInput;
  onChange: (v: DenominationInput) => void;
  compact?: boolean;
}

export default function DenominationPanel({ value, onChange, compact = false }: Props) {
  const total = useMemo(() => denomCashTotal(value), [value]);

  const setQty = (key: keyof DenominationInput, qty: number) => {
    const next = Math.max(0, Math.min(99999, Math.floor(qty) || 0));
    onChange({ ...value, [key]: next });
  };

  return (
    <div className={clsx('rounded-2xl border border-white/[0.12] bg-white/[0.04]', compact ? 'p-3' : 'p-4')}>
      {!compact && (
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#F5F3FF]">Note Denominations</h3>
          <span className="text-xs text-[#C0B8E0]">Auto-calculates cash total</span>
        </div>
      )}
      <div className="space-y-1.5">
        {DENOMINATIONS.map((d) => {
          const qty = value[d.key] || 0;
          const lineTotal = qty * d.value;
          const active = qty > 0;
          return (
            <div key={d.key} className={clsx(
              'flex items-center gap-3 rounded-xl px-2.5 py-1.5 transition-all duration-200',
              active ? 'bg-white/[0.08] ring-1 ring-inset ring-[#8B5CF6]/40' : 'bg-transparent'
            )}>
              <div className={clsx(
                'w-12 shrink-0 text-sm font-bold text-center rounded-lg py-1 transition-colors tabular-nums',
                active ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-[#F5F3FF] shadow-glow' : 'bg-white/[0.07] text-[#C0B8E0]'
              )}>{d.label}</div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQty(d.key, qty - 1)}
                  className="h-7 w-7 rounded-lg border border-white/[0.14] bg-white/[0.06] text-[#C0B8E0] flex items-center justify-center hover:bg-white/[0.12] hover:text-[#F5F3FF] active:scale-90 transition disabled:opacity-30 disabled:cursor-not-allowed"
                  disabled={qty <= 0}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min={0}
                  value={qty || ''}
                  onChange={(e) => setQty(d.key, Number(e.target.value))}
                  placeholder="0"
                  className="w-16 text-center rounded-lg border border-white/[0.14] bg-white/[0.06] px-1 py-1 text-sm text-[#F5F3FF] placeholder:text-[#988EC2] outline-none focus:border-[#22D3EE] focus:ring-2 focus:ring-[#22D3EE]/20 transition tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setQty(d.key, qty + 1)}
                  className="h-7 w-7 rounded-lg border border-white/[0.14] bg-white/[0.06] text-[#C0B8E0] flex items-center justify-center hover:bg-white/[0.12] hover:text-[#F5F3FF] active:scale-90 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex-1 text-right text-xs text-[#C0B8E0] tabular-nums">
                {active ? `${qty} × ${d.label}` : ''}
              </div>
              <div className={clsx(
                'w-24 text-right text-sm font-semibold tabular-nums transition-colors',
                active ? 'text-[#F5F3FF]' : 'text-[#C0B8E0]/60'
              )}>
                {formatINR(lineTotal)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-white/[0.12] flex items-center justify-between">
        <span className="text-sm font-semibold text-[#F5F3FF]">Total Cash</span>
        <span className="text-lg font-bold text-[#34D399] tabular-nums">{formatINR(total)}</span>
      </div>
    </div>
  );
}
