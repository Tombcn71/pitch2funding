import { NextResponse, type NextRequest } from "next/server"

/** Geeft elke bezoeker een anoniem id (cookie), zodat zijn werk bewaard blijft zonder in te loggen. */
export function middleware(req: NextRequest) {
  const res = NextResponse.next()
  if (!req.cookies.get("p2f_uid")) {
    res.cookies.set("p2f_uid", crypto.randomUUID(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365 * 2, path: "/" })
  }
  return res
}

export const config = {
  matcher: ["/((?!_next|api|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|txt|webmanifest)).*)"],
}
