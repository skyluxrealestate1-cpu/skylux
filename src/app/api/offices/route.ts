import { NextRequest, NextResponse } from "next/server";
import { getPublishedOffices, getAllOffices, createOffice } from "@/db/queries/offices";
import { getAdminSession } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

// GET /api/offices — Public (published) or Admin (all)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");

    if (mode === "admin") {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
      const all = await getAllOffices();
      return NextResponse.json({ success: true, data: all });
    }

    const published = await getPublishedOffices();
    return NextResponse.json({ success: true, data: published });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to fetch offices";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// POST /api/offices — Admin only: Create new office
export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const {
      slug,
      titleEn,
      titleAr,
      descriptionEn,
      descriptionAr,
      taglineEn,
      taglineAr,
      coverImage,
      icon,
      galleryImages,
      featuresEn,
      featuresAr,
      sortOrder,
      isPublished,
    } = body;

    if (!slug || !titleEn || !titleAr || !descriptionEn || !descriptionAr || !coverImage) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (slug, titles, descriptions, cover image)" },
        { status: 400 }
      );
    }

    const cleanSlug = slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-");

    const created = await createOffice({
      slug: cleanSlug,
      titleEn,
      titleAr,
      descriptionEn,
      descriptionAr,
      taglineEn: taglineEn || "",
      taglineAr: taglineAr || "",
      coverImage,
      icon: icon || "Building",
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      featuresEn: Array.isArray(featuresEn) ? featuresEn : [],
      featuresAr: Array.isArray(featuresAr) ? featuresAr : [],
      sortOrder: typeof sortOrder === "number" ? sortOrder : 0,
      isPublished: typeof isPublished === "boolean" ? isPublished : true,
    });

    return NextResponse.json({ success: true, data: created });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to create office";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
