import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { verifyExcelParticipantAccess } from "@/lib/excel-server";
import {
  EXCEL_BONUS_WORKBOOK,
  EXCEL_COURSE_MODULES,
} from "@/lib/excel-course";

export const dynamic = "force-dynamic";

const ALLOWED_WORKBOOKS = new Map<
  string,
  { fileName: string; isFreePreview: boolean }
>();

for (const mod of EXCEL_COURSE_MODULES) {
  ALLOWED_WORKBOOKS.set(mod.workbookFile, {
    fileName: mod.workbookFile,
    isFreePreview: mod.isFreePreview,
  });
  ALLOWED_WORKBOOKS.set(mod.slug, {
    fileName: mod.workbookFile,
    isFreePreview: mod.isFreePreview,
  });
  ALLOWED_WORKBOOKS.set(`modul-${mod.number}`, {
    fileName: mod.workbookFile,
    isFreePreview: mod.isFreePreview,
  });
}

ALLOWED_WORKBOOKS.set(EXCEL_BONUS_WORKBOOK.fileName, {
  fileName: EXCEL_BONUS_WORKBOOK.fileName,
  isFreePreview: false,
});
ALLOWED_WORKBOOKS.set("bonus", {
  fileName: EXCEL_BONUS_WORKBOOK.fileName,
  isFreePreview: false,
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const requestedFile = searchParams.get("file")?.trim() || "";
  const code = searchParams.get("code")?.trim() || "";
  const token = searchParams.get("token")?.trim() || "";

  const entry = ALLOWED_WORKBOOKS.get(requestedFile);
  if (!entry) {
    return NextResponse.json(
      { error: "File latihan tidak ditemukan." },
      { status: 404 }
    );
  }

  if (!entry.isFreePreview) {
    const access = await verifyExcelParticipantAccess({
      enrollmentCode: code,
      accessToken: token,
    });
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }
  }

  const filePath = path.join(
    process.cwd(),
    "data",
    "excel-course",
    entry.fileName
  );

  try {
    const fileBuffer = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${entry.fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Failed reading workbook:", entry.fileName, error);
    return NextResponse.json(
      { error: "File latihan belum tersedia di server." },
      { status: 404 }
    );
  }
}
