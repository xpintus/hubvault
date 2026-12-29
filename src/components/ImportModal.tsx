import { computeGap,computeStatus,computeTotal } from '@/lib/calc';
import { downloadImportTemplate,ImportPreview,parseImportFile } from '@/lib/excel';
import { supabase } from '@/lib/supabase';
import { Collector,EntryStatus } from '@/types';
import { AlertTriangle,CheckCircle2,Download,FileSpreadsheet,Upload,XCircle } from 'lucide-react';
import { useRef,useState } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/primitives';
import { useToast } from './ui/Toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
  collectors: Collector[];
  hubId: string;
  createdById: string;
}

export default function ImportModal({ open, onClose, onImported, collectors, hubId, createdById }: Props) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number; errors: string[] } | null>(null);

  const reset = () => {
    setPreview(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFile = async (file: File) => {
    try {
      const p = await parseImportFile(file);
      setPreview(p);
      setResult(null);
      if (p.totalRows === 0) toast.warning('The uploaded file appears to be empty.');
    } catch {
      toast.error('Could not read the Excel file. Please check the format.');
    }
  };

  const runImport = async () => {
    if (!preview) return;
    setImporting(true);
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    const byEmpId = new Map(collectors.map((c) => [c.employee_id.toLowerCase(), c]));

    for (const row of preview.valid) {
      const collector = byEmpId.get(row.employeeId.toLowerCase());
      if (!collector) {
        failed++;
        errors.push(`Row ${row.rowIndex}: Employee ID "${row.employeeId}" not found in this hub`);
        continue;
      }
      const total = computeTotal(row.cash_amount, row.online_amount);
      const gap = computeGap(total, row.expected_cod);
      const status: EntryStatus = computeStatus(gap, total > 0);
      const { error } = await supabase.from('collection_entries').insert({
        collection_date: row.collection_date,
        collector_id: collector.id,
        hub_id: hubId,
        expected_cod: row.expected_cod,
        cash_amount: row.cash_amount,
        online_amount: row.online_amount,
        online_payment_mode: row.online_amount > 0 ? row.online_payment_mode : null,
        total_collection: total,
        gap,
        status,
        remarks: row.remarks || null,
        created_by: createdById,
        denominations: undefined,
      });
      if (error) {
        failed++;
        errors.push(`Row ${row.rowIndex}: ${error.message}`);
      } else {
        success++;
      }
    }

    setResult({ success, failed, errors });
    setImporting(false);
    if (success > 0) {
      toast.success(`${success} record${success > 1 ? 's' : ''} imported successfully`);
      onImported();
    }
  };

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Import Collections from Excel"
      subtitle="Upload an .xlsx file. Rows are validated before import."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={importing}>
            Close
          </Button>
          <Button variant="ghost" icon={<Download className="h-4 w-4" />} onClick={downloadImportTemplate}>
            Download Template
          </Button>
          {preview && !result && (
            <Button onClick={runImport} loading={importing} disabled={preview.valid.length === 0}>
              Import {preview.valid.length} record{preview.valid.length !== 1 ? 's' : ''}
            </Button>
          )}
        </>
      }
    >
      {!preview && (
        <div
          className="border-2 border-dashed border-[#D4D4D8] bg-[#F5F7FB] rounded-2xl p-10 text-center hover:border-[var(--primary)] hover:bg-[#EFF6FF] transition duration-200 cursor-pointer group"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
        >
          <div className="mx-auto h-16 w-16 rounded-2xl bg-[#EFF6FF] text-[var(--link-color)] flex items-center justify-center mb-4 ring-1 ring-inset ring-[#BFDBFE] group-hover:scale-110 transition-transform duration-200">
            <Upload className="h-8 w-8" />
          </div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">Click to upload or drag and drop</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Excel files only (.xlsx, .xls)</p>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-[var(--text-label)] rounded-xl bg-white px-3 py-2 ring-1 ring-inset ring-[#E4E4E7]">
            <FileSpreadsheet className="h-4 w-4 text-[var(--link-color)]" />
            Need the right format?
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                downloadImportTemplate();
              }}
              className="text-[var(--link-color)] hover:underline font-semibold"
            >
              Download template
            </button>
          </div>
        </div>
      )}

      {preview && !result && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#F5F7FB] border border-[#E4E4E7] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">{preview.totalRows}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">Total Rows</p>
            </div>
            <div className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--status-success-text)] tabular-nums">{preview.valid.length}</p>
              <p className="text-xs text-[var(--status-success-text)] mt-0.5">Valid</p>
            </div>
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--status-danger)] tabular-nums">{preview.failed.length}</p>
              <p className="text-xs text-[var(--status-danger)] mt-0.5">With Errors</p>
            </div>
          </div>

          {preview.failed.length > 0 && (
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-3 max-h-40 overflow-y-auto">
              <p className="text-xs font-semibold text-[var(--status-danger)] mb-2 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" /> Errors found ({preview.failed.length})
              </p>
              <ul className="space-y-1 text-xs text-[var(--status-danger)]">
                {preview.failed.map((r, i) => (
                  <li key={i}>
                    Row {r.rowIndex}: {r.errors.join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.valid.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] mb-2">Preview of valid rows</p>
              <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
                <table className="w-full text-xs bg-white">
                  <thead className="bg-[#F8FAFC] text-[var(--text-label)] sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 font-semibold">Date</th>
                      <th className="text-left px-3 py-2 font-semibold">Employee</th>
                      <th className="text-left px-3 py-2 font-semibold">Emp ID</th>
                      <th className="text-right px-3 py-2 font-semibold">COD</th>
                      <th className="text-right px-3 py-2 font-semibold">Cash</th>
                      <th className="text-right px-3 py-2 font-semibold">Online</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {preview.valid.slice(0, 10).map((r, i) => (
                      <tr key={i} className="bg-white hover:bg-[#EFF6FF]/60 transition">
                        <td className="px-3 py-2 text-[var(--text-label)] tabular-nums">{r.collection_date}</td>
                        <td className="px-3 py-2 text-[var(--text-primary)] font-medium">{r.collectorName}</td>
                        <td className="px-3 py-2 text-[var(--text-secondary)] font-mono">{r.employeeId}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-[var(--text-label)]">{r.expected_cod}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-[var(--status-success-text)]">{r.cash_amount}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-[var(--link-color)]">{r.online_amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.valid.length > 10 && (
                  <p className="text-center text-xs text-[var(--text-secondary)] py-2 bg-[#F8FAFC]">
                    + {preview.valid.length - 10} more valid rows
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-center">
              <div className="mx-auto h-12 w-12 rounded-xl bg-[#16A34A]/15 text-[var(--status-success-text)] flex items-center justify-center mb-3">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="text-3xl font-bold text-[var(--status-success-text)] tabular-nums">{result.success}</p>
              <p className="text-sm text-[var(--status-success-text)] mt-1">Imported successfully</p>
            </div>
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 text-center">
              <div className="mx-auto h-12 w-12 rounded-xl bg-[#DC2626]/15 text-[var(--status-danger)] flex items-center justify-center mb-3">
                <XCircle className="h-7 w-7" />
              </div>
              <p className="text-3xl font-bold text-[var(--status-danger)] tabular-nums">{result.failed}</p>
              <p className="text-sm text-[var(--status-danger)] mt-1">Failed to import</p>
            </div>
          </div>
          {result.errors.length > 0 && (
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3 max-h-40 overflow-y-auto">
              <p className="text-xs font-semibold text-[var(--status-warning)] mb-2">Import errors</p>
              <ul className="space-y-1 text-xs text-[var(--text-primary)]">
                {result.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          <Button variant="outline" onClick={reset} className="w-full">
            Import another file
          </Button>
        </div>
      )}
    </Modal>
  );
}
