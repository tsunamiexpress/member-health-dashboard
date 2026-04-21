import { NextResponse } from "next/server";
import { querySnowflake } from "@/lib/snowflake";
import { NON_PAYING_SUMMARY, NON_PAYING_MEMBERS } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") || "summary";

  try {
    if (view === "detail") {
      const rows = await querySnowflake(NON_PAYING_MEMBERS);
      return NextResponse.json({ data: rows, updatedAt: new Date().toISOString() });
    }

    const rows = await querySnowflake(NON_PAYING_SUMMARY);
    return NextResponse.json({ data: rows, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Non-paying API error:", error);
    return NextResponse.json({ error: "Failed to fetch non-paying data", data: [] }, { status: 500 });
  }
}
