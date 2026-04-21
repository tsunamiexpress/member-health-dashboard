"use client";

interface RiskBadgeProps {
  level: "HIGH" | "MEDIUM" | "LOW";
}

const colors = {
  HIGH: { bg: "#FEE2E2", text: "#DC2626" },
  MEDIUM: { bg: "#FEF3C7", text: "#D97706" },
  LOW: { bg: "#DCFCE7", text: "#16A34A" },
};

export default function RiskBadge({ level }: RiskBadgeProps) {
  const c = colors[level] || colors.LOW;
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-bold inline-block"
      style={{ background: c.bg, color: c.text, fontFamily: "var(--font-heading)" }}
    >
      {level}
    </span>
  );
}
