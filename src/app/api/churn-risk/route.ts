import { NextResponse } from "next/server";
import { querySnowflake } from "@/lib/snowflake";
import { CHURN_RISK_SUMMARY, CHURN_RISK_BY_LOCATION } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") || "summary";

  try {
    const query = view === "location" ? CHURN_RISK_BY_LOCATION : CHURN_RISK_SUMMARY;
    const rows = await querySnowflake(query);
    return NextResponse.json({ data: rows, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Churn risk API error:", error);
    return NextResponse.json({ error: "Failed to fetch churn risk data", data: [] }, { status: 500 });
  }
}
