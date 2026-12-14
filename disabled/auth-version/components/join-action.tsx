"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"

/** Knop die een uitnodiging aanneemt en daarna doorstuurt. */
export function JoinAction({ action, to }: { action: () => Promise<void>; to: string }) {
  const router = useRouter()
  const { user } = useUser()
  const [pending, start] = useTransition()
  const [error, setError] = useState(false)

  const join = () =>
    start(async () => {
      try {
        await action()
        await user?.reload()
        router.push(to)
        router.refresh()
      } catch {
        setError(true)
      }
    })

  return (
    <>
      <button onClick={join} disabled={pending} className="btn-primary rounded-full px-6 py-3">
        {pending ? "Joining…" : "Join"}
      </button>
      {error && <p className="text-sm text-danger">This invitation couldn&apos;t be accepted with this account.</p>}
    </>
  )
}
