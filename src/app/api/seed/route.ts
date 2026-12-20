import { seedDemoData } from "@/db/seed-demo-data";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secretKey = searchParams.get("key");
  const expectedKey = process.env.BACKUP_SECRET_KEY;

  if (!expectedKey || secretKey !== expectedKey) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    await seedDemoData();
    return NextResponse.json({
      success: true,
      message: "ENTERPRISE CRM Demo data seeded successfully!",
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to seed demo data";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

