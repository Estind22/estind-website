import { NextResponse } from "next/server";

export function middleware(request) {
  const isComingSoonEnabled =
    (process.env.ENABLE_COMING_SOON_REDIRECT ?? "true").toLowerCase() !== "false";

  if (!isComingSoonEnabled) {
    return NextResponse.next();
  }

  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();

  if (host === "estind.com" || host === "www.estind.com") {
    return NextResponse.redirect("https://estind-website.vercel.app/coming-soon", 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
