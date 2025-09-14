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
  const viewType = (searchParams.get("view_type") || "prediction").toLowerCase();

  // Top-5 hanya untuk Global. Non-Global → kosong (judul tetap di frontend)
  if (!month || !year || domicile !== "global") return NextResponse.json([]);

  const rows: any[] = readCSV("top5_city_contribution.csv")
    .filter(x => Number(x.year) === year && Number(x.month) === month);

  if (!rows.length) return NextResponse.json([]);

  const candidates = viewType === "actual"
    ? ["contrib_actual", "contribution_actual", "contribution", "value"]
    : ["contrib_pred",   "contribution_pred",   "contribution", "value"];

  const contribCol = candidates.find(c => c in rows[0]);
  const cityCol = "domisili" in rows[0] ? "domisili" : ("city" in rows[0] ? "city" : "");

  if (!contribCol || !cityCol) return NextResponse.json([]);

  const top = rows
    .sort((a, b) => Number(b[contribCol]) - Number(a[contribCol]))
    .slice(0, 5)
    .map(r => ({ city: r[cityCol], value: Number(r[contribCol]) }));

  return NextResponse.json(top);
}
