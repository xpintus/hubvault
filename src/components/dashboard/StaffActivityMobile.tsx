import StatusBadge from '@/components/StatusBadge';
import { formatINR } from '@/lib/format';
import { CollectionEntry } from '@/types';
import { clsx } from 'clsx';
import { Eye,Pencil,Trash2 } from 'lucide-react';
import React from 'react';
import { RowHoverPopup } from './StaffActivityTable';

export interface StaffActivityMobileProps {
  entries: CollectionEntry[];
  canManage: boolean;
  setViewing: (e: CollectionEntry) => void;
  setEditing: (e: CollectionEntry) => void;
  setEntryModalOpen: (open: boolean) => void;
  handleDelete: (e: CollectionEntry) => void;
}

export const StaffActivityMobile: React.FC<StaffActivityMobileProps> = ({
  entries,
  canManage,
  setViewing,
  setEditing,
  setEntryModalOpen,
  handleDelete,
}) => {
  return (
    <div className="divide-y divide-[#E4E4E7] bg-white md:hidden">
      {entries.map((e) => (
        <div key={e.id} className="p-4 bg-white hover:bg-[#EFF6FF]/50 transition-colors">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-full bg-[#EFF6FF] ring-1 ring-inset ring-[#BFDBFE] text-[var(--link-color)] flex items-center justify-center font-bold text-sm shrink-0">
                {e.collector?.name?.charAt(0).toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text-primary)] truncate text-sm">{e.collector?.name ?? '—'}</p>
                <p className="text-xs text-[var(--text-secondary)] font-mono truncate">{e.collector?.employee_id}</p>
              </div>
            </div>
            <StatusBadge status={e.status} size="sm" />
          </div>

          <RowHoverPopup entry={e} mobile onView={() => setViewing(e)} />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-2.5 py-2 text-center">
              <p className="text-[11px] font-medium text-[var(--text-label)]">Cash</p>
              <p className="text-xs font-bold text-[var(--status-success-text)] tabular-nums">{formatINR(e.cash_amount)}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-2.5 py-2 text-center">
              <p className="text-[11px] font-medium text-[var(--text-label)]">Online</p>
              <p className="text-xs font-bold text-[var(--link-color)] tabular-nums">{formatINR(e.online_amount)}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-2.5 py-2 text-center">
              <p className="text-[11px] font-medium text-[var(--text-label)]">Total</p>
              <p className="text-xs font-bold text-[var(--text-primary)] tabular-nums">{formatINR(e.total_collection)}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className={clsx(
              'text-xs font-semibold tabular-nums',
              e.gap < 0 ? 'text-[var(--status-danger)]' : e.gap > 0 ? 'text-[var(--link-color)]' : 'text-[var(--status-success-text)]'
            )}>
              Gap: {e.gap < 0 ? '-' : e.gap > 0 ? '+' : ''}{formatINR(Math.abs(Number(e.gap)))}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setViewing(e)}
                className="p-2 rounded-xl text-[var(--text-label)] hover:text-[var(--link-color)] hover:bg-[#EFF6FF] transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Eye className="h-4 w-4" />
              </button>
              {canManage && (
                <button
                  onClick={() => { setEditing(e); setEntryModalOpen(true); }}
                  className="p-2 rounded-xl text-[var(--text-label)] hover:text-[var(--link-color)] hover:bg-[#EFF6FF] transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
              {canManage && (
                <button
                  onClick={() => handleDelete(e)}
                  className="p-2 rounded-xl text-[var(--text-label)] hover:text-[var(--status-danger)] hover:bg-[#FEF2F2] transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StaffActivityMobile;
