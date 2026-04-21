"use client";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: "yellow" | "blue" | "red" | "green";
}

const accentColors = {
  yellow: "#FFCA00",
  blue: "#14C4ED",
  red: "#EF4444",
  green: "#22C55E",
};

export default function StatCard({ label, value, sub, accent = "blue" }: StatCardProps) {
  return (
    <div
      className="rounded-[10px] p-5 flex flex-col gap-1"
      style={{
        background: "white",
        borderLeft: `4px solid ${accentColors[accent]}`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
      }}
    >
      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "#5A6B7C", fontFamily: "var(--font-heading)" }}>
        {label}
      </span>
      <span className="text-2xl font-bold" style={{ color: "#073363", fontFamily: "var(--font-heading)" }}>
        {value}
      </span>
      {sub && (
        <span className="text-xs" style={{ color: "#5A6B7C" }}>
          {sub}
        </span>
      )}
    </div>
  );
}
