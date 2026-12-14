"use client"

import { useState } from "react"
import { Check, UserPlus } from "lucide-react"
import { teamInviteCode } from "@/lib/data"

/** Knop om teamleden uit te nodigen: kopieert de uitnodigingslink. */
export function TeamCard() {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const code = await teamInviteCode()
    const link = `${window.location.origin}/team/${code}`
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      window.prompt("Copy this link and send it to your team:", link)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <button onClick={() => void copy()} className="btn-secondary shrink-0 px-3 py-1.5">
      {copied ? <Check className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{copied ? "Link copied" : "Invite team"}</span>
    </button>
  )
}
