"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart as RBarChart,
  Bar,
  Tooltip as RTooltip,
} from "recharts";

// ========================
// Helpers (UI-only)
// ========================
const MONTHS = [
  { value: "1", label: "Januari" },
  { value: "2", label: "Februari" },
  { value: "3", label: "Maret" },
  { value: "4", label: "April" },
  { value: "5", label: "Mei" },
  { value: "6", label: "Juni" },
  { value: "7", label: "Juli" },
  { value: "8", label: "Agustus" },
  { value: "9", label: "September" },
  { value: "10", label: "Oktober" },
  { value: "11", label: "November" },
  { value: "12", label: "Desember" },
];

function generateYears() {
  const years: string[] = [];
  for (let y = 2008; y <= 2026; y++) years.push(String(y));
  return years;
}

// ========================
// Page
// ========================
export default function DashboardPage() {
  // FILTER UI (default)
  const [selectedMonth, setSelectedMonth] = useState("4");
  const [selectedYear, setSelectedYear] = useState("2015");
  const [selectedDomicile, setSelectedDomicile] = useState("Global");
  const [viewType, setViewType] = useState<"prediction" | "actual">("actual");

  // APPLY trigger (fetch hanya saat ini naik)
  const [applyTick, setApplyTick] = useState(0);

  // DATA STATES
  const [kpi, setKpi] = useState({ aktif: 0, berakhir: 0, bertambah: 0, berkurang: 0 });
  const [trend, setTrend] = useState<{ month: string; bertambah: number; berkurang: number }[]>([]);
  const [gauge, setGauge] = useState({ churnRate: 0, retentionRate: 0 });
  const [top5, setTop5] = useState<{ city: string; value: number }[]>([]);
  const [loading, setLoading] = useState(false);

  // Dropdown options
  const availableYears = generateYears();
  const [availableDomiciles, setAvailableDomiciles] = useState<string[]>(["Global"]);

  // Ambil list domisili dari CSV via API (sekali saat mount)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/domiciles", { cache: "no-store" });
        const list = await res.json();
        if (Array.isArray(list) && list.length) {
          setAvailableDomiciles(list);
          if (!selectedDomicile) setSelectedDomicile("Global");
        }
      } catch (e) {
        console.error("load domiciles failed:", e);
        setAvailableDomiciles((prev) => (prev.length ? prev : ["Global"]));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Logic UI
  const isActualDisabled = selectedYear === "2026";
  const isGlobal = useMemo(() => selectedDomicile.toLowerCase() === "global", [selectedDomicile]);

  // APPLY button
  const canApply =
    selectedMonth &&
    selectedYear &&
    selectedDomicile &&
    selectedMonth !== "--not-selected--" &&
    selectedYear !== "--not-selected--" &&
    selectedDomicile !== "--not-selected--";

  const handleApply = () => {
    if (!canApply) return;
    setApplyTick((n) => n + 1);
  };

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    if (year === "2026" && selectedMonth !== "1" && selectedMonth !== "--not-selected--") {
      setSelectedMonth("1");
    }
    if (year === "2026" && viewType === "actual") {
      setViewType("prediction");
    }
  };

  // ========================
  // FETCHERS (via API routes)
  // Penting: effect hanya tergantung applyTick,
  // jadi perubahan filter TIDAK memicu fetch
  // sebelum tombol APPLY diklik.
  // ========================
  useEffect(() => {
    if (applyTick === 0) return; // belum pernah apply
    const fetchAll = async () => {
      setLoading(true);
      try {
        const qsKpi = new URLSearchParams({
          month: selectedMonth,
          year: selectedYear,
          domicile: selectedDomicile,
          view_type: viewType,
        }).toString();

        const qsTrend = new URLSearchParams({
          year: selectedYear,
          domicile: selectedDomicile,
        }).toString();

        const qsGauge = new URLSearchParams({
          month: selectedMonth,
          year: selectedYear,
          domicile: selectedDomicile,
          view_type: viewType,
        }).toString();

        // KPI
        const kpiRes = await fetch(`/api/kpi?${qsKpi}`, { cache: "no-store" });
        setKpi(await kpiRes.json());

        // TREND
        const trendRes = await fetch(`/api/trend?${qsTrend}`, { cache: "no-store" });
        setTrend(await trendRes.json());

        // GAUGE
        const gaugeRes = await fetch(`/api/gauge?${qsGauge}`, { cache: "no-store" });
        setGauge(await gaugeRes.json());

        // TOP-5 (hanya saat Global)
        if (isGlobal) {
          const topRes = await fetch(`/api/top5?${qsKpi}`, { cache: "no-store" });
          setTop5(await topRes.json());
        } else {
          setTop5([]);
        }
      } catch (e) {
        console.error("Fetch dashboard failed:", e);
        setKpi({ aktif: 0, berakhir: 0, bertambah: 0, berkurang: 0 });
        setTrend([]);
        setGauge({ churnRate: 0, retentionRate: 0 });
        setTop5([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyTick]); // <-- cuma applyTick

  // ========================
  // UI: Gauge kecil
  // ========================
  const GaugeChart = ({ percentage, title }: { percentage: number; title: string }) => (
    <Card className="h-full">
      <CardContent className="p-3">
        <h3 className="text-sm font-bold text-center mb-2">{title}</h3>
        <div className="relative w-24 h-12 mx-auto">
          <svg viewBox="0 0 100 50" className="w-full h-full">
            <path d="M 10 40 A 30 30 0 0 1 90 40" stroke="#e5e7eb" strokeWidth="8" fill="none" />
            <path
              d="M 10 40 A 30 30 0 0 1 90 40"
              stroke="#dc2626"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${percentage * 1.26} 126`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold">{Math.round(percentage)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // ========================
  // RENDER
  // ========================
  return (
    <div className="h-screen overflow-hidden" style={{ background: "#f4f5f7" }}>
      {/* Header */}
      <nav className="px-4 py-2" style={{ background: "#c62828", color: "white" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-wide">DASHBOARD PESERTA ASURANSI INHEALTH</h1>
          <div className="flex gap-2">
            <Link href="/account">
              <Button
                variant="outline"
                size="sm"
                className="text-white border-white hover:bg-white hover:text-red-800 bg-transparent text-xs px-3 py-1"
              >
                <span className="mr-1">👤</span> Account
              </Button>
            </Link>
            <Link href="/">
              <Button size="sm" className="bg-yellow-500 text-black hover:bg-yellow-400 font-bold text-xs px-3 py-1">
                <span className="mr-1">🚪</span> Log Out
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="h-[calc(100vh-60px)] p-3">
        {/* Filter Controls */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="flex gap-2">
            <Button
              variant={viewType === "prediction" ? "default" : "outline"}
              onClick={() => setViewType("prediction")}
              className={`text-xs px-3 py-1 ${viewType === "prediction" ? "bg-red-600 hover:bg-red-700" : ""}`}
            >
              PREDICTION
            </Button>
            <Button
              variant={viewType === "actual" ? "default" : "outline"}
              onClick={() => setViewType("actual")}
              disabled={isActualDisabled}
              className={`text-xs px-3 py-1 ${viewType === "actual" ? "bg-black hover:bg-gray-800" : ""}`}
            >
              ACTUAL
            </Button>
          </div>

          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue placeholder="--Bulan--" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="--not-selected--">--not selected--</SelectItem>
              {(selectedYear === "2026" ? MONTHS.slice(0, 1) : MONTHS).map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedYear} onValueChange={handleYearChange}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue placeholder="--Tahun--" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="--not-selected--">--not selected--</SelectItem>
              {availableYears.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedDomicile} onValueChange={setSelectedDomicile}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue placeholder="--Domisili--" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="--not-selected--">--not selected--</SelectItem>
              {availableDomiciles.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={handleApply}
            disabled={!canApply || loading}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs px-4 py-1 h-8"
          >
            {loading ? "LOADING..." : "APPLY"}
          </Button>
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-12 gap-3 h-[calc(100%-80px)]">
          {/* Left tiles */}
          <div className="col-span-3 grid grid-rows-4 gap-2">
            <Card className="text-white rounded-lg shadow-lg" style={{ background: "#133b6b" }}>
              <CardContent className="p-3 text-center h-full flex flex-col justify-center">
                <div className="text-2xl font-bold mb-1">{kpi.aktif.toLocaleString("id-ID")}</div>
                <div className="text-xs uppercase tracking-wide opacity-95">PESERTA AKTIF</div>
              </CardContent>
            </Card>

            <Card className="text-white rounded-lg shadow-lg" style={{ background: "#133b6b" }}>
              <CardContent className="p-3 text-center h-full flex flex-col justify-center">
                <div className="text-2xl font-bold mb-1">{kpi.berakhir.toLocaleString("id-ID")}</div>
                <div className="text-xs uppercase tracking-wide opacity-95">PESERTA BERAKHIR</div>
              </CardContent>
            </Card>

            <Card className="text-white rounded-lg shadow-lg" style={{ background: "#133b6b" }}>
              <CardContent className="p-3 text-center h-full flex flex-col justify-center">
                <div className="text-2xl font-bold mb-1">{kpi.bertambah.toLocaleString("id-ID")}</div>
                <div className="text-xs uppercase tracking-wide opacity-95">PESERTA BERTAMBAH</div>
              </CardContent>
            </Card>

            <Card className="text-white rounded-lg shadow-lg" style={{ background: "#133b6b" }}>
              <CardContent className="p-3 text-center h-full flex flex-col justify-center">
                <div className="text-2xl font-bold mb-1">{kpi.berkurang.toLocaleString("id-ID")}</div>
                <div className="text-xs uppercase tracking-wide opacity-95">PESERTA BERKURANG</div>
              </CardContent>
            </Card>
          </div>

          {/* Center charts */}
          <div className="col-span-6 grid grid-rows-2 gap-2">
            {/* Trend 12 bulan */}
            <Card className="rounded-lg shadow-lg">
              <CardContent className="p-3 h-full">
                <h3 className="text-sm font-bold mb-2">Tren Peserta dalam 12 Bulan</h3>
                <div className="h-[calc(100%-32px)]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RLineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      
                      <RTooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        contentStyle={{ borderRadius: 8, padding: "6px 8px" }}
                        // Hapus judul label di atas tooltip
                        labelFormatter={() => ""}
                        // Tampilkan: "berkurang : 8" / "bertambah : 0"
                        formatter={(value: any, name: any) => {
                          const label = name === "berkurang" ? "berkurang" : "bertambah";
                          return [Number(value), label]; // [value, name]
                        }}
                        // urutkan: berkurang (merah) di atas
                        itemSorter={(item) => (item.name === "berkurang" ? -1 : 1)}
                      />

                      <Line
                        type="monotone"
                        dataKey="berkurang"
                        stroke="#dc2626"
                        strokeWidth={2}
                        dot={{ fill: "#dc2626", strokeWidth: 1, r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="bertambah"
                        stroke="#000000"
                        strokeWidth={2}
                        dot={{ fill: "#000000", strokeWidth: 1, r: 3 }}
                      />
                    </RLineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Top-5 */}
            <Card className="rounded-lg shadow-lg">
              <CardContent className="p-3 h-full">
                <h3 className="text-sm font-bold mb-2">Top 5 Kota Kontributor Churn Rate</h3>
                <div className="h-[calc(100%-32px)]">
                  {isGlobal && top5.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <RBarChart data={top5}>
                        <XAxis dataKey="city" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        
                        <RTooltip
                          cursor={{ fill: "rgba(0,0,0,0.04)" }}
                          contentStyle={{ borderRadius: 8, padding: "6px 8px" }}
                          labelFormatter={() => ""}                       
                          formatter={(value: any) => [`${Number(value)}%`, ""]}
                        />
                        
                        <Bar dataKey="value" fill="#133b6b" />
                      </RBarChart>
                    </ResponsiveContainer>
                  ) : (
                    // Saat non-Global, area kosong (tanpa tulisan N/A)
                    <div style={{ height: "100%" }} />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right gauges */}
          <div className="col-span-3 grid grid-rows-2 gap-2">
            <GaugeChart percentage={gauge.churnRate} title="Churn Rate %" />
            <GaugeChart percentage={gauge.retentionRate} title="Retention Rate %" />
          </div>
        </div>
      </div>
    </div>
  );
}
