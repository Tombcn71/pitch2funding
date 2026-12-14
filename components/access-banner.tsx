"use client"

import { useEffect, useState } from "react"
import { fetchAccess, startCheckout, type Access } from "@/lib/access"

export function AccessBanner() {
  const [a, setA] = useState<Access | null>(null)
  useEffect(() => void fetchAccess().then(setA), [])
  if (!a) return null
  const date = new Date(a.until).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  const buy = async () => {
    const url = await startCheckout(location.origin)
    if (url) location.href = url
  }
  const text =
    a.state === "expired"
      ? `Your access ended on ${date}. Your saved work stays readable.`
      : a.state === "pass"
        ? `Your pass is active until ${date}.`
        : `Free trial: ${a.daysLeft} days left (until ${date}).`
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-subtle px-4 py-3 text-sm">
      <span>{text}</span>
      {a.canBuy && a.state !== "pass" && (
        <button onClick={buy} className="btn-primary rounded-full">
          Get a 30-day pass for €9 (until {new Date(Math.max(Date.now(), new Date(a.until).getTime()) + 30 * 86400000).toLocaleDateString("en-GB", { day: "numeric", month: "short" })})
        </button>
      )}
    </div>
  )
}
