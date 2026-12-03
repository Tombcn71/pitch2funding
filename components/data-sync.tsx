"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@clerk/nextjs"
import { refreshAllRemote, resetAllRemote } from "@/lib/remote"

/** Data opnieuw laden bij in- of uitloggen, en verversen als je terugkomt naar het tabblad. */
export function DataSync() {
  const { isLoaded, userId } = useAuth()
  const last = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (!isLoaded) return
    if (last.current !== undefined && last.current !== userId) resetAllRemote()
    last.current = userId ?? null
  }, [isLoaded, userId])

  useEffect(() => {
    const onFocus = () => document.visibilityState === "visible" && refreshAllRemote()
    document.addEventListener("visibilitychange", onFocus)
    return () => document.removeEventListener("visibilitychange", onFocus)
  }, [])

  return null
}
