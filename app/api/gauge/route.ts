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

  if (!month || !year || !domicile) return NextResponse.json({ churnRate: 0, retentionRate: 0 });

  if (domicile === "global") {
    const rows: any[] = readCSV("global_monthly_retention_churn.csv");
    const r = rows.find(x => Number(x.year) === year && Number(x.month) === month);
    return NextResponse.json({
      churnRate: Math.round(Number(r?.churn_rate || 0)),
      retentionRate: Math.round(Number(r?.retention_rate || 0)),
    });
  } else {
    const rows: any[] = readCSV("final_table_dashboard.csv");
    const r = rows.find(x =>
      (x.domisili || "").toLowerCase() === domicile &&
      Number(x.year) === year && Number(x.month) === month
    );
    const churnCol = viewType === "actual" ? "churn_rate" : "churn_pred";
    const retCol   = viewType === "actual" ? "retention_rate" : "retention_pred";
    return NextResponse.json({
      churnRate: Math.round(Number(r?.[churnCol] || 0)),
      retentionRate: Math.round(Number(r?.[retCol] || 0)),
    });
  }
}
