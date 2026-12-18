import ExcelJS from "exceljs";
import JSZip from "jszip";

export interface ExcelTaskResult {
  number: number;
  label: string;
  ok: boolean;
  hint: string;
}

export interface ExcelGradeResult {
  moduleNumber: number;
  passed: boolean;
  score: number;
  tasks: ExcelTaskResult[];
}

export const MAX_EXCEL_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
export const EXCEL_MIN_MODULE_PASS_SCORE = 50;

export function hasXlsxMagicBytes(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 4) return false;
  // ZIP header PK\x03\x04
  return (
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

interface SheetCellInfo {
  sheetName: string;
  row: number;
  col: number;
  formula: string;
  upperFormula: string;
  value: unknown;
  text: string;
  numValue: number | null;
  isDate: boolean;
}

interface ParsedWorkbookData {
  cells: SheetCellInfo[];
  sheetNames: string[];
  worksheetsByLowerName: Map<string, ExcelJS.Worksheet>;
  conditionalFormattingRules: string[];
  dataValidationListValues: string[];
  zipEntries: string[];
  pivotTableXmlContents: string[];
  tableXmlCount: number;
  slicerXmlCount: number;
  chartXmlCount: number;
}

function isIgnoredInstructionSheet(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return lower === "tugas" || lower === "kunci pembahasan";
}

function extractPrimitiveValue(raw: unknown): unknown {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "object" && !(raw instanceof Date)) {
    const obj = raw as Record<string, unknown>;
    if ("result" in obj) return extractPrimitiveValue(obj.result);
    if ("richText" in obj && Array.isArray(obj.richText)) {
      return obj.richText
        .map((part) => (part && typeof part === "object" && "text" in part ? String((part as { text: unknown }).text) : ""))
        .join("");
    }
    if ("text" in obj) return String(obj.text);
    if ("error" in obj) return String(obj.error);
  }
  return raw;
}

function extractFormulaText(cell: ExcelJS.Cell): string {
  const raw = cell.value;
  if (raw && typeof raw === "object" && !(raw instanceof Date)) {
    const obj = raw as unknown as Record<string, unknown>;
    if (typeof obj.formula === "string") return obj.formula;
    if (typeof obj.sharedFormula === "string") {
      // ExcelJS resolves cell.formula automatically when loaded if master has it, fallback safely
      return cell.formula || "";
    }
  }
  return typeof cell.formula === "string" ? cell.formula : "";
}

function parseExcelDateCheck(cell: ExcelJS.Cell, value: unknown): boolean {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return true;
  if (typeof value === "number" && value > 20000 && value < 70000) {
    const fmt = String(cell.numFmt || "").toLowerCase();
    if (fmt.includes("d") || fmt.includes("m") || fmt.includes("y")) return true;
  }
  return false;
}

function formulaMatches(upperFormula: string, keyword: string): boolean {
  // Matches both standard FUNCTION( and ExcelJS/OOXML _xlfn.FUNCTION(
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|[^A-Z0-9_])(?:_XLFN\\.)?${escaped}\\s*\\(`, "i");
  return regex.test(upperFormula);
}

async function parseWorkbookForGrading(buffer: Buffer): Promise<ParsedWorkbookData> {
  if (!hasXlsxMagicBytes(buffer)) {
    throw new Error("File yang diunggah bukan format .xlsx yang valid.");
  }

  const zip = await JSZip.loadAsync(buffer);
  const zipEntries = Object.keys(zip.files);

  const worksheetXmls: string[] = [];
  const pivotTableXmlContents: string[] = [];
  let tableXmlCount = 0;
  let slicerXmlCount = 0;
  let chartXmlCount = 0;

  for (const entryPath of zipEntries) {
    const lowerPath = entryPath.toLowerCase();
    if (lowerPath.startsWith("xl/worksheets/sheet") && lowerPath.endsWith(".xml")) {
      const xml = await zip.files[entryPath].async("string");
      worksheetXmls.push(xml);
    } else if (lowerPath.startsWith("xl/pivottables/pivottable") && lowerPath.endsWith(".xml")) {
      const xml = await zip.files[entryPath].async("string");
      pivotTableXmlContents.push(xml);
    } else if (lowerPath.startsWith("xl/tables/table") && lowerPath.endsWith(".xml")) {
      tableXmlCount += 1;
    } else if (
      (lowerPath.startsWith("xl/slicers/") || lowerPath.startsWith("xl/slicercaches/")) &&
      lowerPath.endsWith(".xml")
    ) {
      slicerXmlCount += 1;
    } else if (lowerPath.startsWith("xl/charts/chart") && lowerPath.endsWith(".xml")) {
      chartXmlCount += 1;
    }
  }

  const workbook = new ExcelJS.Workbook();
  let workbookLoaded = false;
  try {
    await workbook.xlsx.load(buffer as unknown as Parameters<ExcelJS.Workbook["xlsx"]["load"]>[0]);
    workbookLoaded = true;
  } catch {
    // Fallback for OOXML files with PivotTable/Table/Slicer extensions ExcelJS cannot deserialize cleanly
    workbookLoaded = false;
  }

  const cells: SheetCellInfo[] = [];
  const sheetNames: string[] = [];
  const worksheetsByLowerName = new Map<string, ExcelJS.Worksheet>();
  const conditionalFormattingRules: string[] = [];
  const dataValidationListValues: string[] = [];

  if (!workbookLoaded) {
    const wbEntry = zip.files["xl/workbook.xml"];
    if (wbEntry) {
      const wbXml = await wbEntry.async("string");
      const nameMatches = wbXml.matchAll(/<sheet\b[^>]*\bname="([^"]+)"/gi);
      for (const m of nameMatches) {
        sheetNames.push(m[1]);
      }
    }
  } else {
    for (const ws of workbook.worksheets) {
      sheetNames.push(ws.name);
      worksheetsByLowerName.set(ws.name.trim().toLowerCase(), ws);

      if (isIgnoredInstructionSheet(ws.name)) continue;

      // Collect conditional formatting metadata from ExcelJS
      const cfList = (ws as unknown as { conditionalFormattings?: Array<{ rules?: Array<Record<string, unknown>> }> })
        .conditionalFormattings;
      if (Array.isArray(cfList)) {
        for (const cf of cfList) {
          if (Array.isArray(cf.rules)) {
            for (const r of cf.rules) {
              conditionalFormattingRules.push(JSON.stringify(r));
            }
          }
        }
      }

      ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
          const val = extractPrimitiveValue(cell.value);
          const formula = extractFormulaText(cell);
          const text = val !== null && val !== undefined ? String(val).trim() : "";
          const numValue = typeof val === "number" && Number.isFinite(val) ? val : null;
          const isDate = parseExcelDateCheck(cell, val);

          const dv = cell.dataValidation;
          if (dv && dv.type === "list" && Array.isArray(dv.formulae)) {
            for (const f of dv.formulae) {
              dataValidationListValues.push(String(f));
            }
          }

          cells.push({
            sheetName: ws.name,
            row: rowNumber,
            col: colNumber,
            formula,
            upperFormula: formula.toUpperCase(),
            value: val,
            text,
            numValue,
            isDate,
          });
        });
      });
    }
  }

  // Fallback inspection of OOXML worksheet XMLs for conditionalFormatting & dataValidation
  for (const xml of worksheetXmls) {
    const cfMatches = xml.match(/<cfRule\b[\s\S]*?(?:<\/cfRule>|\/>)/gi);
    if (cfMatches) {
      for (const m of cfMatches) conditionalFormattingRules.push(m);
    }
    const dvMatches = xml.match(/<dataValidation\b[\s\S]*?(?:<\/dataValidation>|\/>)/gi);
    if (dvMatches) {
      for (const m of dvMatches) {
        if (/type\s*=\s*"list"/i.test(m)) {
          dataValidationListValues.push(m);
        }
      }
    }
  }

  return {
    cells,
    sheetNames,
    worksheetsByLowerName,
    conditionalFormattingRules,
    dataValidationListValues,
    zipEntries,
    pivotTableXmlContents,
    tableXmlCount,
    slicerXmlCount,
    chartXmlCount,
  };
}

function isProperCasePersonName(text: string): boolean {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return false;
  // Must have mixed case (not all caps like DEWI ANGGRAINI)
  return words.every((w) => /^[A-Z][a-z.'-]+$/.test(w));
}

function hasApproxNumber(cells: SheetCellInfo[], expected: number, tolerance = 250): boolean {
  return cells.some(
    (c) => c.numValue !== null && Math.abs(c.numValue - expected) <= tolerance
  );
}

function gradeModule1(data: ParsedWorkbookData): ExcelTaskResult[] {
  const nonEmptyDataSheets = data.cells;

  // Task 1: Proper Case Nama
  const hasProperFormula = nonEmptyDataSheets.some((c) => formulaMatches(c.upperFormula, "PROPER"));
  const properNameCount = nonEmptyDataSheets.filter(
    (c) => c.row >= 5 && isProperCasePersonName(c.text)
  ).length;
  const task1Ok = hasProperFormula || properNameCount >= 15;

  // Task 2: Date conversion (DATE formula or >=15 valid Excel Date cells in data rows)
  const hasDateFormula = nonEmptyDataSheets.some(
    (c) => formulaMatches(c.upperFormula, "DATE") || formulaMatches(c.upperFormula, "DATEVALUE")
  );
  const excelDateCount = nonEmptyDataSheets.filter((c) => c.row >= 5 && c.isDate).length;
  const task2Ok = hasDateFormula || excelDateCount >= 15;

  // Task 3: Remove Duplicates -> unique EMPxxx IDs <= 30 (from original 32 data rows -> 30 unique)
  const empRowMatches = nonEmptyDataSheets.filter((c) => /^EMP\d{3}$/i.test(c.text));
  const empTexts = empRowMatches.map((c) => c.text.toUpperCase());
  const uniqueEmpCount = new Set(empTexts).size;
  const task3Ok = uniqueEmpCount >= 28 && empTexts.length === uniqueEmpCount && empTexts.length <= 30;

  // Task 4: Split Nama Depan & Nama Belakang
  const hasSplitFormula =
    nonEmptyDataSheets.some((c) => formulaMatches(c.upperFormula, "LEFT")) &&
    nonEmptyDataSheets.some(
      (c) =>
        formulaMatches(c.upperFormula, "MID") ||
        formulaMatches(c.upperFormula, "RIGHT") ||
        formulaMatches(c.upperFormula, "TEXTSPLIT")
    );
  const hasSplitHeaders =
    nonEmptyDataSheets.some((c) => c.text.toLowerCase().includes("nama depan")) &&
    nonEmptyDataSheets.some((c) => c.text.toLowerCase().includes("nama belakang"));
  const singleWordNameCount = nonEmptyDataSheets.filter(
    (c) => c.row >= 5 && /^[A-Za-z.'-]{2,20}$/.test(c.text) && !/^EMP|^Admin$|^HR$|^Finance$|^Marketing$|^Operasional$/i.test(c.text)
  ).length;
  const task4Ok = hasSplitFormula || (hasSplitHeaders && singleWordNameCount >= 20);

  // Task 5: Conditional Formatting on Gaji (9000000 and 5500000 rules)
  const cfJoined = data.conditionalFormattingRules.join(" ");
  const hasCf9m = cfJoined.includes("9000000");
  const hasCf55m = cfJoined.includes("5500000");
  const task5Ok = (hasCf9m && hasCf55m) || data.conditionalFormattingRules.length >= 2;

  // Task 6: Data Validation List containing Divisions
  const dvJoined = data.dataValidationListValues.join(" ").toLowerCase();
  const hasDvDivisions =
    (dvJoined.includes("admin") && dvJoined.includes("finance")) ||
    data.dataValidationListValues.length >= 5;
  const task6Ok = hasDvDivisions;

  return [
    {
      number: 1,
      label: "Proper Case Kolom Nama",
      ok: task1Ok,
      hint: task1Ok
        ? "Format Proper Case pada Nama sudah terdeteksi."
        : "Gunakan =PROPER(...) atau rapikan huruf kolom Nama menjadi Kapital di awal tiap kata (minimal 15 baris).",
    },
    {
      number: 2,
      label: "Konversi Tanggal Masuk ke Date Excel",
      ok: task2Ok,
      hint: task2Ok
        ? "Nilai tanggal Excel asli atau rumus DATE sudah terdeteksi."
        : "Ubah teks dd/mm/yyyy menjadi tanggal Excel asli dengan rumus =DATE(...) dan format sel tanggal.",
    },
    {
      number: 3,
      label: "Hapus Duplikat ID Karyawan (30 Unik)",
      ok: task3Ok,
      hint: task3Ok
        ? "Data karyawan sudah bersih tanpa duplikat ID Karyawan (30 baris unik)."
        : `Terdeteksi ${empTexts.length} baris ID Karyawan (${uniqueEmpCount} unik). Jalankan Remove Duplicates berdasarkan ID Karyawan hingga tersisa 30 baris unik.`,
    },
    {
      number: 4,
      label: "Pisah Nama Depan & Nama Belakang",
      ok: task4Ok,
      hint: task4Ok
        ? "Pemisahan Nama Depan dan Nama Belakang sudah terdeteksi."
        : "Tambahkan pemisahan Nama Depan dan Nama Belakang (pakai Text-to-Columns atau rumus LEFT + MID/FIND).",
    },
    {
      number: 5,
      label: "Conditional Formatting Gaji Pokok",
      ok: task5Ok,
      hint: task5Ok
        ? "Aturan Conditional Formatting pada Gaji Pokok sudah terpasang."
        : "Pasang 2 aturan Conditional Formatting pada kolom Gaji Pokok (> 9000000 dan < 5500000).",
    },
    {
      number: 6,
      label: "Data Validation Daftar Divisi",
      ok: task6Ok,
      hint: task6Ok
        ? "Dropdown Data Validation daftar Divisi sudah terdeteksi."
        : "Buat Data Validation bertipe List berisi Admin, HR, Finance, Operasional, Marketing pada kolom Divisi Tujuan.",
    },
  ];
}

function gradeModule2(data: ParsedWorkbookData): ExcelTaskResult[] {
  const cells = data.cells;

  // Master Produk map for expected values in Transaksi:
  // TRX001 (PRD007, 14) -> Buku Catatan (84500 * 14 = 1183000) -> Besar
  // TRX002 -> PRD008 -> Printer Mini? Wait let's also tolerate cached results or formula presence
  const hasVlookup = cells.some((c) => formulaMatches(c.upperFormula, "VLOOKUP"));
  const hasQtyTimesPrice =
    cells.some((c) => /[*×]/.test(c.upperFormula) && c.row >= 5) ||
    hasApproxNumber(cells, 1183000, 100);
  const hasIfOrIfs = cells.some(
    (c) => formulaMatches(c.upperFormula, "IFS") || formulaMatches(c.upperFormula, "IF")
  );
  const hasCategoryValues =
    (cells.some((c) => c.text === "Besar") &&
      cells.some((c) => c.text === "Kecil" || c.text === "Sedang")) ||
    cells.some(
      (c) =>
        c.upperFormula.includes("BESAR") &&
        (c.upperFormula.includes("SEDANG") || c.upperFormula.includes("KECIL"))
    );
  const task3Ok = hasIfOrIfs && (hasCategoryValues || cells.filter((c) => formulaMatches(c.upperFormula, "IF") || formulaMatches(c.upperFormula, "IFS")).length >= 10);

  const hasXlookup = cells.some((c) => formulaMatches(c.upperFormula, "XLOOKUP"));
  const hasIndexMatch =
    cells.some((c) => formulaMatches(c.upperFormula, "INDEX")) &&
    cells.some((c) => formulaMatches(c.upperFormula, "MATCH"));
  const task4Ok = hasXlookup || hasIndexMatch;

  const hasIfna =
    cells.some((c) => formulaMatches(c.upperFormula, "IFNA")) ||
    cells.some((c) => formulaMatches(c.upperFormula, "IFERROR")) ||
    cells.some((c) => c.upperFormula.includes("KODE TIDAK DITEMUKAN")) ||
    cells.some((c) => c.text.toLowerCase().includes("kode tidak ditemukan"));

  return [
    {
      number: 1,
      label: "VLOOKUP Nama Produk & Harga Satuan",
      ok: hasVlookup,
      hint: hasVlookup
        ? "Rumus VLOOKUP pada tabel Transaksi sudah terdeteksi."
        : "Gunakan =VLOOKUP(...) ke sheet Master Produk untuk mengisi Nama Produk dan Harga Satuan.",
    },
    {
      number: 2,
      label: "Perhitungan Total (Qty × Harga Satuan)",
      ok: hasQtyTimesPrice,
      hint: hasQtyTimesPrice
        ? "Perhitungan Total transaksi sudah terdeteksi."
        : "Tambahkan kolom Total dengan rumus perkalian Qty x Harga Satuan di sheet Transaksi.",
    },
    {
      number: 3,
      label: "Kategori Transaksi (IF / IFS)",
      ok: task3Ok,
      hint: task3Ok
        ? "Rumus kategori Besar/Sedang/Kecil memakai IF/IFS sudah sesuai."
        : "Gunakan rumus =IFS(...) atau IF bertingkat untuk mengelompokkan Total ('Besar', 'Sedang', 'Kecil').",
    },
    {
      number: 4,
      label: "Pencarian XLOOKUP / INDEX-MATCH",
      ok: task4Ok,
      hint: task4Ok
        ? "Rumus pencarian modern (XLOOKUP atau INDEX-MATCH) sudah terdeteksi."
        : "Tambahkan kolom pembanding Nama Produk memakai =XLOOKUP(...) atau kombinasi =INDEX(..., MATCH(...)).",
    },
    {
      number: 5,
      label: "Penanganan Error (IFNA / if_not_found)",
      ok: hasIfna,
      hint: hasIfna
        ? "Penanganan pesan 'Kode tidak ditemukan' sudah diterapkan."
        : "Lindungi rumus pencarian Anda memakai =IFNA(..., \"Kode tidak ditemukan\") atau argumen if_not_found di XLOOKUP.",
    },
  ];
}

function gradeModule3(data: ParsedWorkbookData): ExcelTaskResult[] {
  const cells = data.cells;

  const task1Ok =
    cells.some((c) => formulaMatches(c.upperFormula, "SUMIF")) &&
    cells.some((c) => formulaMatches(c.upperFormula, "COUNTIF"));
  const task2Ok = cells.some((c) => formulaMatches(c.upperFormula, "AVERAGEIFS"));
  const task3Ok = cells.some((c) => formulaMatches(c.upperFormula, "SUMIFS"));
  const task4Ok =
    cells.some((c) => formulaMatches(c.upperFormula, "LEFT")) &&
    cells.some(
      (c) =>
        formulaMatches(c.upperFormula, "MID") ||
        formulaMatches(c.upperFormula, "FIND") ||
        formulaMatches(c.upperFormula, "RIGHT")
    );
  const task5Ok = cells.some(
    (c) => formulaMatches(c.upperFormula, "DATEDIF") || formulaMatches(c.upperFormula, "YEARFRAC")
  );
  const task6Ok = cells.some((c) => formulaMatches(c.upperFormula, "TRIM"));

  return [
    {
      number: 1,
      label: "SUMIF & COUNTIF Per Divisi",
      ok: task1Ok,
      hint: task1Ok
        ? "Rumus SUMIF dan COUNTIF sudah terdeteksi."
        : "Gunakan =SUMIF(...) untuk total gaji per divisi dan =COUNTIF(...) untuk jumlah karyawan per divisi.",
    },
    {
      number: 2,
      label: "AVERAGEIFS Bonus Finance Jakarta",
      ok: task2Ok,
      hint: task2Ok
        ? "Rumus AVERAGEIFS multi-kriteria sudah terdeteksi."
        : "Gunakan =AVERAGEIFS(...) dengan kriteria Divisi 'Finance' dan Kota 'Jakarta'.",
    },
    {
      number: 3,
      label: "SUMIFS Total Gaji (> Rp8.000.000)",
      ok: task3Ok,
      hint: task3Ok
        ? "Rumus SUMIFS sudah terdeteksi."
        : "Hitung total gaji karyawan dengan syarat Gaji Pokok > 8000000 menggunakan =SUMIFS(...).",
    },
    {
      number: 4,
      label: "Inisial Nama (LEFT + MID/FIND)",
      ok: task4Ok,
      hint: task4Ok
        ? "Ekstraksi Inisial Nama dengan LEFT + MID/FIND sudah terdeteksi."
        : "Gabungkan huruf depan dan inisial belakang memakai =LEFT(...)&MID(...,FIND(\" \",...)+1,1).",
    },
    {
      number: 5,
      label: "Masa Kerja (DATEDIF / YEARFRAC)",
      ok: task5Ok,
      hint: task5Ok
        ? "Perhitungan masa kerja (DATEDIF/YEARFRAC) sudah terdeteksi."
        : "Tambahkan kolom Masa Kerja memakai =DATEDIF(..., TODAY(), \"Y\") atau =YEARFRAC(...).",
    },
    {
      number: 6,
      label: "Rapikan Spasi (TRIM)",
      ok: task6Ok,
      hint: task6Ok
        ? "Rumus TRIM untuk membersihkan spasi sudah terdeteksi."
        : "Tambahkan kolom hasil pembersihan spasi nama menggunakan rumus =TRIM(...).",
    },
  ];
}

function gradeModule4(data: ParsedWorkbookData): ExcelTaskResult[] {
  const hasExcelTable = data.tableXmlCount >= 1;
  const hasTwoPivots = data.pivotTableXmlContents.length >= 2;
  const hasPercentOfTotal = data.pivotTableXmlContents.some((xml) =>
    /showDataAs\s*=\s*"percentOfTotal"/i.test(xml) || /percentOfTotal/i.test(xml)
  );
  const hasSlicer = data.slicerXmlCount >= 1;
  const hasChart = data.chartXmlCount >= 1;
  const hasDashboardSheet = data.sheetNames.some((s) =>
    s.trim().toLowerCase().includes("dashboard")
  );

  // Task 1: Excel Table + PivotTable
  const task1Ok = hasExcelTable && data.pivotTableXmlContents.length >= 1;
  // Task 2: PivotTable kedua + % of Grand Total
  const task2Ok = hasTwoPivots && hasPercentOfTotal;
  // Task 3: Slicer
  const task3Ok = hasSlicer;
  // Task 4: PivotChart + Dashboard sheet
  const task4Ok = hasChart && hasDashboardSheet;

  return [
    {
      number: 1,
      label: "Excel Table (Ctrl+T) & PivotTable Pertama",
      ok: task1Ok,
      hint: task1Ok
        ? "Excel Table dan PivotTable pertama sudah terdeteksi di file .xlsx."
        : "Pastikan data penjualan sudah diubah ke Excel Table (Ctrl+T) dan minimal ada 1 PivotTable Nilai Transaksi per Kota.",
    },
    {
      number: 2,
      label: "PivotTable Kedua + % of Grand Total",
      ok: task2Ok,
      hint: task2Ok
        ? "PivotTable kedua dengan Show Values As (% of Grand Total) sudah terdeteksi."
        : "Buat PivotTable kedua (Kategori/Bulan) dan atur nilai sebagai '% of Grand Total' (klik kanan nilai > Show Values As).",
    },
    {
      number: 3,
      label: "Slicer Kota",
      ok: task3Ok,
      hint: task3Ok
        ? "Slicer interaktif pada workbook sudah terdeteksi."
        : "Sisipkan Slicer untuk kolom Kota (PivotTable Analyze > Insert Slicer) lalu simpan file di Microsoft Excel/Calc.",
    },
    {
      number: 4,
      label: "PivotChart & Sheet Dashboard",
      ok: task4Ok,
      hint: task4Ok
        ? "Grafik (PivotChart) dan sheet Dashboard sudah tersusun."
        : "Tambahkan PivotChart dan pindahkan ke sheet baru bernama 'Dashboard'.",
    },
  ];
}

function gradeModule5(data: ParsedWorkbookData): ExcelTaskResult[] {
  const cells = data.cells;

  // Task 1: Transport (*25000) & Potongan (*100000)
  const hasTransport =
    cells.some((c) => c.upperFormula.includes("25000")) ||
    hasApproxNumber(cells, 19 * 25000, 100);
  const hasPotongan =
    cells.some((c) => c.upperFormula.includes("100000")) ||
    hasApproxNumber(cells, 3 * 100000, 100);
  const task1Ok = hasTransport && hasPotongan;

  // Task 2: Gaji Bersih + IF 'Lembur Layak'
  const hasNetSalary =
    cells.some((c) => /[+\-]/.test(c.upperFormula) && c.row >= 5) &&
    hasApproxNumber(cells, 6050057 + 19 * 25000 - 3 * 100000, 500);
  const hasLemburStatus =
    cells.some((c) => formulaMatches(c.upperFormula, "IF")) &&
    (cells.some((c) => c.upperFormula.includes("LEMBUR LAYAK")) ||
      cells.some((c) => c.text.toLowerCase().includes("lembur layak")));
  const task2Ok = hasNetSalary && hasLemburStatus;

  // Task 3: SUMIF per Divisi & AVERAGE
  const task3Ok =
    cells.some((c) => formulaMatches(c.upperFormula, "SUMIF")) &&
    cells.some((c) => formulaMatches(c.upperFormula, "AVERAGE"));

  // Task 4: Kasus Stok IF Reorder / Aman
  const hasReorderFormula =
    cells.some(
      (c) =>
        formulaMatches(c.upperFormula, "IF") &&
        (c.upperFormula.includes("REORDER") || c.upperFormula.includes("AMAN"))
    ) ||
    (cells.some((c) => c.text.toLowerCase() === "reorder") &&
      cells.some((c) => c.text.toLowerCase() === "aman"));

  // Task 5: COUNTIF Reorder & Conditional Formatting
  const hasCountifReorder = cells.some(
    (c) =>
      formulaMatches(c.upperFormula, "COUNTIF") &&
      (c.upperFormula.includes("REORDER") || c.numValue !== null)
  );
  const hasReorderCf =
    data.conditionalFormattingRules.some((r) => r.toLowerCase().includes("reorder")) ||
    data.conditionalFormattingRules.length >= 1;
  const task5Ok = hasCountifReorder && hasReorderCf;

  return [
    {
      number: 1,
      label: "Tunjangan Transport & Potongan Izin",
      ok: task1Ok,
      hint: task1Ok
        ? "Rumus Tunjangan (× Rp25.000) dan Potongan (× Rp100.000) sudah terdeteksi."
        : "Pada sheet Kasus Gaji, hitung Tunjangan = Hari Hadir * 25000 dan Potongan = Hari Izin * 100000.",
    },
    {
      number: 2,
      label: "Gaji Bersih & Status Lembur Layak",
      ok: task2Ok,
      hint: task2Ok
        ? "Perhitungan Gaji Bersih dan status 'Lembur Layak' sudah sesuai."
        : "Hitung Gaji Bersih = Gaji Pokok + Tunjangan - Potongan serta kolom IF(Hari Hadir=22, \"Lembur Layak\", ...).",
    },
    {
      number: 3,
      label: "Rekap Divisi (SUMIF) & Rata-rata (AVERAGE)",
      ok: task3Ok,
      hint: task3Ok
        ? "Rumus SUMIF per divisi dan AVERAGE sudah terdeteksi."
        : "Tambahkan ringkasan total Gaji Bersih per Divisi dengan =SUMIF(...) serta rata-rata seluruh karyawan dengan =AVERAGE(...).",
    },
    {
      number: 4,
      label: "Status Stok Gudang (IF Reorder / Aman)",
      ok: hasReorderFormula,
      hint: hasReorderFormula
        ? "Logika status Stok ('Reorder' / 'Aman') sudah terdeteksi."
        : "Pada sheet Kasus Stok, gunakan =IF(Stok_Saat_Ini < Stok_Minimum, \"Reorder\", \"Aman\").",
    },
    {
      number: 5,
      label: "Hitung Item Reorder (COUNTIF) & Conditional Formatting",
      ok: task5Ok,
      hint: task5Ok
        ? "COUNTIF item Reorder dan Conditional Formatting sudah terpasang."
        : "Hitung jumlah barang 'Reorder' memakai =COUNTIF(..., \"Reorder\") dan sorot barisnya dengan Conditional Formatting.",
    },
  ];
}

export async function gradeExcelModule(
  moduleNumber: number,
  buffer: Buffer
): Promise<ExcelGradeResult> {
  if (!Number.isInteger(moduleNumber) || moduleNumber < 1 || moduleNumber > 5) {
    throw new Error("Nomor modul tidak valid (harus 1 hingga 5).");
  }

  const parsed = await parseWorkbookForGrading(buffer);

  let tasks: ExcelTaskResult[];
  switch (moduleNumber) {
    case 1:
      tasks = gradeModule1(parsed);
      break;
    case 2:
      tasks = gradeModule2(parsed);
      break;
    case 3:
      tasks = gradeModule3(parsed);
      break;
    case 4:
      tasks = gradeModule4(parsed);
      break;
    case 5:
      tasks = gradeModule5(parsed);
      break;
    default:
      tasks = [];
  }

  const passedCount = tasks.filter((t) => t.ok).length;
  const totalCount = Math.max(1, tasks.length);
  const score = Math.round((passedCount / totalCount) * 100);
  const passed = score >= EXCEL_MIN_MODULE_PASS_SCORE;

  return {
    moduleNumber,
    passed,
    score,
    tasks,
  };
}
