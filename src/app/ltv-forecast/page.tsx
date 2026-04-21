"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";

interface LTVRow {
  tier: string;
  cohortMonth: string;
  newMembers: number;
  avgPlan: number;
  expectedMonths: number;
  terminalLTV: number;
  totalExpectedRev: number;
}

interface TierSummary {
  members: number;
  avgLTV: number;
  totalRev: number;
}

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return prefix + (n / 1_000).toFixed(1) + "K";
  return prefix + n.toFixed(0);
}

const tierColors: Record<string, string> = {
  "Deep Promo": "#FFCA00",
  Discounted: "#14C4ED",
  "Full Price": "#073363",
};

export default function LTVForecastPage() {
  const [data, setData] = useState<LTVRow[]>([]);
  const [tierSummary, setTierSummary] = useState<Record<string, TierSummary>>({});
  const [expMonths, setExpMonths] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ltv-forecast")
      .then((r) => r.json())
      .then((j) => {
        setData(j.data || []);
        setTierSummary(j.tierSummary || {});
        setExpMonths(j.expectedMonthsNewMember || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalNewMembers = Object.values(tierSummary).reduce((s, t) => s + t.members, 0);
  const totalExpRev = Object.values(tierSummary).reduce((s, t) => s + t.totalRev, 0);
  const blendedLTV = totalNewMembers > 0 ? Math.round(totalExpRev / totalNewMembers) : 0;

  const columns = [
    { key: "tier", label: "Tier" },
    {
      key: "cohortMonth",
      label: "Cohort",
      render: (v: unknown) => {
        const d = new Date(v as string);
        return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      },
    },
    {
      key: "newMembers",
      label: "New Members",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number),
    },
    {
      key: "avgPlan",
      label: "Avg Plan",
      align: "right" as const,
      render: (v: unknown) => "$" + (v as number).toFixed(2),
    },
    {
      key: "terminalLTV",
      label: "Expected LTV",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number, "$"),
    },
    {
      key: "totalExpectedRev",
      label: "Total Exp Rev",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number, "$"),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">New Member LTV Forecast</h1>
        <p className="text-sm mt-1" style={{ color: "#5A6B7C" }}>
          Expected terminal lifetime value for members acquired in the last 12 months
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="New Members (12mo)" value={loading ? "..." : fmt(totalNewMembers)} accent="blue" />
        <StatCard label="Blended LTV" value={loading ? "..." : fmt(blendedLTV, "$")} accent="yellow" />
        <StatCard label="Expected Months" value={loading ? "..." : String(expMonths)} sub="avg lifetime per new member" accent="green" />
        <StatCard label="Total Expected Rev" value={loading ? "..." : fmt(totalExpRev, "$")} accent="blue" />
      </div>

      {/* Tier LTV comparison */}
      {!loading && Object.keys(tierSummary).length > 0 && (
        <div
          className="rounded-[10px] p-5 flex flex-col gap-4"
          style={{ background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="text-sm font-bold" style={{ color: "#073363", fontFamily: "var(--font-heading)" }}>
            Average Terminal LTV by Acquisition Tier
          </h3>
          <div className="flex gap-4">
            {Object.entries(tierSummary).map(([tier, s]) => (
              <div
                key={tier}
                className="flex-1 rounded-[10px] p-4 text-center"
                style={{
                  borderTop: `3px solid ${tierColors[tier] || "#073363"}`,
                  background: "#F8FAFC",
                }}
              >
                <div className="text-xs font-semibold mb-1" style={{ color: tierColors[tier] || "#073363", fontFamily: "var(--font-heading)" }}>
                  {tier}
                </div>
                <div className="text-2xl font-bold" style={{ color: "#073363", fontFamily: "var(--font-heading)" }}>
                  ${s.avgLTV.toLocaleString()}
                </div>
                <div className="text-xs mt-1" style={{ color: "#5A6B7C" }}>
                  {s.members.toLocaleString()} members
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-center py-12" style={{ color: "#5A6B7C" }}>Loading from Snowflake...</p>
      ) : (
        <DataTable columns={columns} data={data as unknown as Record<string, unknown>[]} />
      )}
    </div>
  );
}
