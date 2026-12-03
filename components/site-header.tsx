"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Megaphone } from "lucide-react"
import { ThemeSwitch } from "./theme-switch"
import { brand } from "@/lib/brand"

const links = [
  { href: "/pitch", label: "Create pitch" },
  { href: "/space", label: "My space" },
  { href: "/coach", label: "Coach" },
  { href: "/investors", label: "Investors" },
  { href: "/agenda", label: "Agenda" },
  { href: "/coaching", label: "Coaching" },
]

export function SiteHeader() {
  const pathname = usePathname()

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
          <Megaphone className="h-5 w-5" />
          <span>{brand.name}</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">{nav}</nav>
        <ThemeSwitch />
      </div>
      <nav className="-mt-2 flex gap-1 overflow-x-auto px-2 pb-2 md:hidden">{nav}</nav>
    </header>
  )
}
