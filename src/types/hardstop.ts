export type HardstopField =
  | 'waybillNo'
  | 'status'
  | 'location'
  | 'lmInscanDate'
  | 'ageOfShipment'
  | 'lastDeliveryAttemptDate'
  | 'lastScanDate'
  | 'consigneeName'
  | 'city';

export type HardstopColumnMap = Partial<Record<HardstopField, string>>;

export type LastScanSource =
  | 'last_scan_date'
  | 'last_delivery_attempt_date'
  | 'lm_inscan_date'
  | 'missing';

export type HardstopStatus = 'Normal' | 'Hardstop';

export type HardstopAgeBucket = '0-1' | '2' | '3' | '4+';

export interface HardstopShipmentRecord {
  id: string;
  waybillNo: string;
  status: string;
  location: string;
  lmInscanDate: string | null; // YYYY-MM-DD calendar date
  lastDeliveryAttemptDate: string | null; // YYYY-MM-DD calendar date
  lastScanDate: string | null; // YYYY-MM-DD calendar date (resolved)
  lastScanSource: LastScanSource;
  reportedAge: number | null;
  consigneeName: string;
  city: string;
  sourceRow: number;
}

export interface ComputedHardstopRecord extends HardstopShipmentRecord {
  ageingDays: number;
  hardstopStatus: HardstopStatus;
  ageBucket: HardstopAgeBucket;
}

export interface InvalidHardstopRow {
  row: number;
  waybillNo: string;
  status: string;
  reason: string;
}

export interface HardstopDashboardStats {
  totalShipments: number;
  normalCount: number;
  hardstopCount: number;
  day2Count: number;
  day3Count: number;
  day4PlusCount: number;
}

export interface HardstopParsedSheet {
  fileName: string;
  sheetName: string;
  headerRowIndex: number;
  headers: string[];
  rows: Record<string, unknown>[];
  detectedColumns: HardstopColumnMap;
}

export interface HardstopProcessResult {
  records: HardstopShipmentRecord[];
  invalidRows: InvalidHardstopRow[];
  totalRows: number;
  validCount: number;
  invalidCount: number;
  excludedDelCount: number;
  duplicateCount: number;
  detectedColumns: HardstopColumnMap;
  initialStats: HardstopDashboardStats;
}

export interface HardstopUploadBatch {
  id: string;
  hubId: string;
  fileName: string;
  uploadedBy: string | null;
  uploadedByName: string;
  uploadedAt: string;
  totalRows: number;
  validCount: number;
  invalidCount: number;
  excludedDelCount: number;
  duplicateCount: number;
  normalCount: number;
  hardstopCount: number;
  detectedColumns: HardstopColumnMap;
  invalidRowsSample: InvalidHardstopRow[];
  storageSource: 'supabase' | 'local';
}

export interface HardstopBatchWithRecords {
  batch: HardstopUploadBatch;
  records: HardstopShipmentRecord[];
}

export type HardstopAgeFilter =
  | 'all'
  | 'normal'
  | 'hardstop'
  | '0'
  | '1'
  | '2'
  | '3'
  | '4+';

export type HardstopSortField =
  | 'lastScanDate'
  | 'ageingDays'
  | 'waybillNo'
  | 'status';

export type HardstopSortDirection = 'asc' | 'desc';

export interface HardstopFilters {
  search: string;
  status: string;
  location: string;
  ageFilter: HardstopAgeFilter;
  sortField: HardstopSortField;
  sortDirection: HardstopSortDirection;
}
