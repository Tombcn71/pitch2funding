"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Check, GraduationCap, X } from "lucide-react"
import { usePitches } from "@/lib/store"
import { getProfile } from "@/lib/profile"
import { coach } from "@/lib/coach"
import { requestTraining, SLOTS, TRAINING_TYPES, type Slot, type TrainingType } from "@/lib/trainings"
import { Avatar } from "./avatar"

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)

/** Knop + venster om training aan te vragen bij de coach. */
export function RequestTrainingButton({
  label = "Request training",
  pitchId,
  className = "btn-primary",
  defaultType = "coaching",
}: {
  label?: string
  pitchId?: string
  className?: string
  defaultType?: TrainingType
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className={className}>
        <GraduationCap className="h-4 w-4" /> {label}
      </button>
      {open && <TrainingDialog onClose={() => setOpen(false)} pitchId={pitchId} defaultType={defaultType} />}
    </>
  )
}

function TrainingDialog({
  onClose,
  pitchId,
  defaultType,
}: {
  onClose: () => void
  pitchId?: string
  defaultType: TrainingType
}) {
  const pitches = (usePitches() ?? []).filter((p) => p.mine)
  const [type, setType] = useState<TrainingType>(defaultType)
  const [format, setFormat] = useState<"online" | "in-person">("online")
  const [date, setDate] = useState(tomorrow())
  const [slot, setSlot] = useState<Slot>("afternoon")
  const [pitch, setPitch] = useState(pitchId ?? pitches[0]?.id ?? "")
  const [message, setMessage] = useState("")
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", esc)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", esc)
      document.body.style.overflow = ""
    }
  }, [onClose])

  function submit(e: FormEvent) {
    e.preventDefault()
    requestTraining({
      mine: true,
      company: getProfile().company,
      pitchId: pitch || undefined,
      type,
      format,
      date,
      slot,
      message: message.trim(),
    })
    setSent(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="training-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-line bg-card p-6 shadow-2xl sm:rounded-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar src={coach.photo} name={coach.name} size={44} />
            <div>
              <h2 id="training-title" className="text-lg font-semibold">
                {sent ? "Request sent" : "Request training"}
              </h2>
              <p className="text-sm text-muted">with {coach.name}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="cursor-pointer p-1 text-muted hover:text-fg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-8">
            <p className="flex items-center gap-2 font-medium">
              <Check className="h-5 w-5 text-success" /> {coach.firstName} has your request.
            </p>
            <p className="mt-2 text-sm text-muted">
              You&apos;ll get a notification as soon as she confirms the date. You can follow it under &ldquo;Trainings&rdquo; in
              your space.
            </p>
            <button onClick={onClose} className="btn-primary mt-6">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-6">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">What do you need?</legend>
              <div className="grid gap-2">
                {(Object.keys(TRAINING_TYPES) as TrainingType[]).map((key) => {
                  const t = TRAINING_TYPES[key]
                  const on = type === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setType(key)}
                      aria-pressed={on}
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                        on ? "border-fg" : "border-line hover:border-fg/40"
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-medium">{t.title}</span>
                        <span className="block text-xs text-muted">{t.text}</span>
                      </span>
                      <span className="shrink-0 text-sm font-medium">{t.price}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Preferred date
                <input
                  type="date"
                  required
                  min={tomorrow()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field mt-2 font-normal"
                />
              </label>
              <div>
                <p className="text-sm font-medium">Format</p>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-md border border-line p-1">
                  {(["online", "in-person"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFormat(f)}
                      aria-pressed={format === f}
                      className={`cursor-pointer rounded px-3 py-1.5 text-sm ${format === f ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
                    >
                      {f === "online" ? "Online" : "In person"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Time of day</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SLOTS) as Slot[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSlot(s)}
                    aria-pressed={slot === s}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
                      slot === s ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
                    }`}
                  >
                    {SLOTS[s]}
                  </button>
                ))}
              </div>
            </fieldset>

            {pitches.length > 0 && (
              <label className="block text-sm font-medium">
                Which pitch?
                <select value={pitch} onChange={(e) => setPitch(e.target.value)} className="field mt-2 font-normal">
                  {pitches.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                  <option value="">Not about a specific pitch</option>
                </select>
              </label>
            )}

            <label className="block text-sm font-medium">
              Anything {coach.firstName} should know?
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="E.g. we apply to an accelerator in two weeks and want to work on the opening."
                className="field mt-2 font-normal"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <p className="text-xs text-muted">Prototype: no payment yet.</p>
              <button type="submit" className="btn-primary">
                Send request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
