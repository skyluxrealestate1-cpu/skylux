import { NextRequest, NextResponse } from "next/server";
import { getOfficeById, updateOffice, deleteOffice } from "@/db/queries/offices";
import { getAdminSession } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/offices/[id]
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) {
      return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
    }

    const office = await getOfficeById(numId);
    if (!office) {
      return NextResponse.json({ success: false, error: "Office not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: office });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to fetch office";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// PUT /api/offices/[id] — Admin only
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) {
      return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();

    if (body.slug) {
      body.slug = body.slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-_]/g, "-")
        .replace(/-+/g, "-");
    }

    const updated = await updateOffice(numId, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Office not found or update failed" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to update office";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// DELETE /api/offices/[id] — Admin only
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) {
      return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
    }

    const deleted = await deleteOffice(numId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Office not found or delete failed" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Office deleted successfully" });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to delete office";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
