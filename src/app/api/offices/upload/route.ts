import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, OFFICE_BUCKET_NAME } from "@/lib/supabase";
import { getAdminSession } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    if (!(file instanceof File)||file.size>4*1024*1024||!file.size) return NextResponse.json({success:false,error:"File must be under 4 MB"},{status:400});
    const magic=Buffer.from(await file.slice(0,12).arrayBuffer());
    const valid=(file.type==="image/jpeg"&&magic.toString("hex").startsWith("ffd8ff"))||
      (file.type==="image/png"&&magic.toString("hex").startsWith("89504e470d0a1a0a"))||
      (file.type==="image/webp"&&magic.toString("ascii",0,4)==="RIFF"&&magic.toString("ascii",8,12)==="WEBP");
    if(!valid)return NextResponse.json({success:false,error:"Invalid JPG, PNG or WebP"},{status:400});
    // Ensure bucket exists (create if not)
    try {
      const { data: buckets } = await supabaseAdmin.storage.listBuckets();
      const bucketExists = buckets?.some((b) => b.name === OFFICE_BUCKET_NAME);
      if (!bucketExists) {
        await supabaseAdmin.storage.createBucket(OFFICE_BUCKET_NAME, {
          public: true,
          fileSizeLimit: 10485760, // 10MB
        });
      }
    } catch (bucketErr) {
      console.warn("Bucket check/creation notice:", bucketErr);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Sanitize filename and create unique timestamped path
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `offices/${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${cleanFileName}`;

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(OFFICE_BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase storage upload error:", uploadError);
      return NextResponse.json(
        { success: false, error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(OFFICE_BUCKET_NAME)
      .getPublicUrl(uploadData.path);

    return NextResponse.json({
      success: true,
      url: publicUrlData.publicUrl,
      path: uploadData.path,
    });
  } catch (error) {
    console.error("Image upload exception:", error);
    const msg = error instanceof Error ? error.message : "Image upload failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
