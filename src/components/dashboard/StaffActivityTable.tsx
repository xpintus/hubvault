import StatusBadge from '@/components/StatusBadge';
import { computeExcessAmount,computePendingAmount,safeAmount } from '@/lib/financeCalculations';
import { formatINR } from '@/lib/format';
import { CollectionEntry,DenominationInput,DENOMINATIONS,EMPTY_DENOMINATIONS } from '@/types';
import { clsx } from 'clsx';
import { BadgeCheck,Eye,Pencil,Phone,Receipt,Trash2 } from 'lucide-react';
import React from 'react';

export function RowHoverPopup({ entry, mobile = false, onView }: { entry: CollectionEntry; mobile?: boolean; onView: () => void }) {
  const denom: DenominationInput = (() => {
    const d = Array.isArray(entry.denominations) ? entry.denominations[0] : entry.denominations;
    if (!d) return { ...EMPTY_DENOMINATIONS };
    return {
      note_500: d.note_500 || 0, note_200: d.note_200 || 0, note_100: d.note_100 || 0, note_50: d.note_50 || 0,
      note_20: d.note_20 || 0, note_10: d.note_10 || 0, note_5: d.note_5 || 0, note_2: d.note_2 || 0, note_1: d.note_1 || 0,
    };
  })();
  const pending = computePendingAmount(safeAmount(entry.expected_cod), safeAmount(entry.total_collection));
  const excess = computeExcessAmount(safeAmount(entry.expected_cod), safeAmount(entry.total_collection));
  const hasDenoms = (Object.values(denom) as number[]).some((v) => v > 0);

  return (
    <div className={clsx(
      'absolute z-50 left-0 top-full mt-1',
      'opacity-0 invisible group-hover:opacity-100 group-hover:visible',
      'transition-all duration-200 ease-out',
      mobile ? 'right-0' : 'w-80'
    )}>
      <div
        role="button"
        tabIndex={0}
        onClick={onView}
        onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onView(); } }}
        className="glass-dropdown p-4 text-left cursor-pointer hover:border-[#8B5CF6]/55 transition-colors"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-white/[0.12]">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#8B5CF6]/40 to-[#22D3EE]/30 text-[#F5F3FF] ring-1 ring-inset ring-white/15 flex items-center justify-center font-bold text-sm shrink-0">
            {entry.collector?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[#F5F3FF] truncate">{entry.collector?.name ?? '—'}</p>
            <div className="flex items-center gap-3 text-xs text-[#C0B8E0]">
              <span className="flex items-center gap-1">
                <BadgeCheck className="h-3 w-3 text-[#22D3EE]" />
                {entry.collector?.employee_id ?? '—'}
              </span>
              {entry.collector?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {entry.collector.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="rounded-xl bg-white/[0.06] border border-white/[0.1] px-3 py-2">
            <p className="text-[11px] text-[#C0B8E0]">Expected COD</p>
            <p className="text-sm font-bold text-[#F5F3FF] tabular-nums">{formatINR(entry.expected_cod)}</p>
          </div>
          <div className="rounded-xl bg-white/[0.06] border border-white/[0.1] px-3 py-2">
            <p className="text-[11px] text-[#C0B8E0]">Total Collection</p>
            <p className="text-sm font-bold text-[#F5F3FF] tabular-nums">{formatINR(entry.total_collection)}</p>
          </div>
          <div className="rounded-xl bg-[#34D399]/10 border border-[#34D399]/25 px-3 py-2">
            <p className="text-[11px] text-[#C0B8E0]">Cash</p>
            <p className="text-sm font-bold text-[#34D399] tabular-nums">{formatINR(entry.cash_amount)}</p>
          </div>
          <div className="rounded-xl bg-[#22D3EE]/10 border border-[#22D3EE]/25 px-3 py-2">
            <p className="text-[11px] text-[#C0B8E0]">Online</p>
            <p className="text-sm font-bold text-[#22D3EE] tabular-nums">{formatINR(entry.online_amount)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex-1 rounded-xl bg-white/[0.06] border border-white/[0.1] px-3 py-2 text-center">
            <p className="text-[11px] text-[#C0B8E0]">Gap</p>
            <p className={clsx('text-sm font-bold tabular-nums', entry.gap < 0 ? 'text-[#F87171]' : entry.gap > 0 ? 'text-[#22D3EE]' : 'text-[#34D399]')}>
              {entry.gap < 0 ? '-' : entry.gap > 0 ? '+' : ''}{formatINR(Math.abs(Number(entry.gap)))}
            </p>
          </div>
          {pending > 0 && (
            <div className="flex-1 rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/25 px-3 py-2 text-center">
              <p className="text-[11px] text-[#C0B8E0]">Pending</p>
              <p className="text-sm font-bold text-[#FBBF24] tabular-nums">{formatINR(pending)}</p>
            </div>
          )}
          {excess > 0 && (
            <div className="flex-1 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 px-3 py-2 text-center">
              <p className="text-[11px] text-[#C0B8E0]">Excess</p>
              <p className="text-sm font-bold text-[#C4B5FD] tabular-nums">{formatINR(excess)}</p>
            </div>
          )}
        </div>

        {hasDenoms && (
          <div className="mt-3 pt-3 border-t border-white/[0.12]">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#C0B8E0] mb-2">
              <Receipt className="h-3.5 w-3.5 text-[#22D3EE]" />
              Denomination Breakdown
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {DENOMINATIONS.map((d) => {
                const qty = denom[d.key];
                if (!qty) return null;
                return (
                  <div key={d.key} className="rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1.5 text-center">
                    <p className="text-[10px] text-[#C0B8E0]">{d.label}</p>
                    <p className="text-xs font-bold text-[#F5F3FF] tabular-nums">{qty}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {entry.remarks && (
          <div className="mt-3 pt-3 border-t border-white/[0.12]">
            <p className="text-xs font-bold text-[#FBBF24] mb-1">Remarks</p>
            <p className="text-xs text-[#F5F3FF] leading-relaxed">{entry.remarks}</p>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-white/[0.12] flex items-center justify-center gap-1.5 text-xs font-semibold text-[#22D3EE]">
          <Eye className="h-3.5 w-3.5" />
          Click to view full details
        </div>
      </div>
    </div>
  );
}

export interface StaffActivityTableProps {
  entries: CollectionEntry[];
  canManage: boolean;
  setViewing: (e: CollectionEntry) => void;
  setEditing: (e: CollectionEntry) => void;
  setEntryModalOpen: (open: boolean) => void;
  handleDelete: (e: CollectionEntry) => void;
}

export const StaffActivityTable: React.FC<StaffActivityTableProps> = ({
  entries,
  canManage,
  setViewing,
  setEditing,
  setEntryModalOpen,
  handleDelete,
}) => {
  return (
    <div className="hidden w-full max-w-full overflow-x-clip overflow-y-visible md:block">
      <table className="w-full table-fixed text-sm">
        <colgroup>
          <col className="w-[22%]" /><col className="w-[15%]" /><col className="w-[23%]" />
          <col className="w-[16%]" /><col className="w-[13%]" /><col className="w-[11%]" />
        </colgroup>
        <thead className="text-[#C0B8E0] text-[11px] uppercase tracking-wider font-semibold sticky top-0 z-10">
          <tr>
            <th className="whitespace-nowrap text-left px-5 py-3.5 font-semibold">Employee</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Expected</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Collection</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Difference</th>
            <th className="whitespace-nowrap text-center px-4 py-3.5 font-semibold">Status</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-center font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.08] row-stagger">
          {entries.map((e) => (
            <tr key={e.id} className="group hover:bg-[#8B5CF6]/[0.11] transition-colors duration-200">
              <td className="px-5 py-3.5 relative">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#8B5CF6]/35 to-[#F472B6]/25 ring-1 ring-inset ring-white/15 text-[#F5F3FF] flex items-center justify-center font-bold text-xs shrink-0">
                    {e.collector?.name?.charAt(0).toUpperCase() ?? '?'}
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="break-words font-semibold text-[#F5F3FF]">{e.collector?.name ?? '—'}</div>
                    <div className="mt-1 text-[11px] font-mono text-[#C0B8E0]/85">{e.collector?.employee_id}</div>
                  </div>
                </div>
                <RowHoverPopup entry={e} onView={() => setViewing(e)} />
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium tabular-nums text-[#C0B8E0]">{formatINR(e.expected_cod)}</td>
              <td className="px-3 py-3.5 text-right tabular-nums">
                <div className="whitespace-nowrap font-bold text-[#F5F3FF]">{formatINR(e.total_collection)}</div>
                <div className="mt-1 flex flex-wrap justify-end gap-x-2 text-[10px] text-[#C0B8E0]/85">
                  <span className="whitespace-nowrap">Cash {formatINR(e.cash_amount)}</span>
                  <span className="whitespace-nowrap">Online {formatINR(e.online_amount)}</span>
                </div>
              </td>
              {(() => {
                const pending = computePendingAmount(safeAmount(e.expected_cod), safeAmount(e.total_collection));
                const excess = computeExcessAmount(safeAmount(e.expected_cod), safeAmount(e.total_collection));
                return (
                  <td className="px-3 py-3.5 text-right tabular-nums">
                    {pending > 0 ? <><div className="whitespace-nowrap font-semibold text-[#FBBF24]">-{formatINR(pending)}</div><div className="mt-1 text-[10px] text-[#C0B8E0]/80">Pending</div></>
                      : excess > 0 ? <><div className="whitespace-nowrap font-semibold text-[#22D3EE]">+{formatINR(excess)}</div><div className="mt-1 text-[10px] text-[#C0B8E0]/80">Excess</div></>
                      : <><div className="font-semibold text-[#34D399]">{formatINR(0)}</div><div className="mt-1 text-[10px] text-[#C0B8E0]/80">Matched</div></>}
                  </td>
                );
              })()}
              <td className="whitespace-nowrap px-4 py-3.5 text-center"><StatusBadge status={e.status} size="sm" /></td>
              <td className="whitespace-nowrap px-2 py-3.5">
                <div className="flex items-center justify-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                  <button onClick={() => setViewing(e)} title="View" className="flex h-9 w-9 items-center justify-center rounded-xl text-[#C0B8E0] transition hover:bg-[#22D3EE]/15 hover:text-[#22D3EE] active:scale-95">
                    <Eye className="h-4 w-4" />
                  </button>
                  {canManage && (
                    <button onClick={() => { setEditing(e); setEntryModalOpen(true); }} title="Edit" className="flex h-9 w-9 items-center justify-center rounded-xl text-[#C0B8E0] transition hover:bg-[#8B5CF6]/20 hover:text-[#C4B5FD] active:scale-95">
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {canManage && (
                    <button onClick={() => handleDelete(e)} title="Delete" className="flex h-9 w-9 items-center justify-center rounded-xl text-[#C0B8E0] transition hover:bg-[#F87171]/15 hover:text-[#F87171] active:scale-95">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StaffActivityTable;
