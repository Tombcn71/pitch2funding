"use client"

import { useEffect, useState } from "react"
import { ThumbsUp } from "lucide-react"
import { store } from "@/lib/store"
import { hasApplauded, markApplauded } from "@/lib/startups"

/** Upvote-knop (1x per browser), zoals bij Product Hunt. */
export function ApplauseButton({ id, count, large = false }: { id: string; count: number; large?: boolean }) {
  const [done, setDone] = useState(false)
  useEffect(() => setDone(hasApplauded(id)), [id])

  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (done) return
        store.applaud(id)
        markApplauded(id)
        setDone(true)
      }}
      aria-pressed={done}
      aria-label={done ? "You upvoted this startup" : "Upvote this startup"}
      className={`flex shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border transition-colors ${
        done ? "border-fg bg-fg text-bg" : "border-line hover:border-fg"
      } ${large ? "h-16 w-16" : "h-14 w-14"}`}
    >
      <ThumbsUp className="h-4 w-4" />
      <span className="mt-0.5 text-sm font-semibold tabular-nums">{count}</span>
    </button>
  )
}
