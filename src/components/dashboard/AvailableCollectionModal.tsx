import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { normalizeRecoveryMode,safeAmount } from '@/lib/financeCalculations';
import { formatDate,formatINR } from '@/lib/format';
import { CollectionEntry,Recovery } from '@/types';
import { clsx } from 'clsx';
import { Search } from 'lucide-react';
import React,{ useMemo } from 'react';

export interface AvailableCollectionModalProps {
  open: boolean;
  onClose: () => void;
  metrics: {
    normalCash: number;
    normalOnline: number;
    normalTotal: number;
    cashRec: number;
    onlineRec: number;
    otherRec: number;
    totalRec: number;
    availableCash: number;
    availableOnline: number;
    totalAvailableCollection: number;
  };
  entries: CollectionEntry[];
  recoveries: Recovery[];
  dateStr: string;
  filter: 'all' | 'cash' | 'online' | 'collection_only' | 'recovery_only';
  setFilter: (f: 'all' | 'cash' | 'online' | 'collection_only' | 'recovery_only') => void;
  search: string;
  setSearch: (s: string) => void;
}

export const AvailableCollectionModal: React.FC<AvailableCollectionModalProps> = ({
  open,
  onClose,
  metrics,
  entries,
  recoveries,
  dateStr,
  filter,
  setFilter,
  search,
  setSearch,
}) => {
  const q = search.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    if (filter === 'recovery_only') return [];
    return entries.filter((e) => {
      if (filter === 'cash' && safeAmount(e.cash_amount) <= 0) return false;
      if (filter === 'online' && safeAmount(e.online_amount) <= 0) return false;
      if (!q) return true;
      const name = e.collector?.name?.toLowerCase() ?? '';
      const empId = e.collector?.employee_id?.toLowerCase() ?? '';
      const phone = e.collector?.phone?.toLowerCase() ?? '';
      const rem = (e.remarks || '').toLowerCase();
      return name.includes(q) || empId.includes(q) || phone.includes(q) || rem.includes(q);
    });
  }, [entries, filter, q]);

  const filteredRecoveries = useMemo(() => {
    if (filter === 'collection_only') return [];
    return recoveries.filter((r) => {
      const mode = normalizeRecoveryMode(r.payment_mode);
      if (filter === 'cash' && mode !== 'cash') return false;
      if (filter === 'online' && mode !== 'online') return false;
      if (!q) return true;
      const name = r.collector?.name?.toLowerCase() ?? '';
      const empId = r.collector?.employee_id?.toLowerCase() ?? '';
      const phone = r.collector?.phone?.toLowerCase() ?? '';
      const ref = (r.reference_number || '').toLowerCase();
      const notes = (r.notes || '').toLowerCase();
      return name.includes(q) || empId.includes(q) || phone.includes(q) || ref.includes(q) || notes.includes(q);
    });
  }, [recoveries, filter, q]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Available Collection — Itemized Breakdown"
      subtitle={`Selected Date: ${formatDate(dateStr)} · Total Available: ${formatINR(metrics.totalAvailableCollection)}`}
      size="lg"
      footer={<Button variant="outline" onClick={onClose} className="min-h-[44px]">Close Breakdown</Button>}
    >
      <div className="space-y-5 text-sm">
        {/* Top 3 Metric Group Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Normal Collection */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F5F7FB] p-3.5 space-y-1">
            <p className="text-xs font-bold text-[var(--text-label)] uppercase tracking-wide">Normal Collection</p>
            <p className="text-xl font-extrabold text-[var(--text-primary)] tabular-nums">{formatINR(metrics.normalTotal)}</p>
            <div className="text-xs text-[var(--text-secondary)] pt-1 border-t border-[#E4E4E7] flex justify-between">
              <span>Cash: <strong className="text-[var(--status-success-text)] tabular-nums">{formatINR(metrics.normalCash)}</strong></span>
              <span>Online: <strong className="text-[var(--link-color)] tabular-nums">{formatINR(metrics.normalOnline)}</strong></span>
            </div>
          </div>

          {/* Dues Recovery */}
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 space-y-1">
            <p className="text-xs font-bold text-[var(--link-color)] uppercase tracking-wide">Dues Recovery</p>
            <p className="text-xl font-extrabold text-[var(--text-primary)] tabular-nums">{formatINR(metrics.totalRec)}</p>
            <div className="text-xs text-[var(--text-secondary)] pt-1 border-t border-[#BFDBFE] flex flex-wrap justify-between gap-1">
              <span>Cash: <strong className="text-[var(--status-success-text)] tabular-nums">{formatINR(metrics.cashRec)}</strong></span>
              <span>Online: <strong className="text-[var(--link-color)] tabular-nums">{formatINR(metrics.onlineRec)}</strong></span>
              {metrics.otherRec > 0 && <span>Other: <strong className="text-[var(--text-primary)] tabular-nums">{formatINR(metrics.otherRec)}</strong></span>}
            </div>
          </div>

          {/* Final Available */}
          <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 space-y-1">
            <p className="text-xs font-bold text-[var(--status-success-text)] uppercase tracking-wide">Total Available</p>
            <p className="text-xl font-extrabold text-[var(--status-success-text)] tabular-nums">{formatINR(metrics.totalAvailableCollection)}</p>
            <div className="text-xs text-[var(--text-secondary)] pt-1 border-t border-[#BBF7D0] flex justify-between">
              <span>Avail Cash: <strong className="text-[var(--status-success-text)] tabular-nums">{formatINR(metrics.availableCash)}</strong></span>
              <span>Avail Online: <strong className="text-[var(--link-color)] tabular-nums">{formatINR(metrics.availableOnline)}</strong></span>
            </div>
          </div>
        </div>

        {/* Live Formula Banner */}
        <div className="rounded-2xl bg-[#F5F7FB] border border-[#E4E4E7] p-3.5 text-xs space-y-1">
          <p className="font-bold text-[var(--text-primary)]">Reconciliation Formula Display:</p>
          <p className="text-[var(--text-secondary)]">
            • <strong className="text-[var(--text-primary)]">Available Cash ({formatINR(metrics.availableCash)})</strong> = Cash Collection ({formatINR(metrics.normalCash)}) + Cash Recovery ({formatINR(metrics.cashRec)})
          </p>
          <p className="text-[var(--text-secondary)]">
            • <strong className="text-[var(--text-primary)]">Available Online ({formatINR(metrics.availableOnline)})</strong> = Online Collection ({formatINR(metrics.normalOnline)}) + Online Recovery ({formatINR(metrics.onlineRec)})
          </p>
        </div>

        {/* Modal Controls: Search & Filter Pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee name, ID, phone, reference..."
              className="input-base pl-9 py-2 text-xs min-h-[44px] bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'cash', label: 'Cash Only' },
              { id: 'online', label: 'Online Only' },
              { id: 'collection_only', label: 'Collections' },
              { id: 'recovery_only', label: 'Recoveries' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id as any)}
                className={clsx(
                  'px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 min-h-[36px] border active:scale-95',
                  filter === t.id
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                    : 'bg-white border-[#D4D4D8] text-[var(--text-label)] hover:border-[var(--primary)] hover:text-[var(--link-color)]'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: Itemized Collection Entries */}
        {filteredEntries.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-label)]">
              1. Normal Collection Entries ({filteredEntries.length})
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
              <table className="w-full text-xs bg-white">
                <thead className="bg-[#F8FAFC] text-[var(--text-label)] uppercase tracking-wider font-semibold sticky top-0">
                  <tr>
                    <th className="text-left px-3.5 py-2.5">Employee</th>
                    <th className="text-left px-3.5 py-2.5">Emp ID</th>
                    <th className="text-right px-3.5 py-2.5 text-[var(--status-success-text)]">Cash</th>
                    <th className="text-right px-3.5 py-2.5 text-[var(--link-color)]">Online</th>
                    <th className="text-right px-3.5 py-2.5 font-bold text-[var(--text-primary)]">Total</th>
                    <th className="text-left px-3.5 py-2.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {filteredEntries.map((e) => (
                    <tr key={e.id} className="bg-white hover:bg-[#EFF6FF]/60 transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-[var(--text-primary)]">{e.collector?.name ?? '—'}</td>
                      <td className="px-3.5 py-2.5 font-mono text-[var(--text-secondary)]">{e.collector?.employee_id ?? '—'}</td>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[var(--status-success-text)] tabular-nums">{formatINR(e.cash_amount)}</td>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[var(--link-color)] tabular-nums">{formatINR(e.online_amount)}</td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-[var(--text-primary)] tabular-nums">{formatINR(e.total_collection)}</td>
                      <td className="px-3.5 py-2.5 text-[var(--text-secondary)] italic max-w-[150px] truncate">{e.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Section 2: Itemized Dues Recoveries */}
        {filteredRecoveries.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--link-color)]">
              2. Dues Recoveries Received ({filteredRecoveries.length})
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
              <table className="w-full text-xs bg-white">
                <thead className="bg-[#EFF6FF] text-[var(--link-color)] uppercase tracking-wider font-semibold sticky top-0">
                  <tr>
                    <th className="text-left px-3.5 py-2.5">Date</th>
                    <th className="text-left px-3.5 py-2.5">Employee</th>
                    <th className="text-right px-3.5 py-2.5">Amount</th>
                    <th className="text-center px-3.5 py-2.5">Mode</th>
                    <th className="text-left px-3.5 py-2.5">Reference</th>
                    <th className="text-left px-3.5 py-2.5">Remarks</th>
                    <th className="text-left px-3.5 py-2.5">Due Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {filteredRecoveries.map((r) => {
                    const normMode = normalizeRecoveryMode(r.payment_mode);
                    return (
                      <tr key={r.id} className="bg-white hover:bg-[#EFF6FF]/60 transition-colors">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--text-label)] tabular-nums">{formatDate(r.recovery_date)}</td>
                        <td className="px-3.5 py-2.5">
                          <p className="font-bold text-[var(--text-primary)]">{r.collector?.name ?? '—'}</p>
                          <p className="text-[10px] text-[var(--text-secondary)] font-mono">{r.collector?.employee_id ?? '—'}</p>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-extrabold text-[var(--link-color)] tabular-nums">{formatINR(r.amount)}</td>
                        <td className="px-3.5 py-2.5 text-center">
                          <span className={clsx(
                            'inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ring-1 ring-inset',
                            normMode === 'cash' ? 'bg-[#16A34A]/10 text-[var(--status-success-text)] ring-[#16A34A]/25' :
                            normMode === 'online' ? 'bg-[#2563EB]/10 text-[var(--link-color)] ring-[#2563EB]/25' :
                            'bg-[#F1F5F9] text-[var(--text-label)] ring-[#E4E4E7]'
                          )}>
                            {normMode}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] max-w-[120px] truncate">{r.reference_number || '—'}</td>
                        <td className="px-3.5 py-2.5 text-[var(--text-secondary)] italic max-w-[150px] truncate">{r.notes || '—'}</td>
                        <td className="px-3.5 py-2.5 text-[11px] font-semibold text-[var(--text-primary)]">
                          {r.due?.source === 'manual_old_due' || r.due?.collection_entry_id === null ? 'Manual Old Due' : 'Collection Shortage'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredEntries.length === 0 && filteredRecoveries.length === 0 && (
          <p className="p-6 text-center text-[var(--text-secondary)] text-xs">No records match your filter criteria.</p>
        )}
      </div>
    </Modal>
  );
};

export default AvailableCollectionModal;
