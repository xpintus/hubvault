import { formatINR } from '@/lib/format';
import { RiderDuesKPIs } from '@/types';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import React from 'react';

interface DuesBookKPIsProps {
  kpis: RiderDuesKPIs;
  loading?: boolean;
}

export default function DuesBookKPIs({ kpis, loading = false }: DuesBookKPIsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white border border-slate-200 p-4 animate-pulse"
          >
            <div className="h-4 w-24 bg-slate-200 rounded mb-3" />
            <div className="h-7 w-32 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Riders with Dues',
      value: kpis.totalRidersWithDues.toLocaleString('en-IN'),
      subtext: 'Active field staff with balance',
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-100',
    },
    {
      title: 'Total Outstanding',
      value: formatINR(kpis.totalOutstandingAmount),
      subtext: 'Pending collection balance',
      icon: AlertTriangle,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-100',
      isPrimaryRed: true,
    },
    {
      title: 'Total Dues Generated',
      value: formatINR(kpis.totalDuesGenerated),
      subtext: 'All recorded short/due entries',
      icon: Wallet,
      color: 'text-slate-800',
      bgColor: 'bg-slate-50',
      borderColor: 'border-slate-200',
    },
    {
      title: 'Total Recovered',
      value: formatINR(kpis.totalAmountRecovered),
      subtext: `${
        kpis.totalDuesGenerated > 0
          ? ((kpis.totalAmountRecovered / kpis.totalDuesGenerated) * 100).toFixed(1)
          : '0'
      }% recovery rate`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
      isPrimaryGreen: true,
    },
    {
      title: "Today's Recovery",
      value: formatINR(kpis.todaysRecovery),
      subtext: 'Recovered today so far',
      icon: TrendingUp,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-100',
    },
    {
      title: 'Overdue Amount',
      value: formatINR(kpis.overdueAmount),
      subtext: 'Unsettled dues > 7 days',
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`relative rounded-2xl bg-white border ${card.borderColor} p-4 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 tracking-tight">
                {card.title}
              </span>
              <div className={`p-1.5 rounded-xl ${card.bgColor} ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-1">
              <div
                className={`text-xl font-bold tracking-tight ${
                  card.isPrimaryRed
                    ? 'text-rose-600'
                    : card.isPrimaryGreen
                    ? 'text-emerald-600'
                    : 'text-slate-900'
                }`}
              >
                {card.value}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {card.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
