import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

// Keep previously shared demo bookmarks working without a preview cookie.
export const config = { matcher: ["/", "/preview/:path*"] };
