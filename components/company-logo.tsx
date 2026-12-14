"use client"

import { useState } from "react"
import type { Pitch } from "@/lib/store"
import { useProfile } from "@/lib/profile"

/** Logo's van de demo-startups (op pitch-id). */
const demoLogos: Record<string, string> = {
  greenroute: "/logos/greenroute.svg",
  agrodata: "/logos/agrodata.svg",
  saludya: "/logos/saludya.svg",
  pagofacil: "/logos/pagofacil.svg",
  lingolabs: "/logos/lingolabs.svg",
}

/** Heeft deze startup een logo? Zonder logo tonen we hem niet op de homepage en bij de coach. */
export function hasLogo(pitch: Pick<Pitch, "id" | "mine"> & { logo?: string }, profileLogo?: string) {
  return !!(demoLogos[pitch.id] || pitch.logo || (pitch.mine && profileLogo))
}

/** Bedrijfslogo; eigen pitches gebruiken het logo uit het profiel, anders initialen. */
export function CompanyLogo({ pitch, size = 40 }: { pitch: Pick<Pitch, "id" | "mine" | "company"> & { logo?: string }; size?: number }) {
  const profile = useProfile()
  const [failed, setFailed] = useState(false)
  const src = demoLogos[pitch.id] ?? (pitch.mine ? profile?.logo : undefined) ?? pitch.logo
  const radius = Math.round(size * 0.22)

  if (!src || failed) {
    const initials = pitch.company
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
    return (
      <span
        className="flex shrink-0 items-center justify-center border border-line bg-subtle font-semibold text-muted"
        style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.36 }}
        aria-label={`${pitch.company} logo`}
      >
        {initials}
      </span>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${pitch.company} logo`}
      onError={() => setFailed(true)}
      className="shrink-0"
      style={{ width: size, height: size, borderRadius: radius }}
    />
  )
}
