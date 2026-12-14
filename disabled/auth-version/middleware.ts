import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"

/** Alles hieronder vraagt een login; de rol wordt per sectie gecontroleerd in de layouts. */
const isProtected = createRouteMatcher([
  "/admin",
  "/space",
  "/space/(.*)",
  "/coach", // let op: niet /coaching, dat is openbaar
  "/coach/(.*)",
  "/accelerators",
  "/accelerators/(.*)",
  "/onboarding",
  "/onboarding/(.*)",
])

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect()
})

export const config = {
  matcher: [
    // Next.js-internals en statische bestanden overslaan
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
