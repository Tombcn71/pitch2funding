"use client"

import { useEffect, useState, type FormEvent } from "react"
import { listSchools, saveSchool, type School } from "@/lib/orgs"

const empty = { name: "", slug: "", maxSeats: "25", contactEmail: "" }

export function Schools() {
  const [schools, setSchools] = useState<School[] | null>(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const linkOf = (slug: string) => `${window.location.origin}/${slug}`
  const copy = (slug: string) => {
    void navigator.clipboard.writeText(linkOf(slug))
    setCopied(slug)
    setTimeout(() => setCopied(null), 2000)
  }
  const load = () => listSchools().then(setSchools).catch(() => setError("Could not load the schools."))
  useEffect(() => void load(), [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const problem = await saveSchool({ ...form, maxSeats: Number(form.maxSeats) }).catch(() => "Saving failed.")
    setError(problem)
    if (!problem) {
      setForm(empty)
      await load()
    }
  }

  const field = (key: keyof typeof empty, label: string, placeholder: string, hint: string) => (
    <label className="block text-sm font-medium">
      {label}
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} className="field mt-2 font-normal" />
      <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
    </label>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Schools</h1>
      <p className="mt-2 text-muted">Here you give a school its own link, so its students can join.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Add the school", "Fill in the form below and press Save school."],
          ["Send the link", "Press Copy link and send it to your contact at the school by e-mail or WhatsApp."],
          ["Done", "Students open the link and create an account. The contact person signs in with their e-mail and sees the students."],
        ].map(([title, text], n) => (
          <li key={title} className="rounded-xl border border-line bg-subtle p-4">
            <p className="font-semibold">
              {n + 1}. {title}
            </p>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-xl border border-line p-5 sm:grid-cols-2">
        {field("name", "School name", "ESEI Business School", "The name students will see.")}
        {field("slug", "Address (pitch2funding.com/…)", "esei", "Short, no spaces. This becomes the link.")}
        {field("maxSeats", "Number of students", "25", "How many people can join through the link.")}
        {field("contactEmail", "Contact e-mail at the school", "name@school.com", "Your contact. This person can see the students.")}
        {error && <p className="text-sm text-danger sm:col-span-2">{error}</p>}
        <button type="submit" className="btn-primary sm:col-span-2 sm:justify-self-start">
          Save school
        </button>
      </form>

      <ul className="mt-8 divide-y divide-line rounded-xl border border-line">
        {schools?.length === 0 && <li className="p-5 text-muted">No schools yet.</li>}
        {schools?.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="font-medium">{s.name}</p>
              <p className="mt-1 truncate text-primary">{linkOf(s.slug)}</p>
              <p className="text-sm text-muted">
                {s.used} of {s.maxSeats} students · {s.contactEmail}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => copy(s.slug)} className="btn-primary">
                {copied === s.slug ? "Copied" : "Copy link"}
              </button>
              <button
                onClick={() => setForm({ name: s.name, slug: s.slug, maxSeats: String(s.maxSeats), contactEmail: s.contactEmail })}
                className="btn-secondary"
              >
                Edit
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
