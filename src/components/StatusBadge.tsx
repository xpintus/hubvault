import { EntryStatus,STATUS_LABELS } from '@/types';
import { clsx } from 'clsx';
import { ArrowDownRight,ArrowUpRight,CheckCircle2,Clock } from 'lucide-react';

export default function StatusBadge({ status, size = 'md' }: { status: EntryStatus; size?: 'sm' | 'md' }) {
  const config: Record<EntryStatus, { color: string; icon: typeof CheckCircle2 }> = {
    reconciled: { color: 'bg-[#34D399]/15 text-[#34D399] ring-[#34D399]/35', icon: CheckCircle2 },
    pending: { color: 'bg-[#FBBF24]/15 text-[#FBBF24] ring-[#FBBF24]/35', icon: Clock },
    shortage: { color: 'bg-[#F87171]/15 text-[#F87171] ring-[#F87171]/35', icon: ArrowDownRight },
    excess: { color: 'bg-[#22D3EE]/15 text-[#22D3EE] ring-[#22D3EE]/35', icon: ArrowUpRight },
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
