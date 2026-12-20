import { NextResponse } from "next/server";
import { getSiteSettings } from "@/db/queries/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch settings";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
