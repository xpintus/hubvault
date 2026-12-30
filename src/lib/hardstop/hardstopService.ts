import Dexie, { Table } from 'dexie';
import { supabase } from '@/lib/supabase';
import type {
  HardstopBatchWithRecords,
  HardstopProcessResult,
  HardstopShipmentRecord,
  HardstopUploadBatch,
} from '@/types/hardstop';

const CHUNK_SIZE = 500;
const PAGE_SIZE = 1000;
const MAX_INVALID_SAMPLE = 200;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface StoredLocalBatch extends HardstopUploadBatch {
  records: HardstopShipmentRecord[];
}

class HardstopLocalDB extends Dexie {
  batches!: Table<StoredLocalBatch, string>;

  constructor() {
    super('HubVaultHardstopLocalDB');
    this.version(1).stores({
      batches: 'id, hubId, uploadedAt',
    });
  }
}

const hasIndexedDB = typeof window !== 'undefined' && typeof indexedDB !== 'undefined';
let localDbInstance: HardstopLocalDB | null = null;
const memoryFallback = new Map<string, StoredLocalBatch>();

function getLocalDb(): HardstopLocalDB | null {
  if (!hasIndexedDB) return null;
  if (!localDbInstance) {
    localDbInstance = new HardstopLocalDB();
  }
  return localDbInstance;
}

async function saveLocalBatch(batch: HardstopUploadBatch, records: HardstopShipmentRecord[]) {
  const entry: StoredLocalBatch = { ...batch, records, storageSource: 'local' };
  const db = getLocalDb();
  if (db) {
    await db.batches.put(entry);
    // Keep max 30 local batches per hub to stay tidy
    const all = await db.batches.where('hubId').equals(batch.hubId).sortBy('uploadedAt');
    if (all.length > 30) {
      const toDelete = all.slice(0, all.length - 30).map((b) => b.id);
      await db.batches.bulkDelete(toDelete);
    }
    return;
  }
  memoryFallback.set(entry.id, entry);
}

async function listLocalBatches(hubId: string): Promise<HardstopUploadBatch[]> {
  const db = getLocalDb();
  const rows = db
    ? await db.batches.where('hubId').equals(hubId).toArray()
    : Array.from(memoryFallback.values()).filter((b) => b.hubId === hubId);

  return rows
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    .map(({ records: _records, ...meta }) => ({ ...meta, storageSource: 'local' }));
}

async function getLocalBatchWithRecords(batchId: string): Promise<HardstopBatchWithRecords | null> {
  const db = getLocalDb();
  const entry = db ? await db.batches.get(batchId) : memoryFallback.get(batchId);
  if (!entry) return null;
  const { records, ...batch } = entry;
  return { batch: { ...batch, storageSource: 'local' }, records: records ?? [] };
}

async function deleteLocalBatch(batchId: string): Promise<void> {
  const db = getLocalDb();
  if (db) {
    await db.batches.delete(batchId);
  }
  memoryFallback.delete(batchId);
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function mapSupabaseBatch(row: Record<string, unknown>): HardstopUploadBatch {
  return {
    id: String(row.id),
    hubId: String(row.hub_id),
    fileName: String(row.file_name || 'Hardstop_Upload.xlsx'),
    uploadedBy: row.uploaded_by ? String(row.uploaded_by) : null,
    uploadedByName: String(row.uploaded_by_name || 'Hub Staff'),
    uploadedAt: String(row.uploaded_at || row.created_at || new Date().toISOString()),
    totalRows: Number(row.total_rows ?? 0),
    validCount: Number(row.valid_count ?? 0),
    invalidCount: Number(row.invalid_count ?? 0),
    excludedDelCount: Number(row.excluded_del_count ?? 0),
    duplicateCount: Number(row.duplicate_count ?? 0),
    normalCount: Number(row.normal_count ?? 0),
    hardstopCount: Number(row.hardstop_count ?? 0),
    detectedColumns: (row.detected_columns as HardstopUploadBatch['detectedColumns']) ?? {},
    invalidRowsSample: Array.isArray(row.invalid_rows_sample)
      ? (row.invalid_rows_sample as HardstopUploadBatch['invalidRowsSample'])
      : [],
    storageSource: 'supabase',
  };
}

function mapSupabaseShipment(row: Record<string, unknown>): HardstopShipmentRecord {
  return {
    id: String(row.id),
    waybillNo: String(row.waybill_no || ''),
    status: String(row.status || 'UNSPECIFIED'),
    location: String(row.location || ''),
    lmInscanDate: row.lm_inscan_date ? String(row.lm_inscan_date).slice(0, 10) : null,
    lastDeliveryAttemptDate: row.last_delivery_attempt_date
      ? String(row.last_delivery_attempt_date).slice(0, 10)
      : null,
    lastScanDate: row.last_scan_date ? String(row.last_scan_date).slice(0, 10) : null,
    lastScanSource:
      (row.last_scan_source as HardstopShipmentRecord['lastScanSource']) || 'lm_inscan_date',
    reportedAge: row.reported_age == null ? null : Number(row.reported_age),
    consigneeName: String(row.consignee_name || ''),
    city: String(row.city || ''),
    sourceRow: Number(row.source_row ?? 0),
  };
}

export async function fetchHardstopHistory(hubId: string): Promise<HardstopUploadBatch[]> {
  if (!hubId) return [];

  const localItems = await listLocalBatches(hubId).catch(() => []);
  if (!UUID_RE.test(hubId)) return localItems;

  try {
    const { data, error } = await supabase
      .from('hardstop_upload_batches')
      .select('*')
      .eq('hub_id', hubId)
      .order('uploaded_at', { ascending: false })
      .limit(50);

    if (error || !data) {
      return localItems;
    }

    const remoteItems = data.map((row) => mapSupabaseBatch(row as Record<string, unknown>));
    const remoteIds = new Set(remoteItems.map((b) => b.id));
    const merged = [
      ...remoteItems,
      ...localItems.filter((item) => !remoteIds.has(item.id)),
    ];
    return merged.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  } catch {
    return localItems;
  }
}

export async function loadHardstopBatch(
  batchId: string,
  knownBatch?: HardstopUploadBatch
): Promise<HardstopBatchWithRecords | null> {
  if (knownBatch?.storageSource === 'local') {
    return getLocalBatchWithRecords(batchId);
  }

  try {
    let batchMeta = knownBatch;
    if (!batchMeta) {
      const { data: batchRow, error: batchError } = await supabase
        .from('hardstop_upload_batches')
        .select('*')
        .eq('id', batchId)
        .maybeSingle();
      if (batchError || !batchRow) {
        return getLocalBatchWithRecords(batchId);
      }
      batchMeta = mapSupabaseBatch(batchRow as Record<string, unknown>);
    }

    const allRows: HardstopShipmentRecord[] = [];
    let offset = 0;
    while (true) {
      const { data: page, error: pageError } = await supabase
        .from('hardstop_shipments')
        .select('*')
        .eq('batch_id', batchId)
        .order('last_scan_date', { ascending: true })
        .range(offset, offset + PAGE_SIZE - 1);

      if (pageError || !page) {
        const localFallback = await getLocalBatchWithRecords(batchId);
        return localFallback;
      }

      for (const r of page) {
        allRows.push(mapSupabaseShipment(r as Record<string, unknown>));
      }
      if (page.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return { batch: batchMeta, records: allRows };
  } catch {
    return getLocalBatchWithRecords(batchId);
  }
}

export async function saveHardstopUpload(params: {
  hubId: string;
  fileName: string;
  uploadedBy: string | null;
  uploadedByName: string;
  result: HardstopProcessResult;
}): Promise<HardstopBatchWithRecords> {
  const { hubId, fileName, uploadedBy, uploadedByName, result } = params;
  const batchId = makeUuid();
  const uploadedAt = new Date().toISOString();
  const invalidSample = result.invalidRows.slice(0, MAX_INVALID_SAMPLE);

  const batch: HardstopUploadBatch = {
    id: batchId,
    hubId,
    fileName,
    uploadedBy,
    uploadedByName: uploadedByName || 'Hub Staff',
    uploadedAt,
    totalRows: result.totalRows,
    validCount: result.validCount,
    invalidCount: result.invalidCount,
    excludedDelCount: result.excludedDelCount,
    duplicateCount: result.duplicateCount,
    normalCount: result.initialStats.normalCount,
    hardstopCount: result.initialStats.hardstopCount,
    detectedColumns: result.detectedColumns,
    invalidRowsSample: invalidSample,
    storageSource: 'local',
  };

  // Always try Supabase first when hubId is a valid UUID
  if (UUID_RE.test(hubId)) {
    try {
      const { error: batchError } = await supabase
        .from('hardstop_upload_batches')
        .insert({
          id: batchId,
          hub_id: hubId,
          file_name: fileName,
          uploaded_by: uploadedBy,
          uploaded_by_name: uploadedByName || 'Hub Staff',
          uploaded_at: uploadedAt,
          total_rows: result.totalRows,
          valid_count: result.validCount,
          invalid_count: result.invalidCount,
          excluded_del_count: result.excludedDelCount,
          duplicate_count: result.duplicateCount,
          normal_count: result.initialStats.normalCount,
          hardstop_count: result.initialStats.hardstopCount,
          detected_columns: result.detectedColumns,
          invalid_rows_sample: invalidSample,
        });

      if (!batchError) {
        let shipmentsOk = true;
        for (let i = 0; i < result.records.length; i += CHUNK_SIZE) {
          const chunk = result.records.slice(i, i + CHUNK_SIZE).map((rec) => ({
            batch_id: batchId,
            hub_id: hubId,
            waybill_no: rec.waybillNo,
            waybill_normalized: rec.waybillNo.toUpperCase(),
            status: rec.status,
            location: rec.location,
            lm_inscan_date: rec.lmInscanDate,
            last_delivery_attempt_date: rec.lastDeliveryAttemptDate,
            last_scan_date: rec.lastScanDate,
            last_scan_source: rec.lastScanSource,
            reported_age: rec.reportedAge,
            consignee_name: rec.consigneeName,
            city: rec.city,
            source_row: rec.sourceRow,
          }));
          const { error: shipError } = await supabase.from('hardstop_shipments').insert(chunk);
          if (shipError) {
            shipmentsOk = false;
            console.warn('Hardstop shipment chunk insert failed:', shipError.message);
            break;
          }
        }

        if (shipmentsOk) {
          const cloudBatch: HardstopUploadBatch = { ...batch, storageSource: 'supabase' };
          return { batch: cloudBatch, records: result.records };
        }
        // Clean up partial remote batch so no empty orphan remains
        await supabase.from('hardstop_upload_batches').delete().eq('id', batchId);
      } else {
        console.warn('Hardstop Supabase save unavailable, using local storage:', batchError.message);
      }
    } catch (err) {
      console.warn('Hardstop cloud sync error, falling back locally:', err);
    }
  }

  // Offline / unmigrated fallback
  await saveLocalBatch(batch, result.records);
  return { batch, records: result.records };
}

export async function deleteHardstopBatch(batch: HardstopUploadBatch): Promise<void> {
  await deleteLocalBatch(batch.id).catch(() => {});
  if (batch.storageSource === 'supabase' && UUID_RE.test(batch.id)) {
    const { error } = await supabase
      .from('hardstop_upload_batches')
      .delete()
      .eq('id', batch.id);
    if (error) {
      throw new Error(error.message || 'Failed to delete upload history item.');
    }
  }
}
