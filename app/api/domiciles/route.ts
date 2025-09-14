import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";
import fs from "fs";
import path from "path";

function readCSV(file: string) {
  const filePath = path.join(process.cwd(), "public", "data", file);
  const raw = fs.readFileSync(filePath, "utf8");
  return parse(raw, { columns: true, skip_empty_lines: true });
}

export async function GET() {
  try {
    const rows: any[] = readCSV("final_table_dashboard.csv");
    const set = new Set<string>();
    for (const r of rows) {
      const d = (r.domisili ?? "").toString().trim();
      if (d) set.add(d);
    }
    const list = Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
    return NextResponse.json(["Global", ...list]);
  } catch (e) {
    console.error("domiciles api error:", e);
    return NextResponse.json(["Global"], { status: 200 });
  }
}
