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
        className="rounded-2xl border border-[#E4E4E7] bg-white shadow-dropdown p-4 text-left cursor-pointer hover:border-[#2563EB]/50 transition-colors"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-[#E4E4E7]">
          <div className="h-10 w-10 rounded-full bg-[#EFF6FF] ring-1 ring-inset ring-[#BFDBFE] text-[var(--link-color)] flex items-center justify-center font-bold text-sm shrink-0">
            {entry.collector?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[var(--text-primary)] truncate">{entry.collector?.name ?? '—'}</p>
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="flex items-center gap-1">
                <BadgeCheck className="h-3.5 w-3.5 text-[var(--link-color)]" />
                {entry.collector?.employee_id ?? '—'}
              </span>
              {entry.collector?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {entry.collector.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--text-label)]">Expected COD</p>
            <p className="text-sm font-bold text-[var(--text-primary)] tabular-nums">{formatINR(entry.expected_cod)}</p>
          </div>
          <div className="rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--text-label)]">Total Collection</p>
            <p className="text-sm font-bold text-[var(--text-primary)] tabular-nums">{formatINR(entry.total_collection)}</p>
          </div>
          <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--text-label)]">Cash</p>
            <p className="text-sm font-bold text-[var(--status-success-text)] tabular-nums">{formatINR(entry.cash_amount)}</p>
          </div>
          <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--text-label)]">Online</p>
            <p className="text-sm font-bold text-[var(--link-color)] tabular-nums">{formatINR(entry.online_amount)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex-1 rounded-xl bg-[#F5F7FB] border border-[#E4E4E7] px-3 py-2 text-center">
            <p className="text-[11px] font-medium text-[var(--text-label)]">Gap</p>
            <p className={clsx('text-sm font-bold tabular-nums', entry.gap < 0 ? 'text-[var(--status-danger)]' : entry.gap > 0 ? 'text-[var(--link-color)]' : 'text-[var(--status-success-text)]')}>
              {entry.gap < 0 ? '-' : entry.gap > 0 ? '+' : ''}{formatINR(Math.abs(Number(entry.gap)))}
            </p>
          </div>
          {pending > 0 && (
            <div className="flex-1 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 text-center">
              <p className="text-[11px] font-medium text-[var(--text-label)]">Pending</p>
              <p className="text-sm font-bold text-[var(--status-warning)] tabular-nums">{formatINR(pending)}</p>
            </div>
          )}
          {excess > 0 && (
            <div className="flex-1 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 text-center">
              <p className="text-[11px] font-medium text-[var(--text-label)]">Excess</p>
              <p className="text-sm font-bold text-[var(--link-color)] tabular-nums">{formatINR(excess)}</p>
            </div>
          )}
        </div>

        {hasDenoms && (
          <div className="mt-3 pt-3 border-t border-[#E4E4E7]">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-label)] mb-2">
              <Receipt className="h-3.5 w-3.5 text-[var(--link-color)]" />
              Denomination Breakdown
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {DENOMINATIONS.map((d) => {
                const qty = denom[d.key];
                if (!qty) return null;
                return (
                  <div key={d.key} className="rounded-lg bg-[#F5F7FB] border border-[#E4E4E7] px-2 py-1.5 text-center">
                    <p className="text-[10px] font-medium text-[var(--text-secondary)]">{d.label}</p>
                    <p className="text-xs font-bold text-[var(--text-primary)] tabular-nums">{qty}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {entry.remarks && (
          <div className="mt-3 pt-3 border-t border-[#E4E4E7]">
            <p className="text-xs font-bold text-[var(--status-warning)] mb-1">Remarks</p>
            <p className="text-xs text-[var(--text-primary)] leading-relaxed">{entry.remarks}</p>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-[#E4E4E7] flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--link-color)]">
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
    <div className="hidden w-full max-w-full overflow-x-auto overflow-y-visible md:block bg-white">
      <table className="w-full min-w-[680px] table-fixed text-sm bg-white">
        <colgroup>
          <col className="w-[22%]" /><col className="w-[15%]" /><col className="w-[23%]" />
          <col className="w-[16%]" /><col className="w-[13%]" /><col className="w-[11%]" />
        </colgroup>
        <thead className="bg-[#F8FAFC] text-[var(--text-label)] text-xs uppercase tracking-wider font-semibold sticky top-0 z-10 border-b border-[#E4E4E7]">
          <tr>
            <th className="whitespace-nowrap text-left px-5 py-3.5 font-semibold">Employee</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Expected</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Collection</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-right font-semibold">Difference</th>
            <th className="whitespace-nowrap text-center px-4 py-3.5 font-semibold">Status</th>
            <th className="whitespace-nowrap px-3 py-3.5 text-center font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E4E7] bg-white row-stagger">
          {entries.map((e) => (
            <tr key={e.id} className="group bg-white hover:bg-[#EFF6FF]/60 transition-colors duration-200">
              <td className="px-5 py-3.5 relative">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-[#EFF6FF] ring-1 ring-inset ring-[#BFDBFE] text-[var(--link-color)] flex items-center justify-center font-bold text-xs shrink-0">
                    {e.collector?.name?.charAt(0).toUpperCase() ?? '?'}
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="break-words font-semibold text-[var(--text-primary)]">{e.collector?.name ?? '—'}</div>
                    <div className="mt-1 text-xs font-mono text-[var(--text-secondary)]">{e.collector?.employee_id}</div>
                  </div>
                </div>
                <RowHoverPopup entry={e} onView={() => setViewing(e)} />
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium tabular-nums text-[var(--text-label)]">{formatINR(e.expected_cod)}</td>
              <td className="px-3 py-3.5 text-right tabular-nums">
                <div className="whitespace-nowrap font-bold text-[var(--text-primary)]">{formatINR(e.total_collection)}</div>
                <div className="mt-1 flex flex-wrap justify-end gap-x-2 text-xs text-[var(--text-secondary)]">
                  <span className="whitespace-nowrap">Cash {formatINR(e.cash_amount)}</span>
                  <span className="whitespace-nowrap">Online {formatINR(e.online_amount)}</span>
                </div>
              </td>
              {(() => {
                const pending = computePendingAmount(safeAmount(e.expected_cod), safeAmount(e.total_collection));
                const excess = computeExcessAmount(safeAmount(e.expected_cod), safeAmount(e.total_collection));
                return (
                  <td className="px-3 py-3.5 text-right tabular-nums">
                    {pending > 0 ? <><div className="whitespace-nowrap font-semibold text-[var(--status-warning)]">-{formatINR(pending)}</div><div className="mt-1 text-xs text-[var(--text-secondary)]">Pending</div></>
                      : excess > 0 ? <><div className="whitespace-nowrap font-semibold text-[var(--link-color)]">+{formatINR(excess)}</div><div className="mt-1 text-xs text-[var(--text-secondary)]">Excess</div></>
                      : <><div className="font-semibold text-[var(--status-success-text)]">{formatINR(0)}</div><div className="mt-1 text-xs text-[var(--text-secondary)]">Matched</div></>}
                  </td>
                );
              })()}
              <td className="whitespace-nowrap px-4 py-3.5 text-center"><StatusBadge status={e.status} size="sm" /></td>
              <td className="whitespace-nowrap px-2 py-3.5">
                <div className="flex items-center justify-center gap-0.5">
                  <button onClick={() => setViewing(e)} title="View" className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-label)] transition hover:bg-[#EFF6FF] hover:text-[var(--link-color)] active:scale-95">
                    <Eye className="h-4 w-4" />
                  </button>
                  {canManage && (
                    <button onClick={() => { setEditing(e); setEntryModalOpen(true); }} title="Edit" className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-label)] transition hover:bg-[#EFF6FF] hover:text-[var(--link-color)] active:scale-95">
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {canManage && (
                    <button onClick={() => handleDelete(e)} title="Delete" className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-label)] transition hover:bg-[#FEF2F2] hover:text-[var(--status-danger)] active:scale-95">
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
