import * as XLSX from 'xlsx';
import type {
  ComputedHardstopRecord,
  HardstopAgeBucket,
  HardstopColumnMap,
  HardstopDashboardStats,
  HardstopField,
  HardstopFilters,
  HardstopParsedSheet,
  HardstopProcessResult,
  HardstopShipmentRecord,
  InvalidHardstopRow,
  LastScanSource,
} from '@/types/hardstop';

const MS_PER_DAY = 86_400_000;

export const HARDSTOP_FIELD_META: Array<{
  field: HardstopField;
  label: string;
  required: boolean;
  expectedName: string;
}> = [
  { field: 'waybillNo', label: 'Waybill No', required: true, expectedName: 'Waybill_No' },
  { field: 'status', label: 'Status', required: true, expectedName: 'Status' },
  { field: 'location', label: 'Location', required: false, expectedName: 'Location' },
  { field: 'lastScanDate', label: 'Last Scan Date', required: false, expectedName: 'Last_Scan_Date' },
  {
    field: 'lastDeliveryAttemptDate',
    label: 'Last Delivery Attempt Date',
    required: false,
    expectedName: 'Last_Delivery_Attempt_Date',
  },
  { field: 'lmInscanDate', label: 'LM Inscan Date', required: false, expectedName: 'LM_Inscan_Date' },
  { field: 'ageOfShipment', label: 'Age Of Shipment', required: false, expectedName: 'Age_Of_Shipment' },
  { field: 'consigneeName', label: 'Consignee Name', required: false, expectedName: 'Consignee_Name' },
  { field: 'city', label: 'City', required: false, expectedName: 'City' },
];

const HEADER_ALIASES: Record<HardstopField, string[]> = {
  waybillNo: [
    'waybill_no',
    'waybill_number',
    'waybill',
    'waybillno',
    'awb_no',
    'awb_number',
    'awb',
    'tracking_no',
    'tracking_number',
    'tracking_id',
    'shipment_id',
    'shipment_no',
    'shipment_number',
  ],
  status: [
    'status',
    'shipment_status',
    'current_status',
    'final_status',
    'package_status',
    'order_status',
    'delivery_status',
  ],
  location: [
    'location',
    'hub_location',
    'current_location',
    'hub',
    'hub_name',
    'facility',
    'station',
    'branch',
    'center',
    'centre',
  ],
  lmInscanDate: [
    'lm_inscan_date',
    'inscan_date',
    'lm_inscan',
    'last_mile_inscan_date',
    'hub_inscan_date',
    'lm_in_scan_date',
    'received_date',
    'in_scan_date',
  ],
  ageOfShipment: [
    'age_of_shipment',
    'shipment_age',
    'ageing_days',
    'aging_days',
    'ageing',
    'aging',
    'age',
    'age_days',
    'days',
  ],
  lastDeliveryAttemptDate: [
    'last_delivery_attempt_date',
    'last_attempt_date',
    'delivery_attempt_date',
    'last_delivery_attempt',
    'last_attempt',
    'attempt_date',
    'latest_attempt_date',
  ],
  lastScanDate: [
    'last_scan_date',
    'last_scan',
    'latest_scan_date',
    'scan_date',
    'last_updated_date',
    'last_status_date',
  ],
  consigneeName: [
    'consignee_name',
    'consignee',
    'customer_name',
    'receiver_name',
    'buyer_name',
    'recipient_name',
    'customer',
  ],
  city: [
    'city',
    'consignee_city',
    'customer_city',
    'destination_city',
    'delivery_city',
  ],
};

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function normalizeHeaderName(value: unknown): string {
  return String(value ?? '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s\r\n\-/]+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

export function detectHardstopColumns(headers: string[]): HardstopColumnMap {
  const normalizedPairs = headers.map((raw) => ({
    raw,
    norm: normalizeHeaderName(raw),
  }));
  const mapping: HardstopColumnMap = {};
  const usedHeaders = new Set<string>();

  for (const field of Object.keys(HEADER_ALIASES) as HardstopField[]) {
    const aliases = HEADER_ALIASES[field];
    // Exact alias priority pass
    let found: { raw: string; norm: string } | undefined;
    for (const alias of aliases) {
      found = normalizedPairs.find((p) => p.norm === alias && !usedHeaders.has(p.raw));
      if (found) break;
    }
    if (!found) {
      // Soft substring fallback for long descriptive headers (avoid matching 'status' onto 'last_status_date')
      found = normalizedPairs.find((p) => {
        if (usedHeaders.has(p.raw) || !p.norm) return false;
        if (field === 'status' && p.norm.includes('date')) return false;
        if (field === 'lastScanDate' && p.norm.includes('attempt')) return false;
        return aliases.some((alias) => alias.length >= 5 && p.norm.includes(alias));
      });
    }
    if (found) {
      mapping[field] = found.raw;
      usedHeaders.add(found.raw);
    }
  }

  return mapping;
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1990 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

function toISODateString(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Parses Excel serial numbers, Date objects, ISO strings, DD-MM-YYYY / DD/MM/YYYY,
 * YYYY/MM/DD, and DD-MMM-YYYY into a timezone-safe YYYY-MM-DD calendar date string.
 */
export function parseCalendarDate(value: unknown): string | null {
  if (value == null || value === '') return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const y = value.getFullYear();
    const m = value.getMonth() + 1;
    const d = value.getDate();
    return isValidCalendarDate(y, m, d) ? toISODateString(y, m, d) : null;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 1) return null;
    try {
      const parsed = XLSX.SSF.parse_date_code(value);
      if (!parsed) return null;
      return isValidCalendarDate(parsed.y, parsed.m, parsed.d)
        ? toISODateString(parsed.y, parsed.m, parsed.d)
        : null;
    } catch {
      return null;
    }
  }

  const text = String(value).trim();
  if (!text) return null;

  const lower = text.toLowerCase();
  if (lower === 'null' || lower === 'na' || lower === 'n/a' || lower === '-' || lower === '--') {
    return null;
  }

  // Handle numeric string Excel serial (e.g. "46019" or "46019.54")
  if (/^\d{5}(?:\.\d+)?$/.test(text)) {
    const num = Number(text);
    if (num >= 20000 && num <= 80000) {
      return parseCalendarDate(num);
    }
  }

  // 1. YYYY-MM-DD or YYYY/MM/DD with optional time
  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    return isValidCalendarDate(y, m, d) ? toISODateString(y, m, d) : null;
  }

  // 2. DD-MM-YYYY or DD/MM/YYYY (or DD-MM-YY) with optional time/AM-PM
  const dmyMatch = text.match(
    /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:(?:\s*,\s*|\s+|T).*)?$/
  );
  if (dmyMatch) {
    let first = Number(dmyMatch[1]);
    let second = Number(dmyMatch[2]);
    let y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;

    // Default DD-MM-YYYY (Indian logistics standard). If second > 12 and first <= 12, swap safely.
    if (second > 12 && first <= 12) {
      const tmp = first;
      first = second;
      second = tmp;
    }
    return isValidCalendarDate(y, second, first) ? toISODateString(y, second, first) : null;
  }

  // 3. DD-MMM-YYYY or DD MMM YYYY (e.g., 28-Dec-2026 or 28 Dec 26)
  const dMmmYMatch = text.match(/^(\d{1,2})[\s\-/]+([A-Za-z]+)[\s\-/,]+(\d{2}|\d{4})(?:.*)?$/);
  if (dMmmYMatch) {
    const d = Number(dMmmYMatch[1]);
    const m = MONTH_MAP[dMmmYMatch[2].toLowerCase()];
    let y = Number(dMmmYMatch[3]);
    if (y < 100) y += 2000;
    if (m && isValidCalendarDate(y, m, d)) {
      return toISODateString(y, m, d);
    }
  }

  // 4. MMM DD, YYYY (e.g., Dec 28, 2026)
  const mmmDYMatch = text.match(/^([A-Za-z]+)[\s\-]+(\d{1,2}),?\s+(\d{4})(?:.*)?$/);
  if (mmmDYMatch) {
    const m = MONTH_MAP[mmmDYMatch[1].toLowerCase()];
    const d = Number(mmmDYMatch[2]);
    const y = Number(mmmDYMatch[3]);
    if (m && isValidCalendarDate(y, m, d)) {
      return toISODateString(y, m, d);
    }
  }

  // 5. Fallback native Date parse
  const native = new Date(text);
  if (!Number.isNaN(native.getTime())) {
    const y = native.getFullYear();
    const m = native.getMonth() + 1;
    const d = native.getDate();
    if (isValidCalendarDate(y, m, d)) {
      return toISODateString(y, m, d);
    }
  }

  return null;
}

export function getTodayISODate(referenceDate: Date = new Date()): string {
  return toISODateString(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + 1,
    referenceDate.getDate()
  );
}

/**
 * Dynamically calculates ageing days from a YYYY-MM-DD calendar date against referenceDate.
 * Timezone-safe: uses UTC midnight for both calendar dates.
 */
export function calculateAgeingDays(
  calendarDate: string | null,
  referenceDate: Date = new Date()
): number {
  if (!calendarDate) return 0;
  const match = calendarDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return 0;

  const scanUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const todayUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const diffDays = Math.floor((todayUtc - scanUtc) / MS_PER_DAY);
  return Math.max(0, diffDays);
}

export function getAgeBucket(ageingDays: number): HardstopAgeBucket {
  if (ageingDays <= 1) return '0-1';
  if (ageingDays === 2) return '2';
  if (ageingDays === 3) return '3';
  return '4+';
}

export function formatDisplayDate(calendarDate: string | null): string {
  if (!calendarDate) return '—';
  const match = calendarDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return calendarDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthName = months[Number(match[2]) - 1] ?? match[2];
  return `${match[3]} ${monthName} ${match[1]}`;
}

function cleanText(value: unknown): string {
  if (value == null) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

function cleanWaybill(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    return Math.trunc(value).toString();
  }
  return String(value).trim().replace(/\.0+$/, '').replace(/\s+/g, '');
}

function parseOptionalInt(value: unknown): number | null {
  if (value == null || value === '') return null;
  const n = Number(String(value).replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.round(n));
}

function resolveLastScanDate(
  explicitLastScanDate: string | null,
  lastDeliveryAttemptDate: string | null,
  lmInscanDate: string | null
): { date: string | null; source: LastScanSource } {
  if (explicitLastScanDate) {
    return { date: explicitLastScanDate, source: 'last_scan_date' };
  }
  if (lastDeliveryAttemptDate) {
    return { date: lastDeliveryAttemptDate, source: 'last_delivery_attempt_date' };
  }
  if (lmInscanDate) {
    return { date: lmInscanDate, source: 'lm_inscan_date' };
  }
  return { date: null, source: 'missing' };
}

function scoreHeaderRow(cells: unknown[]): number {
  const nonEmpty = cells.map((c) => cleanText(c)).filter(Boolean);
  if (nonEmpty.length < 2) return 0;
  const mapping = detectHardstopColumns(nonEmpty);
  let score = Object.keys(mapping).length;
  if (mapping.waybillNo) score += 3;
  if (mapping.status) score += 2;
  if (mapping.lastDeliveryAttemptDate || mapping.lastScanDate) score += 2;
  if (mapping.lmInscanDate) score += 1;
  return score;
}

export function parseHardstopWorkbookBuffer(
  buffer: ArrayBuffer,
  fileName: string
): HardstopParsedSheet {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: false, raw: true });
  if (!wb.SheetNames.length) {
    throw new Error('The uploaded Excel workbook contains no sheets.');
  }

  let bestSheetName = wb.SheetNames[0];
  let bestHeaderRowIndex = 0;
  let bestScore = -1;
  let bestMatrix: unknown[][] = [];

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: '',
      raw: true,
      blankrows: false,
    });
    const scanLimit = Math.min(matrix.length, 10);
    for (let r = 0; r < scanLimit; r++) {
      const rowScore = scoreHeaderRow(matrix[r] ?? []);
      if (rowScore > bestScore) {
        bestScore = rowScore;
        bestSheetName = sheetName;
        bestHeaderRowIndex = r;
        bestMatrix = matrix;
      }
    }
  }

  if (!bestMatrix.length) {
    throw new Error('The uploaded Excel file appears to be empty.');
  }

  const rawHeaderRow = bestMatrix[bestHeaderRowIndex] ?? [];
  const seenHeaders = new Map<string, number>();
  const headers: string[] = rawHeaderRow.map((cell, idx) => {
    const base = cleanText(cell) || `Column_${idx + 1}`;
    const count = seenHeaders.get(base) ?? 0;
    seenHeaders.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  if (!headers.some((h) => h && !h.startsWith('Column_'))) {
    throw new Error('No valid header row was detected in the Excel file.');
  }

  const rows: Record<string, unknown>[] = [];
  for (let r = bestHeaderRowIndex + 1; r < bestMatrix.length; r++) {
    const rowArr = bestMatrix[r] ?? [];
    const hasAnyValue = rowArr.some((cell) => cell != null && String(cell).trim() !== '');
    if (!hasAnyValue) continue;
    const obj: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      obj[header] = rowArr[idx] ?? '';
    });
    rows.push(obj);
  }

  if (!rows.length) {
    throw new Error('The Excel file contains headers but no shipment rows.');
  }

  const detectedColumns = detectHardstopColumns(headers);

  return {
    fileName,
    sheetName: bestSheetName,
    headerRowIndex: bestHeaderRowIndex,
    headers,
    rows,
    detectedColumns,
  };
}

export async function parseHardstopExcelFile(file: File): Promise<HardstopParsedSheet> {
  if (!/\.(xlsx|xls)$/i.test(file.name)) {
    throw new Error('Please upload a valid Excel file (.xlsx or .xls).');
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error('File is too large. Maximum supported size is 30 MB.');
  }
  const buffer = await file.arrayBuffer();
  return parseHardstopWorkbookBuffer(buffer, file.name);
}

interface CandidateRow {
  record: HardstopShipmentRecord;
  normalizedStatus: string;
  normalizedWaybill: string;
  sortDate: string;
}

/**
 * Processes parsed Excel rows according to ALL Hardstop rules:
 * 1. Includes all shipment statuses.
 * 2. Excludes ONLY `DEL` status (exact match after trim + uppercase).
 * 3. Includes INWARD, OFD, UNDEL, RTO, and every other status.
 * 4. Resolves Last Scan Date (explicit Last_Scan_Date -> Last_Delivery_Attempt_Date -> LM_Inscan_Date).
 * 5. Removes duplicate Waybill_No records (keeps latest date, ties broken by later row).
 * 6. Computes dynamic ageing stats against referenceDate.
 */
export function processHardstopRows(
  rows: Record<string, unknown>[],
  mapping: HardstopColumnMap,
  headerRowIndex: number = 0,
  referenceDate: Date = new Date()
): HardstopProcessResult {
  if (!mapping.waybillNo) {
    throw new Error('Waybill_No column could not be detected. Please map it manually.');
  }

  const invalidRows: InvalidHardstopRow[] = [];
  const byWaybill = new Map<string, CandidateRow>();
  let duplicateCount = 0;

  const readField = (row: Record<string, unknown>, field: HardstopField): unknown => {
    const col = mapping[field];
    return col ? row[col] : undefined;
  };

  rows.forEach((row, index) => {
    const sourceRow = headerRowIndex + index + 2; // 1-indexed Excel row number
    const waybillNo = cleanWaybill(readField(row, 'waybillNo'));
    const rawStatus = cleanText(readField(row, 'status'));
    const normalizedStatus = rawStatus.toUpperCase();

    if (!waybillNo) {
      invalidRows.push({
        row: sourceRow,
        waybillNo: '',
        status: rawStatus || '—',
        reason: 'Missing Waybill_No',
      });
      return;
    }

    const explicitLastScanDate = parseCalendarDate(readField(row, 'lastScanDate'));
    const lastDeliveryAttemptDate = parseCalendarDate(readField(row, 'lastDeliveryAttemptDate'));
    const lmInscanDate = parseCalendarDate(readField(row, 'lmInscanDate'));
    const { date: lastScanDate, source: lastScanSource } = resolveLastScanDate(
      explicitLastScanDate,
      lastDeliveryAttemptDate,
      lmInscanDate
    );

    const normalizedWaybill = waybillNo.toUpperCase();

    // Even if a duplicate is DEL, record it so latest scan status takes precedence accurately.
    if (normalizedStatus !== 'DEL' && !lastScanDate) {
      invalidRows.push({
        row: sourceRow,
        waybillNo,
        status: normalizedStatus || 'UNSPECIFIED',
        reason: 'Missing valid Last Scan Date / Last Delivery Attempt Date / LM Inscan Date',
      });
      return;
    }

    const candidate: CandidateRow = {
      normalizedWaybill,
      normalizedStatus: normalizedStatus || 'UNSPECIFIED',
      sortDate: lastScanDate ?? '',
      record: {
        id: `hs-${normalizedWaybill}`,
        waybillNo,
        status: normalizedStatus || 'UNSPECIFIED',
        location: cleanText(readField(row, 'location')),
        lmInscanDate,
        lastDeliveryAttemptDate,
        lastScanDate,
        lastScanSource,
        reportedAge: parseOptionalInt(readField(row, 'ageOfShipment')),
        consigneeName: cleanText(readField(row, 'consigneeName')),
        city: cleanText(readField(row, 'city')),
        sourceRow,
      },
    };

    const existing = byWaybill.get(normalizedWaybill);
    if (!existing) {
      byWaybill.set(normalizedWaybill, candidate);
    } else {
      duplicateCount += 1;
      // Keep the row with the newer scan date; on ties, prefer DEL or later row in file.
      if (candidate.sortDate > existing.sortDate) {
        byWaybill.set(normalizedWaybill, candidate);
      } else if (candidate.sortDate === existing.sortDate) {
        if (candidate.normalizedStatus === 'DEL' || existing.normalizedStatus !== 'DEL') {
          byWaybill.set(normalizedWaybill, candidate);
        }
      }
    }
  });

  let excludedDelCount = 0;
  const activeRecords: HardstopShipmentRecord[] = [];

  byWaybill.forEach((candidate) => {
    if (candidate.normalizedStatus === 'DEL') {
      excludedDelCount += 1;
      return;
    }
    activeRecords.push(candidate.record);
  });

  const computed = computeHardstopRecords(activeRecords, referenceDate);
  const initialStats = computeHardstopStats(computed);

  return {
    records: activeRecords,
    invalidRows,
    totalRows: rows.length,
    validCount: activeRecords.length,
    invalidCount: invalidRows.length,
    excludedDelCount,
    duplicateCount,
    detectedColumns: mapping,
    initialStats,
  };
}

export function computeHardstopRecords(
  records: HardstopShipmentRecord[],
  referenceDate: Date = new Date()
): ComputedHardstopRecord[] {
  return records.map((rec) => {
    const ageingDays = calculateAgeingDays(rec.lastScanDate, referenceDate);
    const hardstopStatus = ageingDays >= 2 ? 'Hardstop' : 'Normal';
    const ageBucket = getAgeBucket(ageingDays);
    return {
      ...rec,
      ageingDays,
      hardstopStatus,
      ageBucket,
    };
  });
}

export function computeHardstopStats(
  records: ComputedHardstopRecord[]
): HardstopDashboardStats {
  let normalCount = 0;
  let hardstopCount = 0;
  let day2Count = 0;
  let day3Count = 0;
  let day4PlusCount = 0;

  for (const r of records) {
    if (r.hardstopStatus === 'Hardstop') {
      hardstopCount += 1;
      if (r.ageingDays === 2) day2Count += 1;
      else if (r.ageingDays === 3) day3Count += 1;
      else day4PlusCount += 1;
    } else {
      normalCount += 1;
    }
  }

  return {
    totalShipments: records.length,
    normalCount,
    hardstopCount,
    day2Count,
    day3Count,
    day4PlusCount,
  };
}

export function filterAndSortHardstopRecords(
  records: ComputedHardstopRecord[],
  filters: HardstopFilters
): ComputedHardstopRecord[] {
  const term = filters.search.trim().toLowerCase();

  const filtered = records.filter((rec) => {
    if (filters.status && filters.status !== 'all') {
      if (rec.status.toUpperCase() !== filters.status.toUpperCase()) return false;
    }

    if (filters.location && filters.location !== 'all') {
      if (rec.location !== filters.location) return false;
    }

    switch (filters.ageFilter) {
      case 'normal':
        if (rec.hardstopStatus !== 'Normal') return false;
        break;
      case 'hardstop':
        if (rec.hardstopStatus !== 'Hardstop') return false;
        break;
      case '0':
        if (rec.ageingDays !== 0) return false;
        break;
      case '1':
        if (rec.ageingDays !== 1) return false;
        break;
      case '2':
        if (rec.ageingDays !== 2) return false;
        break;
      case '3':
        if (rec.ageingDays !== 3) return false;
        break;
      case '4+':
        if (rec.ageingDays < 4) return false;
        break;
      default:
        break;
    }

    if (term) {
      const hay = `${rec.waybillNo} ${rec.consigneeName} ${rec.city} ${rec.location} ${rec.status}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }

    return true;
  });

  const factor = filters.sortDirection === 'asc' ? 1 : -1;

  return filtered.sort((a, b) => {
    switch (filters.sortField) {
      case 'ageingDays': {
        if (a.ageingDays !== b.ageingDays) return (a.ageingDays - b.ageingDays) * factor;
        return a.waybillNo.localeCompare(b.waybillNo);
      }
      case 'lastScanDate': {
        const da = a.lastScanDate ?? '';
        const db = b.lastScanDate ?? '';
        if (da !== db) return da.localeCompare(db) * factor;
        return a.waybillNo.localeCompare(b.waybillNo);
      }
      case 'status': {
        const cmp = a.status.localeCompare(b.status);
        if (cmp !== 0) return cmp * factor;
        return b.ageingDays - a.ageingDays;
      }
      case 'waybillNo':
      default:
        return a.waybillNo.localeCompare(b.waybillNo) * factor;
    }
  });
}

export function getLastScanSourceLabel(source: LastScanSource): string {
  switch (source) {
    case 'last_scan_date':
      return 'Last Scan';
    case 'last_delivery_attempt_date':
      return 'Last Attempt';
    case 'lm_inscan_date':
      return 'LM Inscan';
    default:
      return '—';
  }
}

export function exportHardstopExcel(
  records: ComputedHardstopRecord[],
  meta: {
    fileName?: string;
    hubName?: string;
    referenceDate?: Date;
    stats: HardstopDashboardStats;
    filterSummary?: string;
  }
): void {
  const refDate = meta.referenceDate ?? new Date();
  const refIso = getTodayISODate(refDate);

  const exportRows = records.map((rec, index) => ({
    'SR.NO': index + 1,
    'Waybill No': rec.waybillNo,
    Status: rec.status,
    Location: rec.location || '-',
    'Last Scan Date': rec.lastScanDate ?? '-',
    'Date Source': getLastScanSourceLabel(rec.lastScanSource),
    'LM Inscan Date': rec.lmInscanDate ?? '-',
    'Last Delivery Attempt Date': rec.lastDeliveryAttemptDate ?? '-',
    'Ageing Days': rec.ageingDays,
    'Hardstop Status': rec.hardstopStatus,
    'Consignee Name': rec.consigneeName || '-',
    City: rec.city || '-',
  }));

  const dataSheet = XLSX.utils.json_to_sheet(exportRows);
  dataSheet['!cols'] = [
    { wch: 8 },
    { wch: 22 },
    { wch: 14 },
    { wch: 22 },
    { wch: 15 },
    { wch: 14 },
    { wch: 15 },
    { wch: 24 },
    { wch: 13 },
    { wch: 16 },
    { wch: 26 },
    { wch: 18 },
  ];
  if (exportRows.length > 0) {
    dataSheet['!autofilter'] = { ref: `A1:L${exportRows.length + 1}` };
  }

  const summaryRows = [
    { Metric: 'Report', Value: 'HubVault Hardstop Check Export' },
    { Metric: 'Hub', Value: meta.hubName || 'All Hubs' },
    { Metric: 'Source Upload', Value: meta.fileName || '-' },
    { Metric: 'Ageing Calculated As Of', Value: refIso },
    { Metric: 'Active Filters', Value: meta.filterSummary || 'None (All Active Shipments)' },
    { Metric: 'Total Exported Shipments', Value: records.length },
    { Metric: 'Normal Shipments (0-1 Day)', Value: meta.stats.normalCount },
    { Metric: 'Hardstop Shipments (2+ Days)', Value: meta.stats.hardstopCount },
    { Metric: '2 Days', Value: meta.stats.day2Count },
    { Metric: '3 Days', Value: meta.stats.day3Count },
    { Metric: '4+ Days', Value: meta.stats.day4PlusCount },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 40 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, dataSheet, 'Hardstop_Shipments');
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  const safeHub = (meta.hubName || 'Hub').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 24);
  XLSX.writeFile(wb, `Hardstop_Check_${safeHub}_${refIso}.xlsx`);
}
