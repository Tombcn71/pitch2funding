"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { GraduationCap, Menu, X } from "lucide-react"
import { Logo } from "@/components/logo-link"

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/institutions", label: "For Organisations" },
  { href: "/coaching", label: "Coaching" },
  { href: "/#plans", label: "Pricing" },
]

/** Kopbalk: twee ingangen, voor studenten (Dashboard) en voor de coach. Geen inlog nodig. */
export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const inStudent = pathname === "/space" || pathname.startsWith("/space/")
  const inCoach = pathname === "/coach" || pathname.startsWith("/coach/")

  const nav = links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setOpen(false)}
      className={`shrink-0 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
        pathname === link.href ? "font-medium text-fg" : "text-muted hover:text-fg"
      }`}
    >
      {link.label}
    </Link>
  ))

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur print:hidden">
      <div className={`mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-6 ${inStudent ? "max-w-none" : "max-w-7xl"}`}>
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <Logo />
        </Link>
        {!inStudent && <nav className="hidden items-center gap-1 md:flex">{nav}</nav>}
        <div className="flex items-center gap-2">
          {!inStudent && (
            <Link href="/space" className="btn-secondary rounded-full px-4 py-2">
              
              <span>Log in</span>
            </Link>
          )}
          {!inStudent && (
            <Link href="/pitch" className="btn-primary rounded-full px-4 py-2 whitespace-nowrap">
              Get started free
            </Link>
          )}
          {!inCoach && (
            <Link href="/coach" className="btn-secondary rounded-full px-4 py-2">
              <GraduationCap className="h-4 w-4" />
              Coach
            </Link>
          )}
          {!inStudent && !inCoach && (
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md md:hidden"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          )}
        </div>
      </div>
      {open && <nav className="flex flex-col border-t border-line px-2 py-2 md:hidden [&>a]:py-3 [&>a]:text-base">{nav}</nav>}
    </header>
  )
}
