"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { store } from "@/lib/store"
import { clearPending, readPending } from "@/lib/pending-pitch"
import { chooseRole } from "../actions"

/**
 * Na aanmelden vanuit de gratis pitch-tool: rol "startup" (wie via de tool komt is startup of student),
 * de pitch opslaan in My space en meteen door naar oefenen.
 */
export default function ClaimPage() {
  const router = useRouter()
  const { user, isLoaded } = useUser()
  const started = useRef(false)

  useEffect(() => {
    if (!isLoaded || !user || started.current) return
    started.current = true
    ;(async () => {
      await chooseRole("startup") // doet niets als de rol al vaststaat
      await user.reload()
      const pending = readPending()
      if (!pending) return router.replace("/onboarding")
      const id = await store.createPitch(pending)
      clearPending()
      router.replace(`/space/${id}?tab=practice&saved=1`)
      router.refresh()
    })().catch(() => router.replace("/onboarding"))
  }, [isLoaded, user, router])

  return <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-muted sm:px-6">Saving your pitch…</div>
}
