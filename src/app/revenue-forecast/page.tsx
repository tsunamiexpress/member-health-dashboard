"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";

interface ForecastPoint {
  month: number;
  label: string;
  revenue: number;
  members: number;
}

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return prefix + (n / 1_000).toFixed(1) + "K";
  return prefix + n.toFixed(0);
}

export default function RevenueForecastPage() {
  const [data, setData] = useState<ForecastPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/revenue-forecast")
      .then((r) => r.json())
      .then((j) => setData(j.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentMRR = data[0]?.revenue || 0;
  const month12 = data[12]?.revenue || 0;
  const totalForecast = data.reduce((s, d) => s + d.revenue, 0);
  const churnLoss = currentMRR > 0 ? currentMRR - month12 : 0;
  const maxRev = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Revenue Forecast</h1>
        <p className="text-sm mt-1" style={{ color: "#5A6B7C" }}>
          12-month forward projection from existing members — no new acquisition assumed
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Current MRR" value={loading ? "..." : fmt(currentMRR, "$")} accent="blue" />
        <StatCard label="12-Month Total" value={loading ? "..." : fmt(totalForecast, "$")} accent="yellow" />
        <StatCard
          label="Month 12 MRR"
          value={loading ? "..." : fmt(month12, "$")}
          sub={currentMRR > 0 ? `${((month12 / currentMRR) * 100).toFixed(0)}% of today` : ""}
          accent="green"
        />
        <StatCard
          label="Churn Erosion"
          value={loading ? "..." : fmt(churnLoss, "$")}
          sub="MRR lost to churn over 12mo"
          accent="red"
        />
      </div>

      {/* Simple bar chart */}
      {!loading && data.length > 0 && (
        <div
          className="rounded-[10px] p-5"
          style={{ background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="text-sm font-bold mb-4" style={{ color: "#073363", fontFamily: "var(--font-heading)" }}>
            Monthly Revenue Projection (Existing Members Only)
          </h3>
          <div className="flex items-end gap-2" style={{ height: "240px" }}>
            {data.map((d, i) => {
              const height = (d.revenue / maxRev) * 200;
              const isFirst = i === 0;
              const isLast = i === data.length - 1;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-semibold" style={{ color: "#073363" }}>
                    {fmt(d.revenue, "$")}
                  </span>
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${height}px`,
                      background: isFirst
                        ? "#14C4ED"
                        : isLast
                        ? "#073363"
                        : `linear-gradient(180deg, #14C4ED, #007DEC)`,
                      opacity: isFirst || isLast ? 1 : 0.7 + (1 - i / data.length) * 0.3,
                    }}
                  />
                  <span className="text-[10px]" style={{ color: "#5A6B7C" }}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs mt-3" style={{ color: "#5A6B7C" }}>
            Assumes zero new members. Revenue declines purely from churn attrition at phase-specific rates
            (8.5% → 4.5% → 3% → 2.5% → 2% terminal).
          </p>
        </div>
      )}
    </div>
  );
}
