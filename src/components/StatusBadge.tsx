import { EntryStatus,STATUS_LABELS } from '@/types';
import { clsx } from 'clsx';
import { ArrowDownRight,ArrowUpRight,CheckCircle2,Clock } from 'lucide-react';

export default function StatusBadge({ status, size = 'md' }: { status: EntryStatus; size?: 'sm' | 'md' }) {
  const config: Record<EntryStatus, { color: string; icon: typeof CheckCircle2 }> = {
    reconciled: { color: 'bg-[#16A34A]/10 text-[var(--status-success-text)] ring-[#16A34A]/25', icon: CheckCircle2 },
    pending: { color: 'bg-[#B45309]/10 text-[var(--status-warning)] ring-[#B45309]/25', icon: Clock },
    shortage: { color: 'bg-[#DC2626]/10 text-[var(--status-danger)] ring-[#DC2626]/25', icon: ArrowDownRight },
    excess: { color: 'bg-[#2563EB]/10 text-[var(--link-color)] ring-[#2563EB]/25', icon: ArrowUpRight },
  };
  const { color, icon: Icon } = config[status];
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-lg font-semibold ring-1 ring-inset whitespace-nowrap',
      color,
      size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
    )}>
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {STATUS_LABELS[status]}
    </span>
  );
}
