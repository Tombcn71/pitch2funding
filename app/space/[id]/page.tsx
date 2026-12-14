"use client"

import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Check, Trash2, X } from "lucide-react"
import { coach } from "@/lib/coach"
import { usePitch, store, syncTeam } from "@/lib/store"
import { Loading, NotFound, StatusBadge } from "@/components/ui"
import { CanvasTab, FeedbackTab, PracticeTab, ScriptTab } from "./tabs"
import { RequestTrainingButton } from "@/components/request-training"

const tabs = [
  { key: "canvas", label: "Questions" },
  { key: "script", label: "Script" },
  { key: "practice", label: "Practise" },
  { key: "feedback", label: "Feedback" },
] as const
export type TabKey = (typeof tabs)[number]["key"]

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Workspace />
    </Suspense>
  )
}

function Workspace() {
  const { id } = useParams<{ id: string }>()
  const params = useSearchParams()
  const router = useRouter()
  const pitch = usePitch(id)
  useEffect(() => {
    const t = setInterval(syncTeam, 8000)
    return () => clearInterval(t)
  }, [])
  // Het tabblad staat in het adres, zodat de zijbalk het ook kan kiezen
  const tab: TabKey = tabs.find((t) => t.key === params.get("tab"))?.key ?? "canvas"
  const setTab = (key: TabKey) => router.replace(`/space/${id}?tab=${key}`, { scroll: false })
  const [welcome, setWelcome] = useState(params.get("saved") === "1")

  if (pitch === undefined) return <Loading />
  if (pitch === null) return <NotFound back="/space" label="Back to dashboard" />

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/space" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> My pitches
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          value={pitch.title}
          onChange={(e) => store.update(pitch.id, { title: e.target.value })}
          aria-label="Pitch title"
          className="w-full min-w-0 bg-transparent text-2xl sm:w-auto sm:flex-1 font-semibold tracking-tight outline-none sm:text-3xl"
        />
        <StatusBadge status={pitch.status} />
        <RequestTrainingButton pitchId={pitch.id} className="btn-secondary px-3.5 py-2" />
        <button
          onClick={() => {
            if (confirm("Delete this pitch?")) {
              store.deletePitch(pitch.id)
              router.push("/space")
            }
          }}
          aria-label="Delete pitch"
          className="cursor-pointer p-2 text-muted hover:text-danger"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {welcome && (
        <div className="relative mt-6 rounded-xl border border-line bg-subtle p-5 pr-12">
          <button
            onClick={() => setWelcome(false)}
            aria-label="Close"
            className="absolute top-4 right-4 cursor-pointer text-muted hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 text-success" /> Your pitch is saved
          </p>
          <p className="mt-1 text-sm text-muted">
            This is your pitch. Practise it with the teleprompter (the Practise tab), or get personal feedback before you apply.{" "}
            <Link href="/coaching" className="text-fg underline underline-offset-4">
              Get a pitch review from {coach.firstName}
            </Link>
          </p>
        </div>
      )}

      <div role="tablist" className="mt-6 flex gap-1 overflow-x-auto border-b border-line md:hidden">
        {tabs.map((t) => {
          const count = t.key === "feedback" ? pitch.feedback.length : 0
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`-mb-px shrink-0 cursor-pointer border-b-2 px-3 py-2.5 text-sm transition-colors ${
                tab === t.key ? "border-fg font-medium text-fg" : "border-transparent text-muted hover:text-fg"
              }`}
            >
              {t.label}
              {count > 0 && <span className="ml-1.5 rounded-full bg-fg px-1.5 text-xs text-bg">{count}</span>}
            </button>
          )
        })}
      </div>

      <div className="pt-8">
        {tab === "canvas" && <CanvasTab pitch={pitch} onGenerated={() => setTab("script")} />}
        {tab === "script" && <ScriptTab pitch={pitch} goToCanvas={() => setTab("canvas")} />}
        {tab === "practice" && <PracticeTab pitch={pitch} goToCanvas={() => setTab("canvas")} />}
        {tab === "feedback" && <FeedbackTab pitch={pitch} />}
      </div>
    </div>
  )
}
