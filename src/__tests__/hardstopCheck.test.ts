import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import {
  calculateAgeingDays,
  computeHardstopRecords,
  computeHardstopStats,
  detectHardstopColumns,
  filterAndSortHardstopRecords,
  parseCalendarDate,
  parseHardstopWorkbookBuffer,
  processHardstopRows,
} from '@/lib/hardstop/hardstopEngine';
import {
  deleteHardstopBatch,
  fetchHardstopHistory,
  loadHardstopBatch,
  saveHardstopUpload,
} from '@/lib/hardstop/hardstopService';

function buildWorkbookBuffer(rows: unknown[][], sheetName = 'Shipments'): ArrayBuffer {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer | Uint8Array;
  return (out instanceof Uint8Array
    ? out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength)
    : out) as ArrayBuffer;
}

describe('Hardstop Check Engine', () => {
  const referenceDate = new Date(2026, 11, 30); // 2026-12-30 local

  it('auto-detects all required Excel columns accurately', () => {
    const mapping = detectHardstopColumns([
      'Waybill_No',
      'Status',
      'Location',
      'LM_Inscan_Date',
      'Age_Of_Shipment',
      'Last_Delivery_Attempt_Date',
      'Consignee_Name',
      'City',
    ]);

    expect(mapping).toEqual({
      waybillNo: 'Waybill_No',
      status: 'Status',
      location: 'Location',
      lmInscanDate: 'LM_Inscan_Date',
      ageOfShipment: 'Age_Of_Shipment',
      lastDeliveryAttemptDate: 'Last_Delivery_Attempt_Date',
      consigneeName: 'Consignee_Name',
      city: 'City',
    });
  });

  it('parses diverse Indian logistics date formats without timezone shift', () => {
    expect(parseCalendarDate('2026-12-28')).toBe('2026-12-28');
    expect(parseCalendarDate('28-12-2026')).toBe('2026-12-28');
    expect(parseCalendarDate('28/12/2026 14:35:00')).toBe('2026-12-28');
    expect(parseCalendarDate('28-Dec-2026')).toBe('2026-12-28');
    expect(parseCalendarDate('2026/12/25 00:05:00')).toBe('2026-12-25');
    expect(parseCalendarDate('N/A')).toBeNull();
    expect(parseCalendarDate('')).toBeNull();

    // Excel serial for 2026-12-28 (days since 1899-12-30)
    const excelSerial =
      (Date.UTC(2026, 11, 28) - Date.UTC(1899, 11, 30)) / 86_400_000;
    expect(parseCalendarDate(excelSerial)).toBe('2026-12-28');
  });

  it('excludes ONLY DEL status, includes all other statuses, falls back to LM_Inscan_Date, and deduplicates waybills', () => {
    const buffer = buildWorkbookBuffer([
      ['Hub Shipment Report - Generated Automatically'], // title row to test auto header detection
      [
        'Waybill_No',
        'Status',
        'Location',
        'LM_Inscan_Date',
        'Age_Of_Shipment',
        'Last_Delivery_Attempt_Date',
        'Consignee_Name',
        'City',
      ],
      ['WB1001', 'DEL', 'Patna Hub', '2026-12-20', 10, '2026-12-29', 'Amit Kumar', 'Patna'],
      ['WB1002', ' del ', 'Patna Hub', '2026-12-25', 5, '2026-12-28', 'Ravi Verma', 'Patna'],
      ['WB1003', 'INWARD', 'Patna Hub', '2026-12-30', 0, '', 'Sonia Devi', 'Gaya'], // 0 days, fallback LM_Inscan
      ['WB1004', 'OFD', 'Muzaffarpur Hub', '2026-12-29', 1, '2026-12-29', 'Karan Singh', 'Muzaffarpur'], // 1 day Normal
      ['WB1005', 'UNDEL', 'Patna Hub', '2026-12-26', 4, '2026-12-28', 'Neha Sharma', 'Patna'], // 2 days Hardstop
      ['WB1006', 'RTO', 'Gaya Hub', '2026-12-24', 6, '2026-12-27', 'Mohit Raj', 'Gaya'], // 3 days Hardstop
      ['WB1007', 'HOLD', 'Patna Hub', '2026-12-24', 6, '', 'Priya Kumari', 'Patna'], // 6 days Hardstop (fallback LM_Inscan)
      ['WB1005', 'UNDEL', 'Patna Hub', '2026-12-26', 4, '2026-12-28', 'Neha Sharma', 'Patna'], // duplicate of WB1005
      ['WB1008', 'OFD', 'Gaya Hub', '2026-12-26', 4, '2026-12-26', 'Arjun Das', 'Gaya'],
      ['WB1008', 'DEL', 'Gaya Hub', '2026-12-26', 4, '2026-12-29', 'Arjun Das', 'Gaya'], // newer DEL overrides older OFD
      ['', 'OFD', 'Patna Hub', '2026-12-28', 2, '2026-12-28', 'Invalid Blank WB', 'Patna'], // invalid
      ['WB1009', 'INWARD', 'Patna Hub', '', '', '', 'Invalid No Date', 'Patna'], // invalid
    ]);

    const parsed = parseHardstopWorkbookBuffer(buffer, 'test_shipments.xlsx');
    expect(parsed.headerRowIndex).toBe(1);
    expect(parsed.detectedColumns.waybillNo).toBe('Waybill_No');

    const result = processHardstopRows(
      parsed.rows,
      parsed.detectedColumns,
      parsed.headerRowIndex,
      referenceDate
    );

    expect(result.totalRows).toBe(12);
    expect(result.invalidCount).toBe(2);
    expect(result.duplicateCount).toBe(2); // WB1005 dup + WB1008 dup
    expect(result.excludedDelCount).toBe(3); // WB1001, WB1002, WB1008 (latest DEL)
    expect(result.validCount).toBe(5); // WB1003, WB1004, WB1005, WB1006, WB1007

    expect(result.initialStats).toEqual({
      totalShipments: 5,
      normalCount: 2, // WB1003 (0d), WB1004 (1d)
      hardstopCount: 3, // WB1005 (2d), WB1006 (3d), WB1007 (6d)
      day2Count: 1,
      day3Count: 1,
      day4PlusCount: 1,
    });

    const wb1003 = result.records.find((r) => r.waybillNo === 'WB1003');
    expect(wb1003?.lastScanSource).toBe('lm_inscan_date');
    expect(wb1003?.lastScanDate).toBe('2026-12-30');

    const wb1005 = result.records.find((r) => r.waybillNo === 'WB1005');
    expect(wb1005?.status).toBe('UNDEL');
    expect(wb1005?.lastScanSource).toBe('last_delivery_attempt_date');

    // Verify zero DEL records leak through
    expect(result.records.some((r) => r.status.toUpperCase() === 'DEL')).toBe(false);

    // Dynamic update: simulate 2 days later (2027-01-01)
    const twoDaysLater = new Date(2027, 0, 1);
    const recomputed = computeHardstopRecords(result.records, twoDaysLater);
    const laterStats = computeHardstopStats(recomputed);
    expect(laterStats).toEqual({
      totalShipments: 5,
      normalCount: 0,
      hardstopCount: 5, // WB1003 is now 2d, WB1004 is now 3d, WB1005-WB1007 are 4+d
      day2Count: 1,
      day3Count: 1,
      day4PlusCount: 3,
    });
  });

  it('clamps future dates to 0 ageing days', () => {
    expect(calculateAgeingDays('2027-01-05', referenceDate)).toBe(0);
    expect(calculateAgeingDays('2026-12-30', referenceDate)).toBe(0);
    expect(calculateAgeingDays('2026-12-29', referenceDate)).toBe(1);
    expect(calculateAgeingDays('2026-12-28', referenceDate)).toBe(2);
  });

  it('filters and sorts shipments accurately across search, status, location, ageing, and dates', () => {
    const buffer = buildWorkbookBuffer([
      ['Waybill_No', 'Status', 'Location', 'LM_Inscan_Date', 'Last_Delivery_Attempt_Date', 'Consignee_Name', 'City'],
      ['AWB-1', 'INWARD', 'Hub A', '2026-12-29', '', 'Alpha', 'Patna'],
      ['AWB-2', 'UNDEL', 'Hub A', '2026-12-25', '2026-12-28', 'Beta', 'Patna'],
      ['AWB-3', 'RTO', 'Hub B', '2026-12-20', '2026-12-24', 'Gamma', 'Gaya'],
    ]);

    const parsed = parseHardstopWorkbookBuffer(buffer, 'filter_test.xlsx');
    const processed = processHardstopRows(parsed.rows, parsed.detectedColumns, 0, referenceDate);
    const computed = computeHardstopRecords(processed.records, referenceDate);

    const hardstopOnly = filterAndSortHardstopRecords(computed, {
      search: '',
      status: 'all',
      location: 'all',
      ageFilter: 'hardstop',
      sortField: 'ageingDays',
      sortDirection: 'desc',
    });
    expect(hardstopOnly.map((r) => r.waybillNo)).toEqual(['AWB-3', 'AWB-2']);

    const hubA = filterAndSortHardstopRecords(computed, {
      search: 'beta',
      status: 'UNDEL',
      location: 'Hub A',
      ageFilter: '2',
      sortField: 'lastScanDate',
      sortDirection: 'asc',
    });
    expect(hubA.map((r) => r.waybillNo)).toEqual(['AWB-2']);
  });

  it('saves, lists, reloads, and deletes upload history via local storage fallback', async () => {
    const hubId = 'local-test-hub';
    const buffer = buildWorkbookBuffer([
      ['Waybill_No', 'Status', 'Location', 'LM_Inscan_Date', 'Consignee_Name', 'City'],
      ['HIST-1', 'OFD', 'Hub X', '2026-12-27', 'Tester', 'Patna'],
      ['HIST-2', 'DEL', 'Hub X', '2026-12-27', 'Done', 'Patna'],
    ]);
    const parsed = parseHardstopWorkbookBuffer(buffer, 'history.xlsx');
    const result = processHardstopRows(parsed.rows, parsed.detectedColumns, 0, referenceDate);

    const saved = await saveHardstopUpload({
      hubId,
      fileName: 'history.xlsx',
      uploadedBy: null,
      uploadedByName: 'QA User',
      result,
    });
    expect(saved.batch.validCount).toBe(1);
    expect(saved.batch.excludedDelCount).toBe(1);

    const history = await fetchHardstopHistory(hubId);
    expect(history.some((b) => b.id === saved.batch.id)).toBe(true);

    const loaded = await loadHardstopBatch(saved.batch.id, saved.batch);
    expect(loaded?.records).toHaveLength(1);
    expect(loaded?.records[0].waybillNo).toBe('HIST-1');

    await deleteHardstopBatch(saved.batch);
    const afterDelete = await fetchHardstopHistory(hubId);
    expect(afterDelete.some((b) => b.id === saved.batch.id)).toBe(false);
  });
});
