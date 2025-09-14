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
  const year = Number(searchParams.get("year"));
  const domicile = (searchParams.get("domicile") || "").toLowerCase();
  const months = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ags","Sep","Okt","Nov","Des"];
  const out: any[] = [];

  if (!year || !domicile) return NextResponse.json(out);

  if (domicile === "global") {
    const rows: any[] = readCSV("global_monthly_retention_churn.csv");
    for (let m = 1; m <= 12; m++) {
      const r = rows.find(x => Number(x.year) === year && Number(x.month) === m);
      out.push({ month: months[m-1], bertambah: Number(r?.bertambah || 0), berkurang: Number(r?.berkurang || 0) });
    }
  } else {
    const rows: any[] = readCSV("final_table_dashboard.csv");
    const d = rows.filter(x => (x.domisili || "").toLowerCase() === domicile && Number(x.year) === year);
    for (let m = 1; m <= 12; m++) {
      const r = d.find(x => Number(x.month) === m);
      out.push({ month: months[m-1], bertambah: Number(r?.bertambah || 0), berkurang: Number(r?.berkurang || 0) });
    }
  }
  return NextResponse.json(out);
}
