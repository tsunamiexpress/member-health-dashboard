"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";

interface IssueSummary {
  ISSUE_TYPE: string;
  MEMBERS: number;
  MONTHLY_REV_AT_RISK: number;
}

interface MemberDetail {
  SUBSCRIPTION_ID: string;
  NAME: string;
  EMAIL: string;
  PHONE: string;
  PRODUCT_NAME: string;
  PLAN_AMOUNT: number;
  START_LOCATION: string;
  MEMBER_TENURE_MONTHS: number;
  STATUS: string;
  RECURRING_STATUS: string;
  ISSUE_TYPE: string;
  CC_LAST_FOUR: string;
  LAST_WASH_DATE: string;
}

function fmt(n: number, prefix = "") {
  if (n >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return prefix + (n / 1_000).toFixed(1) + "K";
  return prefix + n.toFixed(0);
}

const issueColors: Record<string, string> = {
  "Past Due": "#EF4444",
  "Payment Issue (PIP)": "#F59E0B",
  "Pending Cancel": "#D97706",
  "Expired Card": "#DC2626",
  "Paused Indefinitely": "#6B7280",
  "Zero-Dollar Plan": "#7C3AED",
};

export default function NonPayingPage() {
  const [summary, setSummary] = useState<IssueSummary[]>([]);
  const [details, setDetails] = useState<MemberDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    fetch("/api/non-paying")
      .then((r) => r.json())
      .then((j) => setSummary(j.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const loadDetails = () => {
    setShowDetail(true);
    fetch("/api/non-paying?view=detail")
      .then((r) => r.json())
      .then((j) => setDetails(j.data || []))
      .catch(console.error);
  };

  const totalMembers = summary.reduce((s, r) => s + r.MEMBERS, 0);
  const totalRev = summary.reduce((s, r) => s + r.MONTHLY_REV_AT_RISK, 0);

  const summaryColumns = [
    {
      key: "ISSUE_TYPE",
      label: "Issue",
      render: (v: unknown) => (
        <span className="font-semibold" style={{ color: issueColors[v as string] || "#1A2B3C" }}>
          {v as string}
        </span>
      ),
    },
    {
      key: "MEMBERS",
      label: "Members",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number),
    },
    {
      key: "MONTHLY_REV_AT_RISK",
      label: "Monthly Rev at Risk",
      align: "right" as const,
      render: (v: unknown) => fmt(v as number, "$"),
    },
  ];

  const detailColumns = [
    { key: "NAME", label: "Name" },
    { key: "ISSUE_TYPE", label: "Issue",
      render: (v: unknown) => (
        <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{
          background: (issueColors[v as string] || "#6B7280") + "20",
          color: issueColors[v as string] || "#6B7280",
        }}>
          {v as string}
        </span>
      ),
    },
    { key: "PRODUCT_NAME", label: "Plan" },
    {
      key: "PLAN_AMOUNT",
      label: "Amount",
      align: "right" as const,
      render: (v: unknown) => "$" + (v as number).toFixed(2),
    },
    { key: "START_LOCATION", label: "Location" },
    {
      key: "MEMBER_TENURE_MONTHS",
      label: "Tenure",
      align: "right" as const,
      render: (v: unknown) => (v as number) + " mo",
    },
    { key: "PHONE", label: "Phone" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Non-Paying Members</h1>
        <p className="text-sm mt-1" style={{ color: "#5A6B7C" }}>
          Active subscriptions with payment issues — fix these to recover revenue
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard label="Members with Issues" value={loading ? "..." : fmt(totalMembers)} accent="red" />
        <StatCard label="Monthly Rev at Risk" value={loading ? "..." : fmt(totalRev, "$")} accent="red" />
        <StatCard
          label="Annualized at Risk"
          value={loading ? "..." : fmt(totalRev * 12, "$")}
          sub="if unresolved for 12 months"
          accent="yellow"
        />
      </div>

      {loading ? (
        <p className="text-center py-12" style={{ color: "#5A6B7C" }}>Loading from Snowflake...</p>
      ) : (
        <>
          <DataTable columns={summaryColumns} data={summary as unknown as Record<string, unknown>[]} />

          {!showDetail ? (
            <button
              onClick={loadDetails}
              className="self-start px-4 py-2 rounded-[10px] text-sm font-bold transition-colors"
              style={{
                background: "#FFCA00",
                color: "#073363",
                fontFamily: "var(--font-heading)",
              }}
            >
              Load Member Details →
            </button>
          ) : details.length > 0 ? (
            <div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "#073363" }}>
                Member Details ({details.length} records)
              </h3>
              <DataTable
                columns={detailColumns}
                data={details as unknown as Record<string, unknown>[]}
                maxHeight="500px"
              />
            </div>
          ) : (
            <p className="text-sm" style={{ color: "#5A6B7C" }}>Loading details...</p>
          )}
        </>
      )}
    </div>
  );
}
