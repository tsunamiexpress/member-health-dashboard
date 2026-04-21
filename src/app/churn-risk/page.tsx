"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import RiskBadge from "@/components/RiskBadge";
import DataTable from "@/components/DataTable";

interface ChurnRow {
  ORIG_TIER: string;
  TENURE_BUCKET: string;
  RISK_LEVEL: "HIGH" | "MEDIUM" | "LOW";
  MEMBERS: number;
  AVG_PLAN: number;
  MONTHLY_REV: number;
  AVG_TENURE: number;
}

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return prefix + (n / 1_000).toFixed(1) + "K";
  return prefix + n.toFixed(0);
}

export default function ChurnRiskPage() {
  const [data, setData] = useState<ChurnRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/churn-risk")
      .then((r) => r.json())
      .then((j) => setData(j.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalMembers = data.reduce((s, r) => s + r.MEMBERS, 0);
  const totalRev = data.reduce((s, r) => s + r.MONTHLY_REV, 0);
  const highRisk = data.filter((r) => r.RISK_LEVEL === "HIGH");
  const highRiskMembers = highRisk.reduce((s, r) => s + r.MEMBERS, 0);
  const highRiskRev = highRisk.reduce((s, r) => s + r.MONTHLY_REV, 0);

  const columns = [
    { key: "ORIG_TIER", label: "Tier" },
    { key: "TENURE_BUCKET", label: "Tenure" },
    {
      key: "RISK_LEVEL",
      label: "Risk",
      render: (v: unknown) => <RiskBadge level={v as "HIGH" | "MEDIUM" | "LOW"} />,
    },
    {
      key: "MEMBERS",
      label: "Members",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number),
    },
    {
      key: "AVG_PLAN",
      label: "Avg Plan",
      align: "right" as const,
      render: (v: unknown) => "$" + (v as number).toFixed(2),
    },
    {
      key: "MONTHLY_REV",
      label: "Monthly Rev",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number, "$"),
    },
    {
      key: "AVG_TENURE",
      label: "Avg Tenure",
      align: "right" as const,
      render: (v: unknown) => (v as number).toFixed(1) + " mo",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Member Health: Churn Risk Cohorts</h1>
        <p className="text-sm mt-1" style={{ color: "#5A6B7C" }}>
          Members segmented by acquisition tier and tenure — risk based on churn phase
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Members" value={loading ? "..." : fmt(totalMembers)} accent="blue" />
        <StatCard label="Monthly Revenue" value={loading ? "..." : fmt(totalRev, "$")} accent="yellow" />
        <StatCard
          label="High Risk Members"
          value={loading ? "..." : fmt(highRiskMembers)}
          sub={totalMembers ? `${((highRiskMembers / totalMembers) * 100).toFixed(0)}% of base` : ""}
          accent="red"
        />
        <StatCard
          label="High Risk Revenue"
          value={loading ? "..." : fmt(highRiskRev, "$")}
          sub={totalRev ? `${((highRiskRev / totalRev) * 100).toFixed(0)}% of MRR` : ""}
          accent="red"
        />
      </div>

      {loading ? (
        <p className="text-center py-12" style={{ color: "#5A6B7C" }}>Loading from Snowflake...</p>
      ) : (
        <DataTable columns={columns} data={data as unknown as Record<string, unknown>[]} />
      )}
    </div>
  );
}
