"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { enterCoach } from "@/lib/data"

export function CoachGate() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [error, setError] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (await enterCoach(code.trim())) {
      router.refresh()
    } else setError(true)
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Coach entrance</h1>
      <p className="mt-2 text-sm text-muted">Enter the coach code to open the coach dashboard.</p>
      <input value={code} onChange={(e) => setCode(e.target.value)} type="password" autoFocus placeholder="Coach code" className="field mt-6" aria-label="Coach code" />
      {error && <p className="mt-2 text-sm text-danger">That code is not right.</p>}
      <button type="submit" className="btn-primary mt-4 w-full">
        Enter
      </button>
    </form>
  )
}
