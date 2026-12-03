"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { Building2, Rocket } from "lucide-react"
import { chooseRole } from "./actions"

const options = [
  {
    role: "startup" as const,
    icon: Rocket,
    title: "Startup or student",
    text: "Build and practise your pitch, train with the coach and get invited by accelerators.",
  },
  {
    role: "accelerator" as const,
    icon: Building2,
    title: "Accelerator programme",
    text: "Find startups and students that fit your programme and invite them to your events. We verify your programme first.",
  },
]

export function RolePicker() {
  const router = useRouter()
  const { user } = useUser()
  const [pending, start] = useTransition()
  const [error, setError] = useState(false)

  const pick = (role: "startup" | "accelerator") =>
    start(async () => {
      try {
        await chooseRole(role)
        await user?.reload() // nieuwe rol ook meteen in de header
        router.push(role === "startup" ? "/space" : "/onboarding/pending")
        router.refresh()
      } catch {
        setError(true)
      }
    })

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.role}
          onClick={() => pick(o.role)}
          disabled={pending}
          className="cursor-pointer rounded-xl border border-line p-5 text-left transition-colors hover:border-fg disabled:opacity-50"
        >
          <o.icon className="h-6 w-6" />
          <p className="mt-4 font-semibold">{o.title}</p>
          <p className="mt-1 text-sm text-muted">{o.text}</p>
        </button>
      ))}
      {error && <p className="text-sm text-danger sm:col-span-2">Something went wrong. Please try again.</p>}
    </div>
  )
}
