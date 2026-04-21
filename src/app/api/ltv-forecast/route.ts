import { NextResponse } from "next/server";
import { querySnowflake } from "@/lib/snowflake";
import { NEW_MEMBER_LTV } from "@/lib/queries";

export const dynamic = "force-dynamic";

interface NewMemberRow {
  ORIG_TIER: string;
  COHORT_MONTH: string;
  NEW_MEMBERS: number;
  AVG_PLAN: number;
  FIRST_MONTH_REV: number;
}

// Expected remaining months for a new member using phase-specific churn
function expectedRemainingMonths(startAge: number = 0): number {
  const churnByPhase = [
    { end: 6, rate: 0.085 },
    { end: 12, rate: 0.045 },
    { end: 18, rate: 0.030 },
    { end: 24, rate: 0.025 },
    { end: 999, rate: 0.020 },
  ];

  let remaining = 0;
  let survival = 1.0;

  for (let month = startAge; month < 200 && survival > 0.005; month++) {
    const phase = churnByPhase.find((p) => month < p.end) || churnByPhase[churnByPhase.length - 1];
    survival *= 1 - phase.rate;
    remaining += survival;
  }

  return remaining;
}

export async function GET() {
  try {
    const rows = await querySnowflake<NewMemberRow>(NEW_MEMBER_LTV);

    // Calculate terminal LTV for each tier's new members
    const expMonths = expectedRemainingMonths(0);

    const ltvData = rows.map((row) => ({
      tier: row.ORIG_TIER,
      cohortMonth: row.COHORT_MONTH,
      newMembers: row.NEW_MEMBERS,
      avgPlan: Number(row.AVG_PLAN),
      expectedMonths: Math.round(expMonths),
      terminalLTV: Math.round(Number(row.AVG_PLAN) * expMonths),
      totalExpectedRev: Math.round(row.NEW_MEMBERS * Number(row.AVG_PLAN) * expMonths),
    }));

    // Aggregate by tier
    const tierSummary: Record<string, { members: number; avgLTV: number; totalRev: number }> = {};
    for (const row of ltvData) {
      if (!tierSummary[row.tier]) {
        tierSummary[row.tier] = { members: 0, avgLTV: 0, totalRev: 0 };
      }
      tierSummary[row.tier].members += row.newMembers;
      tierSummary[row.tier].totalRev += row.totalExpectedRev;
    }
    for (const tier of Object.keys(tierSummary)) {
      tierSummary[tier].avgLTV = Math.round(tierSummary[tier].totalRev / tierSummary[tier].members);
    }

    return NextResponse.json({
      data: ltvData,
      tierSummary,
      expectedMonthsNewMember: Math.round(expMonths),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("LTV forecast API error:", error);
    return NextResponse.json({ error: "Failed to forecast LTV", data: [] }, { status: 500 });
  }
}
