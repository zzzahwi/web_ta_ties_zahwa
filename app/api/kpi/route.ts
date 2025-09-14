import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";
import fs from "fs";
import path from "path";

function readCSV(file: string) {
  const filePath = path.join(process.cwd(), "public", "data", file);
  const raw = fs.readFileSync(filePath, "utf8");
  return parse(raw, { columns: true, skip_empty_lines: true });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = Number(searchParams.get("month"));
  const year = Number(searchParams.get("year"));
  const domicile = (searchParams.get("domicile") || "").toLowerCase();

  if (!month || !year || !domicile) {
    return NextResponse.json({ aktif: 0, berakhir: 0, bertambah: 0, berkurang: 0 });
  }

  if (domicile === "global") {
    const rows: any[] = readCSV("global_monthly_retention_churn.csv");
    const row = rows.find(r => Number(r.year) === year && Number(r.month) === month);
    return NextResponse.json({
      aktif: Number(row?.aktif || 0),
      berakhir: Number(row?.berakhir || 0),
      bertambah: Number(row?.bertambah || 0),
      berkurang: Number(row?.berkurang || 0),
    });
  } else {
    const rows: any[] = readCSV("final_table_dashboard.csv");
    const row = rows.find(r =>
      (r.domisili || "").toLowerCase() === domicile &&
      Number(r.year) === year &&
      Number(r.month) === month
    );
    return NextResponse.json({
      aktif: Number(row?.aktif_akhir ?? row?.aktif ?? 0),
      berakhir: Number(row?.berkurang ?? 0), // berakhir = berkurang (mapping yang benar)
      bertambah: Number(row?.bertambah ?? 0),
      berkurang: Number(row?.berkurang ?? 0),
    });
  }
}
