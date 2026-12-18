import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import {
  MAX_EXCEL_UPLOAD_BYTES,
  gradeExcelModule,
  hasXlsxMagicBytes,
} from "../src/lib/excel-grader";

function workbookPath(name: string) {
  return path.join(process.cwd(), "data", "excel-course", name);
}

async function loadWorkbookForEdit(buf: Buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as Parameters<ExcelJS.Workbook["xlsx"]["load"]>[0]);
  wb.created = new Date();
  wb.modified = new Date();
  return wb;
}

describe("Excel in-memory grader", () => {
  it("rejects non-xlsx buffers and enforces 2 MB constant", () => {
    assert.equal(MAX_EXCEL_UPLOAD_BYTES, 2 * 1024 * 1024);
    assert.equal(hasXlsxMagicBytes(Buffer.from("plain text")), false);
  });

  it("grades Modul 1 starter file as not passed, and passes when all 6 tasks are solved", async () => {
    const starterBuf = fs.readFileSync(workbookPath("modul-1-data-cleaning.xlsx"));
    const starterResult = await gradeExcelModule(1, starterBuf);
    assert.equal(starterResult.passed, false);
    assert.ok(starterResult.score < 100);

    const wb = await loadWorkbookForEdit(starterBuf);
    const ws = wb.getWorksheet("Data")!;

    // Remove rows 35..36 (duplicate rows so 30 unique EMP rows remain: rows 5..34)
    for (const r of [35, 36]) {
      for (let c = 1; c <= 7; c++) {
        ws.getRow(r).getCell(c).value = null;
      }
    }

    // Populate formulas cleanly for tasks 1, 2, 4 + Data Validation list
    for (let r = 5; r <= 34; r++) {
      ws.getCell(`H${r}`).value = { formula: `PROPER(B${r})`, result: "Dewi Anggraini" };
      ws.getCell(`I${r}`).value = {
        formula: `DATE(RIGHT(G${r},4),MID(G${r},4,2),LEFT(G${r},2))`,
        result: new Date(2025, 11, 5),
      };
      ws.getCell(`I${r}`).numFmt = "dd-mmm-yyyy";
      ws.getCell(`J${r}`).value = {
        formula: `LEFT(B${r},FIND(" ",B${r})-1)`,
        result: "Dewi",
      };
      ws.getCell(`K${r}`).value = {
        formula: `MID(B${r},FIND(" ",B${r})+1,50)`,
        result: "Anggraini",
      };
      ws.getCell(`L${r}`).dataValidation = {
        type: "list",
        formulae: ['"Admin,HR,Finance,Operasional,Marketing"'],
      };
    }

    ws.addConditionalFormatting({
      ref: "F5:F34",
      rules: [
        {
          type: "cellIs",
          operator: "greaterThan",
          priority: 1,
          formulae: [9000000],
          style: {},
        },
        {
          type: "cellIs",
          operator: "lessThan",
          priority: 2,
          formulae: [5500000],
          style: {},
        },
      ],
    });

    const outBuf = Buffer.from(await wb.xlsx.writeBuffer());
    const solvedResult = await gradeExcelModule(1, outBuf);
    assert.deepEqual(
      solvedResult.tasks.filter((t) => !t.ok),
      []
    );
    assert.equal(solvedResult.passed, true);
    assert.equal(solvedResult.score, 100);
  });

  it("grades Modul 2, Modul 3, and Modul 5 cleanly when solved", async () => {
    // Modul 2
    const m2Buf = fs.readFileSync(workbookPath("modul-2-rumus-pencarian.xlsx"));
    assert.equal((await gradeExcelModule(2, m2Buf)).passed, false);

    const wb2 = await loadWorkbookForEdit(m2Buf);
    const tx = wb2.getWorksheet("Transaksi")!;
    tx.getCell("E5").value = {
      formula: "IFNA(VLOOKUP(B5,'Master Produk'!$A$5:$C$12,2,FALSE),\"Kode tidak ditemukan\")",
      result: "Buku Catatan",
    };
    tx.getCell("F5").value = {
      formula: "VLOOKUP(B5,'Master Produk'!$A$5:$C$12,3,FALSE)",
      result: 84500,
    };
    tx.getCell("G5").value = { formula: "C5*F5", result: 1183000 };
    tx.getCell("H5").value = {
      formula: "IFS(G5>=1000000,\"Besar\",G5>=500000,\"Sedang\",TRUE,\"Kecil\")",
      result: "Besar",
    };
    tx.getCell("I5").value = {
      formula: "XLOOKUP(B5,'Master Produk'!$A$5:$A$12,'Master Produk'!$B$5:$B$12)",
      result: "Buku Catatan",
    };
    tx.getCell("J5").value = { formula: "IF(G5>=1000000,\"Besar\",\"Kecil\")", result: "Kecil" };
    const m2Solved = await gradeExcelModule(2, Buffer.from(await wb2.xlsx.writeBuffer()));
    assert.equal(m2Solved.passed, true);
    assert.equal(m2Solved.score, 100);

    // Modul 3
    const m3Buf = fs.readFileSync(workbookPath("modul-3-agregasi-laporan.xlsx"));
    assert.equal((await gradeExcelModule(3, m3Buf)).passed, false);
    const wb3 = await loadWorkbookForEdit(m3Buf);
    const ws3 = wb3.getWorksheet("Data")!;
    ws3.getCell("H5").value = { formula: "LEFT(B5,1)&MID(B5,FIND(\" \",B5)+1,1)", result: "AP" };
    ws3.getCell("I5").value = { formula: "DATEDIF(G5,TODAY(),\"Y\")", result: 1 };
    ws3.getCell("J5").value = { formula: "TRIM(B5)", result: "Andi Pratama" };
    ws3.getCell("K5").value = { formula: "SUMIF($C$5:$C$44,\"Admin\",$E$5:$E$44)", result: 10000000 };
    ws3.getCell("K6").value = { formula: "COUNTIF($C$5:$C$44,\"Admin\")", result: 8 };
    ws3.getCell("K7").value = {
      formula: "AVERAGEIFS($F$5:$F$44,$C$5:$C$44,\"Finance\",$D$5:$D$44,\"Jakarta\")",
      result: 900000,
    };
    ws3.getCell("K8").value = {
      formula: "SUMIFS($E$5:$E$44,$E$5:$E$44,\">8000000\")",
      result: 50000000,
    };
    const m3Solved = await gradeExcelModule(3, Buffer.from(await wb3.xlsx.writeBuffer()));
    assert.equal(m3Solved.passed, true);

    // Modul 5
    const m5Buf = fs.readFileSync(workbookPath("modul-5-studi-kasus-tes-kerja.xlsx"));
    assert.equal((await gradeExcelModule(5, m5Buf)).passed, false);
    const wb5 = await loadWorkbookForEdit(m5Buf);
    const gaji = wb5.getWorksheet("Kasus Gaji")!;
    const stok = wb5.getWorksheet("Kasus Stok")!;
    gaji.getCell("G5").value = { formula: "E5*25000", result: 475000 };
    gaji.getCell("H5").value = { formula: "F5*100000", result: 300000 };
    gaji.getCell("I5").value = { formula: "D5+G5-H5", result: 6225057 };
    gaji.getCell("J5").value = { formula: "IF(E5=22,\"Lembur Layak\",\"-\")", result: "-" };
    gaji.getCell("K5").value = { formula: "SUMIF($C$5:$C$24,\"Admin\",$I$5:$I$24)", result: 12000000 };
    gaji.getCell("K6").value = { formula: "AVERAGE($I$5:$I$24)", result: 6500000 };

    stok.getCell("E5").value = { formula: "IF(C5<D5,\"Reorder\",\"Aman\")", result: "Aman" };
    stok.getCell("F5").value = { formula: "COUNTIF($E$5:$E$19,\"Reorder\")", result: 4 };
    stok.addConditionalFormatting({
      ref: "A5:E19",
      rules: [
        {
          type: "expression",
          priority: 1,
          formulae: ['$E5="Reorder"'],
          style: {},
        },
      ],
    });
    const m5Solved = await gradeExcelModule(5, Buffer.from(await wb5.xlsx.writeBuffer()));
    assert.equal(m5Solved.passed, true);
  });

  it("grades Modul 4 OOXML structures (Table, 2 PivotTables + percentOfTotal, Slicer, Chart, Dashboard sheet)", async () => {
    const m4Buf = fs.readFileSync(workbookPath("modul-4-pivottable-dashboard.xlsx"));
    assert.equal((await gradeExcelModule(4, m4Buf)).passed, false);

    const wb4 = await loadWorkbookForEdit(m4Buf);
    wb4.addWorksheet("Dashboard");
    const baseZip = await JSZip.loadAsync(await wb4.xlsx.writeBuffer());
    baseZip.file(
      "xl/tables/table1.xml",
      '<table id="1" name="Tabel1" ref="A4:F304"><tableColumns count="1"><tableColumn id="1" name="Tanggal"/></tableColumns></table>'
    );
    baseZip.file("xl/pivotTables/pivotTable1.xml", "<pivotTableDefinition name=\"Pivot1\"/>");
    baseZip.file(
      "xl/pivotTables/pivotTable2.xml",
      "<pivotTableDefinition name=\"Pivot2\"><dataFields><dataField showDataAs=\"percentOfTotal\"/></dataFields></pivotTableDefinition>"
    );
    baseZip.file("xl/slicers/slicer1.xml", "<slicers><slicer name=\"Kota\"/></slicers>");
    baseZip.file("xl/charts/chart1.xml", "<c:chartSpace/>");

    const simulatedSolved = await baseZip.generateAsync({ type: "nodebuffer" });
    const m4Solved = await gradeExcelModule(4, simulatedSolved);
    assert.equal(m4Solved.passed, true);
    assert.equal(m4Solved.score, 100);
  });

  it("passes a module once score reaches >= 50% and keeps < 50% failed", async () => {
    const m4Buf = fs.readFileSync(workbookPath("modul-4-pivottable-dashboard.xlsx"));
    const wb4 = await loadWorkbookForEdit(m4Buf);
    wb4.addWorksheet("Dashboard");
    const halfZip = await JSZip.loadAsync(await wb4.xlsx.writeBuffer());
    halfZip.file(
      "xl/tables/table1.xml",
      '<table id="1" name="Tabel1" ref="A4:F304"><tableColumns count="1"><tableColumn id="1" name="Tanggal"/></tableColumns></table>'
    );
    halfZip.file("xl/pivotTables/pivotTable1.xml", '<pivotTableDefinition name="Pivot1"/>');
    halfZip.file("xl/charts/chart1.xml", "<c:chartSpace/>");
    // 2 of 4 tasks completed (Task 1 & Task 4) => 50% => should pass
    const fiftyPctRes = await gradeExcelModule(4, await halfZip.generateAsync({ type: "nodebuffer" }));
    assert.equal(fiftyPctRes.score, 50);
    assert.equal(fiftyPctRes.passed, true);

    // 1 of 4 tasks completed => 25% => should fail
    const oneFourthZip = await JSZip.loadAsync(await wb4.xlsx.writeBuffer());
    oneFourthZip.file("xl/charts/chart1.xml", "<c:chartSpace/>");
    const twentyFiveRes = await gradeExcelModule(4, await oneFourthZip.generateAsync({ type: "nodebuffer" }));
    assert.equal(twentyFiveRes.score, 25);
    assert.equal(twentyFiveRes.passed, false);
  });
});
