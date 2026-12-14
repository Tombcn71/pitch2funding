"use client"

import { useState, type FormEvent, type InputHTMLAttributes } from "react"
import { useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"

// Web3Forms access key (publiek bedoeld, wordt in de browser gebruikt)
const WEB3FORMS_KEY = "8130ee22-12e5-4e0a-ae29-bf08a8bddc00"

const topics = {
  review: "Pitch review",
  coaching: "1-on-1 coaching",
  workshop: "Workshop",
  keynote: "Keynote",
  school: "Book a demo (organisations)",
  other: "Something else",
} as const

type Topic = keyof typeof topics

export function ContactForm() {
  const params = useSearchParams()
  const initial = params.get("topic")
  const [topic, setTopic] = useState<Topic>(initial && initial in topics ? (initial as Topic) : "review")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus("sending")
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...data,
          source: "website",
          goal: (() => { try { return JSON.parse(localStorage.getItem("p2f-onboarding") || "{}").goal ?? "" } catch { return "" } })(),
          topic: topics[topic],
          subject: `New request: ${topics[topic]}`,
          access_key: WEB3FORMS_KEY,
        }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.message)
      setStatus("sent")
      form.reset()
    } catch (err) {
      console.error(err)
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-6 rounded-xl border border-line p-6">
        <p className="font-medium text-success">Message sent.</p>
        <p className="mt-1 text-sm text-muted">Martina will contact you soon.</p>
        <button onClick={() => setStatus("idle")} className="btn-secondary mt-4">
          Send another message
        </button>
      </div>
    )
  }

  const isCoaching = topic === "coaching" || topic === "review"
  const isSchool = topic === "school"
  const isEvent = topic === "workshop" || topic === "keynote"

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">I&apos;m interested in</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(topics) as Topic[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTopic(key)}
              aria-pressed={topic === key}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                topic === key ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
              }`}
            >
              {topics[key]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
      </div>

      {isEvent && (
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Organisation" name="organisation" />
          <Field label="Date (approx.)" name="date" type="date" />
          <Field label="Audience size" name="audience" type="number" min={1} />
        </div>
      )}

      {isSchool && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="School or programme" name="organisation" required />
          <Field label="Cohort size" name="participants" type="number" min={1} />
          <Field label="Preferred dates" name="preferred_dates" />
        </div>
      )}

      {isCoaching && (
        <div className="space-y-4">
          <Field label="Pitch date" name="pitch_date" type="date" />
          {params.get("timing") && <input type="hidden" name="timing" value={params.get("timing") ?? ""} />}
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="share_recording" className="mt-1" />I&apos;d like to share a recording of my pitch.
          </label>
        </div>
      )}

      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          className="field resize-y"
          placeholder={
            isSchool
              ? "Tell us about your programme and when you'd like to start."
              : isEvent
                ? "Tell us about the event, the audience and what you'd like to achieve."
                : "Tell us about your pitch and what you need help with."
          }
        />
      </div>

      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" name="marketing_consent" className="mt-1" />
        I&apos;d like occasional pitch tips and offers from Pitch2Funding by email.
      </label>

      {status === "error" && (
        <p role="alert" className="text-sm text-danger">
          Sending failed. Please try again.
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className="btn-primary">
        {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  )
}

function Field({ label, name, ...props }: { label: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input id={name} name={name} className="field" {...props} />
    </div>
  )
}
