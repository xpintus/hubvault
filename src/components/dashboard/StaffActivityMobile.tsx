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
    <div className="divide-y divide-white/[0.08] md:hidden">
      {entries.map((e) => (
        <div key={e.id} className="p-4 hover:bg-[#8B5CF6]/[0.08] transition-colors">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#8B5CF6]/35 to-[#F472B6]/25 ring-1 ring-inset ring-white/15 text-[#F5F3FF] flex items-center justify-center font-bold text-sm shrink-0">
                {e.collector?.name?.charAt(0).toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[#F5F3FF] truncate text-sm">{e.collector?.name ?? '—'}</p>
                <p className="text-xs text-[#C0B8E0] font-mono truncate">{e.collector?.employee_id}</p>
              </div>
            </div>
            <StatusBadge status={e.status} size="sm" />
          </div>

          <RowHoverPopup entry={e} mobile onView={() => setViewing(e)} />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white/[0.06] border border-white/[0.1] px-2.5 py-2 text-center">
              <p className="text-[10px] text-[#C0B8E0]">Cash</p>
              <p className="text-xs font-bold text-[#34D399] tabular-nums">{formatINR(e.cash_amount)}</p>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/[0.1] px-2.5 py-2 text-center">
              <p className="text-[10px] text-[#C0B8E0]">Online</p>
              <p className="text-xs font-bold text-[#22D3EE] tabular-nums">{formatINR(e.online_amount)}</p>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/[0.1] px-2.5 py-2 text-center">
              <p className="text-[10px] text-[#C0B8E0]">Total</p>
              <p className="text-xs font-bold text-[#F5F3FF] tabular-nums">{formatINR(e.total_collection)}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className={clsx(
              'text-xs font-semibold tabular-nums',
              e.gap < 0 ? 'text-[#F87171]' : e.gap > 0 ? 'text-[#22D3EE]' : 'text-[#34D399]'
            )}>
              Gap: {e.gap < 0 ? '-' : e.gap > 0 ? '+' : ''}{formatINR(Math.abs(Number(e.gap)))}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setViewing(e)}
                className="p-2 rounded-xl text-[#C0B8E0] hover:text-[#22D3EE] hover:bg-[#22D3EE]/15 transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Eye className="h-4 w-4" />
              </button>
              {canManage && (
                <button
                  onClick={() => { setEditing(e); setEntryModalOpen(true); }}
                  className="p-2 rounded-xl text-[#C0B8E0] hover:text-[#C4B5FD] hover:bg-[#8B5CF6]/20 transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
              {canManage && (
                <button
                  onClick={() => handleDelete(e)}
                  className="p-2 rounded-xl text-[#C0B8E0] hover:text-[#F87171] hover:bg-[#F87171]/15 transition active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center"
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
