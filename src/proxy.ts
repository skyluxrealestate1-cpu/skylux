import { NextRequest, NextResponse } from "next/server";

// Only client presentations with a configured share link use this gate.
export function proxy(request: NextRequest) {
  const link = process.env.SKYLUX_CLIENT_LINK;
  if (!link) return NextResponse.next();

  const cookie = "__Host-skylux-preview";
  if (request.nextUrl.pathname === "/preview/" + link) {
    const response = NextResponse.redirect(new URL("/admin/login", request.url));
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.cookies.set(cookie, link, {
      httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 86400,
    });
    return response;
  }
  if (request.cookies.get(cookie)?.value !== link) {
    return new NextResponse("Open the private SkyLux preview link to continue.", {
      status: 403, headers: { "Cache-Control": "private, no-store" },
    });
  }
  return NextResponse.next();
}
