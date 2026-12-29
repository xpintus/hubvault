import { Card } from '@/components/ui/primitives';
import { clsx } from 'clsx';
import { ArrowRight } from 'lucide-react';
import React from 'react';

export interface KPICardProps {
  title: string;
  formatted: string;
  sub: string;
  icon: React.ElementType;
  accent: string;
  accentMap: Record<string, { icon: string; ring: string; text: string }>;
  badge?: string;
  badgeClass?: string;
  stateClass?: string;
  openModal: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  formatted,
  sub,
  icon: Icon,
  accent,
  accentMap,
  badge,
  badgeClass,
  stateClass,
  openModal,
}) => {
  const a = accentMap[accent] || accentMap.slate;

  return (
    <Card
      hover
      className="p-4 sm:p-5 group/kpi cursor-pointer w-full min-w-0"
      role="button"
      tabIndex={0}
      onClick={openModal}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal();
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className={clsx('flex h-10 w-10 items-center justify-center rounded-xl shrink-0', a.icon, a.ring)}>
          <Icon className="h-5 w-5" />
        </div>
        {badge && (
          <span className={clsx('inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', badgeClass)}>
            {badge}
          </span>
        )}
      </div>
      <div className="mt-3 min-w-0">
        <p className="text-xs font-semibold text-[var(--text-label)] truncate">{title}</p>
        <p className={clsx('mt-1 text-2xl font-bold tracking-tight tabular-nums truncate', stateClass || 'text-[var(--text-primary)]')}>
          {formatted}
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">{sub}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--link-color)]">
          View details <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Card>
  );
};

export default KPICard;
