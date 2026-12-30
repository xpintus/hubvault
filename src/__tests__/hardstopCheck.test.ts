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

  it('auto-detects required and optional Excel columns without mapping Last Scan/Attempt dates', () => {
    const mapping = detectHardstopColumns([
      'Waybill_No',
      'Status',
      'Location',
      'LM_Inscan_Date',
      'Age_Of_Shipment',
      'Last_Delivery_Attempt_Date',
      'Last_Scan_Date',
      'Consignee_Name',
      'City',
    ]);

    expect(mapping).toEqual({
      waybillNo: 'Waybill_No',
      status: 'Status',
      location: 'Location',
      lmInscanDate: 'LM_Inscan_Date',
      ageOfShipment: 'Age_Of_Shipment',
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

  it('uses ONLY LM_Inscan_Date for ageing, ignores Last_Delivery_Attempt_Date/Last_Scan_Date, excludes ONLY DEL, and deduplicates waybills', () => {
    const buffer = buildWorkbookBuffer([
      ['Hub Shipment Report - Generated Automatically'], // title row to test auto header detection
      [
        'Waybill_No',
        'Status',
        'Location',
        'LM_Inscan_Date',
        'Age_Of_Shipment',
        'Last_Delivery_Attempt_Date',
        'Last_Scan_Date',
        'Consignee_Name',
        'City',
      ],
      ['WB1001', 'DEL', 'Patna Hub', '2026-12-20', 10, '2026-12-29', '2026-12-29', 'Amit Kumar', 'Patna'],
      ['WB1002', ' del ', 'Patna Hub', '2026-12-25', 5, '2026-12-28', '2026-12-28', 'Ravi Verma', 'Patna'],
      ['WB1003', 'INWARD', 'Patna Hub', '2026-12-30', 0, '2026-12-20', '2026-12-20', 'Sonia Devi', 'Gaya'], // 0d Normal from LM_Inscan (ignores older attempt/scan)
      ['WB1004', 'OFD', 'Muzaffarpur Hub', '2026-12-29', 1, '2026-12-21', '2026-12-21', 'Karan Singh', 'Muzaffarpur'], // 1d Normal from LM_Inscan
      ['WB1005', 'UNDEL', 'Patna Hub', '2026-12-28', 4, '2026-12-30', '2026-12-30', 'Neha Sharma', 'Patna'], // 2d Hardstop from LM_Inscan (ignores today's attempt/scan)
      ['WB1006', 'RTO', 'Gaya Hub', '2026-12-27', 6, '2026-12-30', '2026-12-30', 'Mohit Raj', 'Gaya'], // 3d Hardstop from LM_Inscan
      ['WB1007', 'HOLD', 'Patna Hub', '2026-12-24', 6, '2026-12-30', '2026-12-30', 'Priya Kumari', 'Patna'], // 6d Hardstop from LM_Inscan
      ['WB1005', 'UNDEL', 'Patna Hub', '2026-12-28', 4, '2026-12-30', '2026-12-30', 'Neha Sharma', 'Patna'], // duplicate of WB1005
      ['WB1008', 'OFD', 'Gaya Hub', '2026-12-26', 4, '2026-12-26', '2026-12-26', 'Arjun Das', 'Gaya'],
      ['WB1008', 'DEL', 'Gaya Hub', '2026-12-29', 4, '2026-12-29', '2026-12-29', 'Arjun Das', 'Gaya'], // newer LM_Inscan DEL overrides older OFD
      ['', 'OFD', 'Patna Hub', '2026-12-28', 2, '2026-12-28', '2026-12-28', 'Invalid Blank WB', 'Patna'], // invalid
      ['WB1009', 'INWARD', 'Patna Hub', '', '', '2026-12-29', '2026-12-29', 'Invalid No LM Inscan', 'Patna'], // invalid even with attempt/scan date
    ]);

    const parsed = parseHardstopWorkbookBuffer(buffer, 'test_shipments.xlsx');
    expect(parsed.headerRowIndex).toBe(1);
    expect(parsed.detectedColumns.waybillNo).toBe('Waybill_No');
    expect(parsed.detectedColumns.lmInscanDate).toBe('LM_Inscan_Date');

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
    expect(wb1003?.lmInscanDate).toBe('2026-12-30');

    const wb1005 = result.records.find((r) => r.waybillNo === 'WB1005');
    expect(wb1005?.status).toBe('UNDEL');
    expect(wb1005?.lmInscanDate).toBe('2026-12-28');

    const invalidWb1009 = result.invalidRows.find((r) => r.waybillNo === 'WB1009');
    expect(invalidWb1009?.reason).toBe('Missing valid LM_Inscan_Date');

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

  it('filters and sorts shipments accurately across search, status, location, ageing, and LM_Inscan_Date', () => {
    const buffer = buildWorkbookBuffer([
      ['Waybill_No', 'Status', 'Location', 'LM_Inscan_Date', 'Last_Delivery_Attempt_Date', 'Consignee_Name', 'City'],
      ['AWB-1', 'INWARD', 'Hub A', '2026-12-29', '2026-12-20', 'Alpha', 'Patna'],
      ['AWB-2', 'UNDEL', 'Hub A', '2026-12-28', '2026-12-30', 'Beta', 'Patna'],
      ['AWB-3', 'RTO', 'Hub B', '2026-12-24', '2026-12-30', 'Gamma', 'Gaya'],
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
      sortField: 'lmInscanDate',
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
