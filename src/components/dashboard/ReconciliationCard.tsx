import { Card } from '@/components/ui/primitives';
import { clsx } from 'clsx';
import React from 'react';

export interface ReconciliationCardProps {
  counts: { reconciled: number; pending: number; shortage: number; excess: number };
  entriesCount: number;
  reconciledRate: number;
}

export const ReconciliationCard: React.FC<ReconciliationCardProps> = ({
  counts,
  entriesCount,
  reconciledRate,
}) => {
  return (
    <Card className="p-4 sm:p-5 lg:col-span-1 min-w-0">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Reconciliation Rate</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 font-medium">
            {counts.reconciled} of {entriesCount} {entriesCount === 1 ? 'entry' : 'entries'} reconciled
          </p>
        </div>
        <span className={clsx(
          'text-2xl sm:text-3xl font-bold tabular-nums',
          reconciledRate === 100 ? 'text-[var(--status-success-text)]' : reconciledRate >= 80 ? 'text-[var(--link-color)]' : 'text-[var(--status-warning)]'
        )}>
          {reconciledRate}%
        </span>
      </div>

      <div className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-[#E4E4E7] p-0.5">
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-700 ease-out bar-grow',
            reconciledRate === 100 ? 'bg-[var(--status-success)]' : 'bg-[var(--primary)]'
          )}
          style={{ width: `${reconciledRate}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: 'Reconciled', count: counts.reconciled, color: 'text-[var(--status-success-text)]', dot: 'bg-[var(--status-success)]' },
          ...(counts.pending > 0 ? [{ label: 'Pending', count: counts.pending, color: 'text-[var(--status-warning)]', dot: 'bg-[var(--status-warning)]' }] : []),
          { label: 'Shortage', count: counts.shortage, color: 'text-[var(--status-danger)]', dot: 'bg-[var(--status-danger)]' },
          { label: 'Excess', count: counts.excess, color: 'text-[var(--link-color)]', dot: 'bg-[var(--primary)]' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-white border border-[#E4E4E7] p-2 text-center">
            <div className="flex items-center justify-center gap-1">
              <span className={clsx('h-1.5 w-1.5 rounded-full shrink-0', s.dot)} />
              <span className={clsx('text-sm sm:text-base font-bold tabular-nums', s.color)}>{s.count}</span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)] truncate">{s.label}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default ReconciliationCard;
