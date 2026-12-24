import { OFFICE_BUCKET_NAME } from "@/lib/supabase";
export function validateMedia(kind: string, urls: string[]) {
  const prefix =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/" +
    OFFICE_BUCKET_NAME +
    "/offices/";
  if (
    !["developer", "sector", "photos", "plan"].includes(kind) ||
    !Array.isArray(urls) ||
    urls.length > (kind === "photos" ? 30 : 1) ||
    urls.some((url) => !new URL(url).href.startsWith(prefix))
  )
    throw Error("Invalid media");
}
