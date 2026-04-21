import { NextResponse } from "next/server";
import { querySnowflake } from "@/lib/snowflake";
import { REVENUE_BASE } from "@/lib/queries";

export const dynamic = "force-dynamic";

interface RevenueRow {
  ORIG_TIER: string;
  TENURE: number;
  MEMBERS: number;
  MONTHLY_REV: number;
  AVG_PLAN: number;
}

// Phase-specific monthly churn rates from our retention analysis
function getMonthlyChurn(tenureMonths: number): number {
  if (tenureMonths <= 6) return 0.085;
  if (tenureMonths <= 12) return 0.045;
  if (tenureMonths <= 18) return 0.030;
  if (tenureMonths <= 24) return 0.025;
  return 0.020; // terminal
}

export async function GET() {
  try {
    const rows = await querySnowflake<RevenueRow>(REVENUE_BASE);

    // Project revenue forward 12 months
    // For each member group (tier × current tenure), apply churn and sum
    const forecast: { month: number; label: string; revenue: number; members: number }[] = [];

    for (let m = 0; m <= 12; m++) {
      let totalRev = 0;
      let totalMembers = 0;

      for (const row of rows) {
        const futureTenure = row.TENURE + m;
        // Compute survival from current tenure to future tenure
        let survival = 1.0;
        for (let t = row.TENURE; t < futureTenure; t++) {
          survival *= 1 - getMonthlyChurn(t);
        }

        const survivingMembers = row.MEMBERS * survival;
        const monthRev = survivingMembers * row.AVG_PLAN;
        totalRev += monthRev;
        totalMembers += survivingMembers;
      }

      const date = new Date();
      date.setMonth(date.getMonth() + m);
      const label = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

      forecast.push({
        month: m,
        label,
        revenue: Math.round(totalRev),
        members: Math.round(totalMembers),
      });
    }

    return NextResponse.json({
      data: forecast,
      currentMRR: forecast[0]?.revenue || 0,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Revenue forecast API error:", error);
    return NextResponse.json({ error: "Failed to forecast revenue", data: [] }, { status: 500 });
  }
}
