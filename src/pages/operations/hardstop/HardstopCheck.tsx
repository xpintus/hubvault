import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  Filter,
  Flame,
  HardDrive,
  History,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { useHub } from '@/lib/hubContext';
import {
  computeHardstopRecords,
  computeHardstopStats,
  exportHardstopExcel,
  filterAndSortHardstopRecords,
  formatDisplayDate,
  getLastScanSourceLabel,
  getTodayISODate,
  HARDSTOP_FIELD_META,
  parseHardstopExcelFile,
  processHardstopRows,
} from '@/lib/hardstop/hardstopEngine';
import {
  deleteHardstopBatch,
  fetchHardstopHistory,
  loadHardstopBatch,
  saveHardstopUpload,
} from '@/lib/hardstop/hardstopService';
import type {
  HardstopAgeFilter,
  HardstopColumnMap,
  HardstopField,
  HardstopFilters,
  HardstopParsedSheet,
  HardstopSortField,
  HardstopShipmentRecord,
  HardstopUploadBatch,
} from '@/types/hardstop';

const DEFAULT_FILTERS: HardstopFilters = {
  search: '',
  status: 'all',
  location: 'all',
  ageFilter: 'all',
  sortField: 'ageingDays',
  sortDirection: 'desc',
};

const PAGE_SIZES = [25, 50, 100, 250];

function formatUploadTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (s === 'OFD') return 'bg-sky-50 text-sky-800 border-sky-200';
  if (s === 'UNDEL') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (s === 'RTO') return 'bg-rose-50 text-rose-800 border-rose-200';
  if (s === 'INWARD') return 'bg-indigo-50 text-indigo-800 border-indigo-200';
  if (s === 'HOLD' || s === 'PENDING') return 'bg-slate-100 text-slate-700 border-slate-200';
  return 'bg-slate-50 text-slate-700 border-slate-200';
}

function getAgeBadgeClass(ageingDays: number): string {
  if (ageingDays <= 1) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (ageingDays === 2) return 'bg-amber-50 text-amber-800 border-amber-200';
  if (ageingDays === 3) return 'bg-orange-50 text-orange-800 border-orange-200';
  return 'bg-red-50 text-red-800 border-red-200';
}

export default function HardstopCheck() {
  const { selectedHub, selectedHubId } = useHub();
  const { profile, user } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hubId = selectedHub?.id || selectedHubId || profile?.hub_id || '';
  const hubName = selectedHub?.name || 'Current Hub';

  const [todayDate, setTodayDate] = useState<Date>(() => new Date());
  const todayIso = useMemo(() => getTodayISODate(todayDate), [todayDate]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [history, setHistory] = useState<HardstopUploadBatch[]>([]);
  const [activeBatch, setActiveBatch] = useState<HardstopUploadBatch | null>(null);
  const [rawRecords, setRawRecords] = useState<HardstopShipmentRecord[]>([]);

  const [filters, setFilters] = useState<HardstopFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [pendingParsed, setPendingParsed] = useState<HardstopParsedSheet | null>(null);
  const [columnMapping, setColumnMapping] = useState<HardstopColumnMap>({});
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showInvalidModal, setShowInvalidModal] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Auto-update ageing date whenever calendar day rolls over or tab regains focus
  useEffect(() => {
    const syncDate = () => {
      const now = new Date();
      setTodayDate((prev) =>
        getTodayISODate(prev) === getTodayISODate(now) ? prev : now
      );
    };
    const interval = window.setInterval(syncDate, 60_000);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  const loadWorkspace = useCallback(
    async (opts?: { showSpinner?: boolean; targetBatchId?: string }) => {
      if (!hubId) {
        setHistory([]);
        setActiveBatch(null);
        setRawRecords([]);
        setLoading(false);
        return;
      }
      if (opts?.showSpinner) setLoading(true);
      else setRefreshing(true);

      try {
        const batches = await fetchHardstopHistory(hubId);
        setHistory(batches);

        if (batches.length === 0) {
          setActiveBatch(null);
          setRawRecords([]);
          return;
        }

        const chosen =
          (opts?.targetBatchId && batches.find((b) => b.id === opts.targetBatchId)) ||
          batches[0];

        const loaded = await loadHardstopBatch(chosen.id, chosen);
        if (loaded) {
          setActiveBatch(loaded.batch);
          setRawRecords(loaded.records);
        } else {
          setActiveBatch(chosen);
          setRawRecords([]);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to load Hardstop Check data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hubId, toast]
  );

  useEffect(() => {
    void loadWorkspace({ showSpinner: true });
  }, [loadWorkspace]);

  // Dynamically recompute ageing & hardstop status based on current date
  const computedRecords = useMemo(
    () => computeHardstopRecords(rawRecords, todayDate),
    [rawRecords, todayDate]
  );

  const stats = useMemo(
    () => computeHardstopStats(computedRecords),
    [computedRecords]
  );

  const statusOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of computedRecords) {
      counts.set(r.status, (counts.get(r.status) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [computedRecords]);

  const locationOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of computedRecords) {
      if (r.location) set.add(r.location);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [computedRecords]);

  const filteredRecords = useMemo(
    () => filterAndSortHardstopRecords(computedRecords, filters),
    [computedRecords, filters]
  );

  const filteredStats = useMemo(
    () => computeHardstopStats(filteredRecords),
    [filteredRecords]
  );

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, safePage, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [filters, pageSize, activeBatch?.id]);

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.status !== 'all' ||
      filters.location !== 'all' ||
      filters.ageFilter !== 'all'
  );

  const handleFileSelected = async (file?: File | null) => {
    if (!file) return;
    setUploadError('');
    setProcessing(true);
    try {
      const parsed = await parseHardstopExcelFile(file);
      setPendingParsed(parsed);
      setColumnMapping(parsed.detectedColumns);
      setShowUploadModal(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to parse Excel file.';
      setUploadError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingParsed) return;
    if (!hubId) {
      toast.error('Please select a hub before uploading.');
      return;
    }
    if (!columnMapping.waybillNo) {
      setUploadError('Please map the Waybill_No column.');
      return;
    }
    if (
      !columnMapping.lastScanDate &&
      !columnMapping.lastDeliveryAttemptDate &&
      !columnMapping.lmInscanDate
    ) {
      setUploadError(
        'Please map at least one date column (Last Delivery Attempt Date, Last Scan Date, or LM Inscan Date).'
      );
      return;
    }

    setUploadError('');
    setProcessing(true);
    try {
      const freshNow = new Date();
      setTodayDate(freshNow);

      const result = processHardstopRows(
        pendingParsed.rows,
        columnMapping,
        pendingParsed.headerRowIndex,
        freshNow
      );

      const saved = await saveHardstopUpload({
        hubId,
        fileName: pendingParsed.fileName,
        uploadedBy: user?.id ?? profile?.id ?? null,
        uploadedByName: profile?.name || profile?.email || 'Hub Staff',
        result,
      });

      setActiveBatch(saved.batch);
      setRawRecords(saved.records);
      setHistory((prev) => [saved.batch, ...prev.filter((b) => b.id !== saved.batch.id)]);
      setFilters(DEFAULT_FILTERS);
      setPendingParsed(null);
      setShowUploadModal(false);

      toast.success(
        `Processed ${result.validCount} active shipments (${result.excludedDelCount} DEL excluded, ${result.duplicateCount} duplicates removed).`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process Excel file.';
      setUploadError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  };

  const handleRefresh = async () => {
    setTodayDate(new Date());
    await loadWorkspace({ targetBatchId: activeBatch?.id });
    toast.success(`Refreshed ageing as of ${formatDisplayDate(getTodayISODate(new Date()))}.`);
  };

  const handleLoadHistoryBatch = async (batch: HardstopUploadBatch) => {
    setShowHistoryModal(false);
    setLoading(true);
    try {
      const loaded = await loadHardstopBatch(batch.id, batch);
      if (!loaded) {
        toast.error('Could not load selected upload.');
        return;
      }
      setTodayDate(new Date());
      setActiveBatch(loaded.batch);
      setRawRecords(loaded.records);
      setFilters(DEFAULT_FILTERS);
      toast.success(`Loaded "${batch.fileName}" with live ageing.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load upload.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistoryBatch = async (batch: HardstopUploadBatch) => {
    const ok = await confirm({
      title: 'Delete upload history?',
      message: `Remove "${batch.fileName}" and its ${batch.validCount} stored shipment records?`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;

    try {
      await deleteHardstopBatch(batch);
      const remaining = history.filter((item) => item.id !== batch.id);
      setHistory(remaining);
      if (activeBatch?.id === batch.id) {
        if (remaining.length > 0) {
          await handleLoadHistoryBatch(remaining[0]);
        } else {
          setActiveBatch(null);
          setRawRecords([]);
        }
      }
      toast.success('Upload removed from history.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete upload.');
    }
  };

  const handleExport = () => {
    if (!filteredRecords.length) {
      toast.error('No records available to export for the current filters.');
      return;
    }
    const parts: string[] = [];
    if (filters.status !== 'all') parts.push(`Status=${filters.status}`);
    if (filters.location !== 'all') parts.push(`Location=${filters.location}`);
    if (filters.ageFilter !== 'all') parts.push(`Age=${filters.ageFilter}`);
    if (filters.search.trim()) parts.push(`Search="${filters.search.trim()}"`);

    exportHardstopExcel(filteredRecords, {
      fileName: activeBatch?.fileName,
      hubName,
      referenceDate: todayDate,
      stats: filteredStats,
      filterSummary: parts.length ? parts.join(', ') : 'All Active Shipments',
    });
    toast.success(`Exported ${filteredRecords.length} shipments to Excel.`);
  };

  const toggleSort = (field: HardstopSortField) => {
    setFilters((prev) => {
      if (prev.sortField === field) {
        return {
          ...prev,
          sortDirection: prev.sortDirection === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        ...prev,
        sortField: field,
        sortDirection: field === 'ageingDays' ? 'desc' : field === 'lastScanDate' ? 'asc' : 'asc',
      };
    });
  };

  const setAgeCardFilter = (ageFilter: HardstopAgeFilter) => {
    setFilters((prev) => ({
      ...prev,
      ageFilter: prev.ageFilter === ageFilter ? 'all' : ageFilter,
    }));
  };

  const copyWaybill = async (waybill: string) => {
    try {
      await navigator.clipboard.writeText(waybill);
      toast.success(`Copied ${waybill}`);
    } catch {
      toast.error('Unable to copy waybill number.');
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFileSelected(file);
  };

  const missingRequiredColumns = useMemo(() => {
    if (!pendingParsed) return [];
    const missing: string[] = [];
    if (!columnMapping.waybillNo) missing.push('Waybill_No');
    if (
      !columnMapping.lastScanDate &&
      !columnMapping.lastDeliveryAttemptDate &&
      !columnMapping.lmInscanDate
    ) {
      missing.push('Last Scan / Attempt / LM Inscan Date');
    }
    return missing;
  }, [pendingParsed, columnMapping]);

  const sortPresetValue = `${filters.sortField}:${filters.sortDirection}`;
  const handleSortPresetChange = (value: string) => {
    const [sortField, sortDirection] = value.split(':') as [HardstopSortField, 'asc' | 'desc'];
    setFilters((prev) => ({ ...prev, sortField, sortDirection }));
  };

  const shareOfTotal = (count: number) =>
    stats.totalShipments > 0 ? `${Math.round((count / stats.totalShipments) * 100)}%` : '0%';

  const rangeStart = filteredRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, filteredRecords.length);

  return (
    <div className="space-y-5">
      {/* Hidden file input reused for Upload / Re-upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(e) => void handleFileSelected(e.target.files?.[0])}
      />

      {/* Navy Blue SaaS Header Banner */}
      <section className="overflow-hidden rounded-2xl border border-[#101D36]/15 bg-[#101D36] text-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-100">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
                Hub Operations · Ageing Monitor
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-400/15 px-2.5 py-1 text-[10px] font-semibold text-sky-100">
                <CalendarDays className="h-3 w-3" />
                Ageing as of {formatDisplayDate(todayIso)}
              </span>
              {activeBatch && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
                  {activeBatch.storageSource === 'supabase' ? (
                    <>
                      <Cloud className="h-3 w-3 text-emerald-300" /> Cloud Synced
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-3 w-3 text-sky-200" /> Local Saved
                    </>
                  )}
                </span>
              )}
            </div>

            <div>
              <h2 className="text-2xl font-black tracking-tight sm:text-[26px]">Hardstop Check</h2>
              <p className="mt-1 max-w-2xl text-xs text-slate-200/85 sm:text-sm">
                Upload shipment reports to exclude <span className="font-bold text-white">DEL</span>{' '}
                records, deduplicate waybills, and track 2+ days aged shipments automatically.
              </p>
            </div>

            {activeBatch && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-slate-200/80">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-300" />
                  {activeBatch.fileName}
                </span>
                <span>Uploaded {formatUploadTimestamp(activeBatch.uploadedAt)}</span>
                <span>Hub: {hubName}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw className={clsx('h-4 w-4', refreshing && 'animate-spin')} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <History className="h-4 w-4" />
              History
              {history.length > 0 && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                  {history.length}
                </span>
              )}
            </button>

            {activeBatch && (
              <button
                type="button"
                onClick={handleExport}
                disabled={filteredRecords.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Export Excel
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#101D36] shadow-sm transition hover:bg-sky-50 disabled:opacity-60"
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              {activeBatch ? 'Re-upload Excel' : 'Upload Excel'}
            </button>
          </div>
        </div>
      </section>

      {/* Inline error banner */}
      {uploadError && !showUploadModal && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadError('')}
            className="rounded-lg p-1 text-red-600 hover:bg-red-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Initial Loading State */}
      {loading ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#101D36]" />
          <p className="mt-3 text-sm font-bold text-[#101D36]">Loading Hardstop workspace…</p>
          <p className="mt-1 text-xs text-slate-500">Checking latest uploads and recalculating ageing.</p>
        </div>
      ) : !activeBatch ? (
        /* Empty Upload Card */
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={clsx(
            'rounded-2xl border-2 border-dashed bg-white p-8 text-center shadow-sm transition sm:p-12',
            isDragging
              ? 'border-[#1E3A5F] bg-sky-50/70'
              : 'border-slate-300 hover:border-[#1E3A5F]/60'
          )}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#101D36] text-white shadow-sm">
            <FileSpreadsheet className="h-8 w-8" />
          </div>
          <h3 className="mt-5 text-xl font-black text-[#101D36]">Upload Shipment Excel File</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Drag and drop an <span className="font-semibold text-[#101D36]">.xlsx</span> or{' '}
            <span className="font-semibold text-[#101D36]">.xls</span> file here, or browse from your
            computer. Columns are detected automatically.
          </p>

          <div className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-1.5">
            {[
              'Waybill_No',
              'Status',
              'Location',
              'LM_Inscan_Date',
              'Age_Of_Shipment',
              'Last_Delivery_Attempt_Date',
              'Consignee_Name',
              'City',
            ].map((col) => (
              <span
                key={col}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#101D36]"
              >
                {col}
              </span>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#101D36] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B3158] disabled:opacity-60"
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              Choose Excel File
            </button>
          </div>

          <div className="mx-auto mt-8 grid max-w-3xl gap-3 border-t border-slate-100 pt-6 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-bold text-[#101D36]">All Active Statuses</p>
              <p className="mt-1 text-[11px] text-slate-600">
                Includes INWARD, OFD, UNDEL, RTO &amp; more. Only <strong className="text-slate-800">DEL</strong> is excluded.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-bold text-[#101D36]">Smart Ageing Fallback</p>
              <p className="mt-1 text-[11px] text-slate-600">
                Uses Last Scan Date (or Last Delivery Attempt Date), falling back to LM Inscan Date.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-bold text-[#101D36]">Auto-Updated Daily</p>
              <p className="mt-1 text-[11px] text-slate-600">
                Ageing updates automatically with the current date. 0–1 Day = Normal, 2+ Days = Hardstop.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* 6 Clickable Dashboard KPI Cards */}
          <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              {
                key: 'all' as HardstopAgeFilter,
                label: 'Total Shipments',
                sublabel: 'Active (excl. DEL)',
                value: stats.totalShipments,
                share: '100%',
                icon: Package,
                accentBar: 'bg-[#101D36]',
                iconWrap: 'bg-[#101D36]/10 text-[#101D36]',
                valueText: 'text-[#101D36]',
                activeRing: 'border-[#101D36] ring-2 ring-[#101D36]/15',
              },
              {
                key: 'normal' as HardstopAgeFilter,
                label: 'Normal Shipments',
                sublabel: '0–1 Day ageing',
                value: stats.normalCount,
                share: shareOfTotal(stats.normalCount),
                icon: ShieldCheck,
                accentBar: 'bg-emerald-600',
                iconWrap: 'bg-emerald-50 text-emerald-700',
                valueText: 'text-emerald-700',
                activeRing: 'border-emerald-500 ring-2 ring-emerald-500/20',
              },
              {
                key: 'hardstop' as HardstopAgeFilter,
                label: 'Hardstop Shipments',
                sublabel: '2+ Days ageing',
                value: stats.hardstopCount,
                share: shareOfTotal(stats.hardstopCount),
                icon: ShieldAlert,
                accentBar: 'bg-rose-600',
                iconWrap: 'bg-rose-50 text-rose-700',
                valueText: 'text-rose-700',
                activeRing: 'border-rose-500 ring-2 ring-rose-500/20',
              },
              {
                key: '2' as HardstopAgeFilter,
                label: '2 Days',
                sublabel: 'Hardstop bucket',
                value: stats.day2Count,
                share: shareOfTotal(stats.day2Count),
                icon: Clock,
                accentBar: 'bg-amber-500',
                iconWrap: 'bg-amber-50 text-amber-700',
                valueText: 'text-amber-700',
                activeRing: 'border-amber-500 ring-2 ring-amber-500/20',
              },
              {
                key: '3' as HardstopAgeFilter,
                label: '3 Days',
                sublabel: 'Escalated bucket',
                value: stats.day3Count,
                share: shareOfTotal(stats.day3Count),
                icon: AlertTriangle,
                accentBar: 'bg-orange-500',
                iconWrap: 'bg-orange-50 text-orange-700',
                valueText: 'text-orange-700',
                activeRing: 'border-orange-500 ring-2 ring-orange-500/20',
              },
              {
                key: '4+' as HardstopAgeFilter,
                label: '4+ Days',
                sublabel: 'Critical ageing',
                value: stats.day4PlusCount,
                share: shareOfTotal(stats.day4PlusCount),
                icon: Flame,
                accentBar: 'bg-red-600',
                iconWrap: 'bg-red-50 text-red-700',
                valueText: 'text-red-700',
                activeRing: 'border-red-600 ring-2 ring-red-500/20',
              },
            ].map((card) => {
              const Icon = card.icon;
              const isSelected =
                card.key === 'all'
                  ? filters.ageFilter === 'all'
                  : filters.ageFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() =>
                    card.key === 'all'
                      ? setFilters((prev) => ({ ...prev, ageFilter: 'all' }))
                      : setAgeCardFilter(card.key)
                  }
                  className={clsx(
                    'group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
                    isSelected ? card.activeRing : 'border-slate-200'
                  )}
                >
                  <span className={clsx('absolute inset-x-0 top-0 h-1', card.accentBar)} />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-snug text-slate-700">{card.label}</p>
                      <p className="mt-0.5 text-[10px] font-medium text-slate-500">{card.sublabel}</p>
                    </div>
                    <span className={clsx('shrink-0 rounded-xl p-2', card.iconWrap)}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className={clsx('text-2xl font-black tabular-nums tracking-tight', card.valueText)}>
                      {card.value.toLocaleString('en-IN')}
                    </span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">
                      {card.share}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Data Quality & Upload Audit Strip */}
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700">
                <Database className="h-3.5 w-3.5 text-[#101D36]" />
                Uploaded Rows:{' '}
                <strong className="tabular-nums text-[#101D36]">
                  {activeBatch.totalRows.toLocaleString('en-IN')}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Valid:{' '}
                <strong className="tabular-nums">
                  {activeBatch.validCount.toLocaleString('en-IN')}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => activeBatch.invalidCount > 0 && setShowInvalidModal(true)}
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold transition',
                  activeBatch.invalidCount > 0
                    ? 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
                    : 'border-slate-200 bg-slate-50 text-slate-600 cursor-default'
                )}
              >
                <AlertCircle className="h-3.5 w-3.5" />
                Invalid:{' '}
                <strong className="tabular-nums">
                  {activeBatch.invalidCount.toLocaleString('en-IN')}
                </strong>
                {activeBatch.invalidCount > 0 && (
                  <span className="underline">View</span>
                )}
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 font-semibold text-sky-900">
                Excluded DEL:{' '}
                <strong className="tabular-nums">
                  {activeBatch.excludedDelCount.toLocaleString('en-IN')}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-900">
                Duplicates Removed:{' '}
                <strong className="tabular-nums">
                  {activeBatch.duplicateCount.toLocaleString('en-IN')}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Auto-updating ageing daily
              </span>
            </div>
          </section>

          {/* Main Data Table Card */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Filters Toolbar */}
            <div className="border-b border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="grid flex-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {/* Search */}
                  <div className="relative sm:col-span-2 lg:col-span-2">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={filters.search}
                      onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                      placeholder="Search Waybill No, consignee, city..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-xs font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#101D36] focus:ring-2 focus:ring-[#101D36]/10"
                    />
                    {filters.search && (
                      <button
                        type="button"
                        onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <select
                    aria-label="Filter by status"
                    value={filters.status}
                    onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#101D36] focus:ring-2 focus:ring-[#101D36]/10"
                  >
                    <option value="all">All Statuses ({statusOptions.length})</option>
                    {statusOptions.map(([status, count]) => (
                      <option key={status} value={status}>
                        {status} ({count})
                      </option>
                    ))}
                  </select>

                  {/* Location Filter */}
                  <select
                    aria-label="Filter by location"
                    value={filters.location}
                    onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#101D36] focus:ring-2 focus:ring-[#101D36]/10"
                  >
                    <option value="all">All Locations ({locationOptions.length})</option>
                    {locationOptions.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>

                  {/* Ageing Filter */}
                  <select
                    aria-label="Filter by ageing"
                    value={filters.ageFilter}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        ageFilter: e.target.value as HardstopAgeFilter,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#101D36] focus:ring-2 focus:ring-[#101D36]/10"
                  >
                    <option value="all">All Ageing</option>
                    <option value="normal">Normal (0–1 Day)</option>
                    <option value="hardstop">Hardstop (2+ Days)</option>
                    <option value="0">0 Day</option>
                    <option value="1">1 Day</option>
                    <option value="2">2 Days</option>
                    <option value="3">3 Days</option>
                    <option value="4+">4+ Days</option>
                  </select>
                </div>

                {/* Right Controls: Sort + Reset + Export */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Sort shipments"
                    value={sortPresetValue}
                    onChange={(e) => handleSortPresetChange(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#101D36] focus:ring-2 focus:ring-[#101D36]/10"
                  >
                    <option value="ageingDays:desc">Ageing: High to Low</option>
                    <option value="ageingDays:asc">Ageing: Low to High</option>
                    <option value="lastScanDate:asc">Last Scan Date: Oldest First</option>
                    <option value="lastScanDate:desc">Last Scan Date: Newest First</option>
                    <option value="waybillNo:asc">Waybill No: A–Z</option>
                    <option value="status:asc">Status: A–Z</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleExport}
                    disabled={filteredRecords.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#101D36] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B3158] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Filtered
                  </button>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600">
                  <Filter className="h-3.5 w-3.5 text-[#101D36]" />
                  <span>
                    Showing <strong className="text-[#101D36]">{filteredRecords.length.toLocaleString('en-IN')}</strong> of{' '}
                    <strong className="text-[#101D36]">{stats.totalShipments.toLocaleString('en-IN')}</strong> active shipments
                    {' · '}
                    <span className="text-rose-700 font-semibold">{filteredStats.hardstopCount} Hardstop</span>
                    {' · '}
                    <span className="text-emerald-700 font-semibold">{filteredStats.normalCount} Normal</span>
                  </span>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[960px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-[#F8FAFC] text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('waybillNo')}
                        className="inline-flex items-center gap-1 hover:text-[#101D36]"
                      >
                        Waybill No
                        <ArrowUpDown
                          className={clsx(
                            'h-3 w-3',
                            filters.sortField === 'waybillNo' && 'text-[#101D36]'
                          )}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('status')}
                        className="inline-flex items-center gap-1 hover:text-[#101D36]"
                      >
                        Status
                        <ArrowUpDown
                          className={clsx(
                            'h-3 w-3',
                            filters.sortField === 'status' && 'text-[#101D36]'
                          )}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('lastScanDate')}
                        className="inline-flex items-center gap-1 hover:text-[#101D36]"
                      >
                        Last Scan Date
                        <ArrowUpDown
                          className={clsx(
                            'h-3 w-3',
                            filters.sortField === 'lastScanDate' && 'text-[#101D36]'
                          )}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleSort('ageingDays')}
                        className="inline-flex items-center gap-1 hover:text-[#101D36]"
                      >
                        Ageing Days
                        <ArrowUpDown
                          className={clsx(
                            'h-3 w-3',
                            filters.sortField === 'ageingDays' && 'text-[#101D36]'
                          )}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Hardstop Status</th>
                    <th className="px-4 py-3.5">Consignee Name</th>
                    <th className="px-4 py-3.5">City</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedRecords.length > 0 ? (
                    paginatedRecords.map((rec) => (
                      <tr
                        key={rec.id}
                        className="group transition-colors hover:bg-slate-50/90"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-[#101D36]">
                              {rec.waybillNo}
                            </span>
                            <button
                              type="button"
                              onClick={() => void copyWaybill(rec.waybillNo)}
                              title="Copy Waybill No"
                              className="rounded p-1 text-slate-300 opacity-0 transition hover:bg-slate-200 hover:text-[#101D36] group-hover:opacity-100"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={clsx(
                              'inline-flex rounded-md border px-2 py-0.5 text-[11px] font-bold',
                              getStatusBadgeClass(rec.status)
                            )}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium">
                          {rec.location || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-800">
                              {formatDisplayDate(rec.lastScanDate)}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {getLastScanSourceLabel(rec.lastScanSource)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={clsx(
                              'inline-flex min-w-[64px] items-center justify-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums',
                              getAgeBadgeClass(rec.ageingDays)
                            )}
                          >
                            {rec.ageingDays} {rec.ageingDays === 1 ? 'Day' : 'Days'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {rec.hardstopStatus === 'Hardstop' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                              <ShieldAlert className="h-3 w-3" />
                              Hardstop
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <ShieldCheck className="h-3 w-3" />
                              Normal
                            </span>
                          )}
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3.5 font-medium text-slate-700">
                          {rec.consigneeName || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{rec.city || '—'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-4 py-14 text-center">
                        <Search className="mx-auto h-7 w-7 text-slate-300" />
                        <p className="mt-2 text-sm font-bold text-slate-700">
                          No shipments match your filters
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Try clearing search or changing status / ageing filters.
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={() => setFilters(DEFAULT_FILTERS)}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#101D36] hover:bg-slate-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset Filters
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="divide-y divide-slate-100 md:hidden">
              {paginatedRecords.length > 0 ? (
                paginatedRecords.map((rec) => (
                  <div key={rec.id} className="space-y-2.5 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-black text-[#101D36]">
                            {rec.waybillNo}
                          </span>
                          <button
                            type="button"
                            onClick={() => void copyWaybill(rec.waybillNo)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={clsx(
                              'inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold',
                              getStatusBadgeClass(rec.status)
                            )}
                          >
                            {rec.status}
                          </span>
                          <span
                            className={clsx(
                              'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-extrabold tabular-nums',
                              getAgeBadgeClass(rec.ageingDays)
                            )}
                          >
                            {rec.ageingDays} {rec.ageingDays === 1 ? 'Day' : 'Days'}
                          </span>
                        </div>
                      </div>
                      {rec.hardstopStatus === 'Hardstop' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                          <ShieldAlert className="h-3 w-3" /> Hardstop
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Normal
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">Location</p>
                        <p className="mt-0.5 flex items-center gap-1 font-medium text-slate-700">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {rec.location || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">Last Scan</p>
                        <p className="mt-0.5 font-semibold text-slate-800">
                          {formatDisplayDate(rec.lastScanDate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">Consignee</p>
                        <p className="mt-0.5 truncate font-medium text-slate-700">
                          {rec.consigneeName || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">City</p>
                        <p className="mt-0.5 font-medium text-slate-700">{rec.city || '—'}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-12 text-center">
                  <p className="text-sm font-bold text-slate-700">No shipments match your filters</p>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span>
                  Showing <strong className="text-[#101D36] tabular-nums">{rangeStart}</strong>–
                  <strong className="text-[#101D36] tabular-nums">{rangeEnd}</strong> of{' '}
                  <strong className="text-[#101D36] tabular-nums">
                    {filteredRecords.length.toLocaleString('en-IN')}
                  </strong>
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500">Rows:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 outline-none focus:border-[#101D36]"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage(1)}
                  disabled={safePage <= 1}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  First
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  aria-label="Previous page"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2.5 text-xs font-bold tabular-nums text-[#101D36]">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  aria-label="Next page"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage(totalPages)}
                  disabled={safePage >= totalPages}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Column Detection & Confirm Import Modal */}
      <Modal
        open={showUploadModal}
        onClose={() => {
          if (!processing) {
            setShowUploadModal(false);
            setPendingParsed(null);
            setUploadError('');
          }
        }}
        title="Verify Detected Excel Columns"
        subtitle={
          pendingParsed
            ? `${pendingParsed.fileName} · Sheet "${pendingParsed.sheetName}" · ${pendingParsed.rows.length.toLocaleString('en-IN')} rows detected`
            : undefined
        }
        size="xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500">
              {missingRequiredColumns.length > 0
                ? `Missing: ${missingRequiredColumns.join(', ')}`
                : 'Ready to process. DEL status excluded, duplicates removed.'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowUploadModal(false);
                  setPendingParsed(null);
                  setUploadError('');
                }}
                disabled={processing}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmImport()}
                disabled={processing || missingRequiredColumns.length > 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#101D36] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B3158] disabled:opacity-50"
              >
                {processing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Process &amp; Load Dashboard
              </button>
            </div>
          </div>
        }
      >
        {pendingParsed && (
          <div className="space-y-4">
            {uploadError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                {uploadError}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HARDSTOP_FIELD_META.map((meta) => {
                const selectedHeader = columnMapping[meta.field] ?? '';
                const matched = Boolean(selectedHeader);
                return (
                  <label
                    key={meta.field}
                    className={clsx(
                      'block rounded-xl border p-3 transition',
                      matched
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : meta.required
                        ? 'border-red-200 bg-red-50/40'
                        : 'border-slate-200 bg-slate-50/60'
                    )}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#101D36]">
                        {meta.label}
                        {meta.required && <span className="ml-0.5 text-red-500">*</span>}
                      </span>
                      {matched ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Auto
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold text-slate-400">Optional</span>
                      )}
                    </div>
                    <select
                      value={selectedHeader}
                      onChange={(e) => {
                        const val = e.target.value;
                        setColumnMapping((prev) => {
                          const next: HardstopColumnMap = { ...prev };
                          if (val) next[meta.field as HardstopField] = val;
                          else delete next[meta.field as HardstopField];
                          return next;
                        });
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#101D36]"
                    >
                      <option value="">— Not mapped —</option>
                      {pendingParsed.headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <strong className="text-[#101D36]">Calculation Rule:</strong> Last Scan Date uses{' '}
              <code>Last_Scan_Date</code> → <code>Last_Delivery_Attempt_Date</code> →{' '}
              <code>LM_Inscan_Date</code> fallback. Ageing updates automatically from today&apos;s date (
              {formatDisplayDate(todayIso)}). Only <strong>DEL</strong> status is excluded; INWARD, OFD,
              UNDEL, RTO &amp; all other statuses are included.
            </div>
          </div>
        )}
      </Modal>

      {/* Upload History Modal */}
      <Modal
        open={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title="Hardstop Upload History"
        subtitle={`Saved uploads for ${hubName}. Clicking Load recalculates ageing using today's date.`}
        size="xl"
      >
        {history.length === 0 ? (
          <div className="py-12 text-center">
            <History className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-slate-700">No uploads yet</p>
            <p className="mt-1 text-xs text-slate-500">Upload an Excel file to build history.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.map((item) => {
              const isCurrent = activeBatch?.id === item.id;
              return (
                <div
                  key={item.id}
                  className={clsx(
                    'flex flex-col gap-3 rounded-xl border p-4 transition sm:flex-row sm:items-center sm:justify-between',
                    isCurrent
                      ? 'border-[#101D36] bg-sky-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="truncate text-sm font-bold text-[#101D36]">
                        {item.fileName}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#101D36] px-2 py-0.5 text-[10px] font-bold text-white">
                          Active
                        </span>
                      )}
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {item.storageSource === 'supabase' ? 'Cloud' : 'Local'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {formatUploadTimestamp(item.uploadedAt)} · by {item.uploadedByName}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-bold">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                        Rows: {item.totalRows}
                      </span>
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">
                        Valid: {item.validCount}
                      </span>
                      <span className="rounded bg-red-50 px-2 py-0.5 text-red-700">
                        Invalid: {item.invalidCount}
                      </span>
                      <span className="rounded bg-sky-50 px-2 py-0.5 text-sky-700">
                        DEL Excl: {item.excludedDelCount}
                      </span>
                      <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">
                        Dup: {item.duplicateCount}
                      </span>
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700">
                        Hardstop (upload day): {item.hardstopCount}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleLoadHistoryBatch(item)}
                      disabled={isCurrent}
                      className="rounded-xl bg-[#101D36] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1B3158] disabled:opacity-40"
                    >
                      {isCurrent ? 'Loaded' : 'Load'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteHistoryBatch(item)}
                      aria-label={`Delete ${item.fileName}`}
                      className="rounded-xl border border-red-200 bg-white p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* Invalid Rows Inspection Modal */}
      <Modal
        open={showInvalidModal}
        onClose={() => setShowInvalidModal(false)}
        title="Invalid Records"
        subtitle={
          activeBatch
            ? `Showing ${activeBatch.invalidRowsSample.length} of ${activeBatch.invalidCount} invalid rows from "${activeBatch.fileName}".`
            : undefined
        }
        size="lg"
      >
        {activeBatch?.invalidRowsSample.length ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Excel Row</th>
                  <th className="px-3 py-2.5">Waybill No</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {activeBatch.invalidRowsSample.map((row, idx) => (
                  <tr key={`${row.row}-${idx}`}>
                    <td className="px-3 py-2 font-mono text-slate-500">{row.row}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-800">
                      {row.waybillNo || '—'}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{row.status}</td>
                    <td className="px-3 py-2 text-red-700 font-medium">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">No invalid rows recorded.</p>
        )}
      </Modal>
    </div>
  );
}
