import { NextResponse } from "next/server";
import { querySnowflake } from "@/lib/snowflake";
import { OVERVIEW_STATS } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const revalidate = 300; // 5 minutes

export async function GET() {
  try {
    const rows = await querySnowflake(OVERVIEW_STATS);
    return NextResponse.json({ data: rows[0], updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Overview API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch overview data", data: null },
      { status: 500 }
    );
  }
}
