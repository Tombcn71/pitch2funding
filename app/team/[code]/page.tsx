"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { joinTeam } from "@/lib/data"
import { resetAllRemote } from "@/lib/remote"

/** Teamlid worden via een uitnodigingslink. */
export default function JoinTeamPage() {
  const { code } = useParams<{ code: string }>()
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    joinTeam(code)
      .then((ok) => {
        if (!ok) return setFailed(true)
        resetAllRemote()
        router.replace("/space/startup")
      })
      .catch(() => setFailed(true))
  }, [code, router])

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center text-muted">
      {failed ? "This invite link is no longer valid." : "Joining the team…"}
    </div>
  )
}
