"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import Link from "next/link";

interface OverviewData {
  TOTAL_MEMBERS: number;
  MONTHLY_REV: number;
  AVG_PLAN: number;
  AVG_TENURE: number;
  HIGH_RISK_COUNT: number;
  NON_PAYING_COUNT: number;
  NON_PAYING_REV: number;
}

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return prefix + (n / 1_000).toFixed(1) + "K";
  return prefix + n.toFixed(0);
}

const modules = [
  {
    href: "/churn-risk",
    title: "Churn Risk Cohorts",
    desc: "Member health by tier and tenure — who's at risk of leaving",
    color: "#EF4444",
  },
  {
    href: "/revenue-forecast",
    title: "Revenue Forecast",
    desc: "12-month forward projection using phase-specific churn model",
    color: "#14C4ED",
  },
  {
    href: "/non-paying",
    title: "Non-Paying Members",
    desc: "Past due, PIP, expired cards — accounts that need fixing",
    color: "#F59E0B",
  },
  {
    href: "/ltv-forecast",
    title: "New Member LTV",
    desc: "Expected terminal lifetime value for recent sign-ups",
    color: "#22C55E",
  },
];

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => r.json())
      .then((j) => setData(j.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          Member Health Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: "#5A6B7C" }}>
          Ride the wave — real-time member insights from Snowflake
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Active Members"
          value={loading ? "..." : fmt(data?.TOTAL_MEMBERS || 0)}
          accent="blue"
        />
        <StatCard
          label="Monthly Revenue"
          value={loading ? "..." : fmt(data?.MONTHLY_REV || 0, "$")}
          sub={loading ? "" : `$${(data?.AVG_PLAN || 0).toFixed(2)} avg plan`}
          accent="yellow"
        />
        <StatCard
          label="High Risk (0-12mo)"
          value={loading ? "..." : fmt(data?.HIGH_RISK_COUNT || 0)}
          sub={loading || !data ? "" : `${((data.HIGH_RISK_COUNT / data.TOTAL_MEMBERS) * 100).toFixed(0)}% of base`}
          accent="red"
        />
        <StatCard
          label="Non-Paying"
          value={loading ? "..." : fmt(data?.NON_PAYING_COUNT || 0)}
          sub={loading ? "" : `${fmt(data?.NON_PAYING_REV || 0, "$")}/mo at risk`}
          accent="red"
        />
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className="rounded-[10px] p-5 flex flex-col gap-2 transition-shadow hover:shadow-md"
            style={{
              background: "white",
              borderTop: `3px solid ${mod.color}`,
              boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
            }}
          >
            <h3 className="text-lg font-bold" style={{ color: "#073363", fontFamily: "var(--font-heading)" }}>
              {mod.title}
            </h3>
            <p className="text-sm" style={{ color: "#5A6B7C" }}>
              {mod.desc}
            </p>
            <span className="text-xs font-semibold mt-1" style={{ color: mod.color }}>
              View details →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
