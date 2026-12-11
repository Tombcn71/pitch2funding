"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageSquare } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { ThemeSwitch } from "./theme-switch"
import { brand } from "@/lib/brand"
import type { Role } from "@/lib/role-types"

type NavLink = { href: string; label: string }

const publicLinks: NavLink[] = [
  { href: "/pitch", label: "Create pitch" },
  { href: "/agenda", label: "Agenda" },
  { href: "/coaching", label: "Coaching" },
]

/** Menu per rol: iedereen ziet alleen wat bij zijn rol hoort. */
const linksByRole: Record<Role, NavLink[]> = {
  startup: [
    { href: "/space", label: "My space" },
    { href: "/pitch", label: "Create pitch" },
    { href: "/agenda", label: "Agenda" },
    { href: "/coaching", label: "Coaching" },
  ],
  coach: [
    { href: "/coach", label: "Dashboard" },
    { href: "/agenda", label: "Agenda" },
  ],
  accelerator: [
    { href: "/accelerators", label: "Startups" },
    { href: "/accelerators/members", label: "Students" },
    { href: "/agenda", label: "Agenda" },
  ],
}

export function SiteHeader({ signedIn, role, isAdmin }: { signedIn: boolean; role: Role | null; isAdmin: boolean }) {
  const pathname = usePathname()
  const base = role ? linksByRole[role] : publicLinks
  const links = isAdmin ? [...base, { href: "/admin", label: "Admin" }] : base

  const nav = links.map((link) => {
    const active = pathname === link.href || pathname.startsWith(link.href + "/")
    return (
      <Link
        key={link.href}
        href={link.href}
        className={`shrink-0 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
          active ? "font-medium text-fg" : "text-muted hover:text-fg"
        }`}
      >
        {link.label}
      </Link>
    )
  })

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <MessageSquare className="h-5 w-5 text-primary" strokeWidth={2.25} />
          <span>{brand.name}</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">{nav}</nav>
        <div className="flex items-center gap-2">
          <ThemeSwitch />
          {signedIn ? (
            <UserButton />
          ) : (
            <>
              <Link href="/sign-in" className="rounded-md px-2.5 py-1.5 text-sm text-muted hover:text-fg">
                Sign in
              </Link>
              <Link href="/sign-up" className="btn-primary hidden rounded-full px-4 py-2 sm:inline-flex">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
      <nav className="-mt-2 flex gap-1 overflow-x-auto px-2 pb-2 md:hidden">{nav}</nav>
    </header>
  )
}
