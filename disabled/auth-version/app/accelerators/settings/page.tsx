"use client"

import Link from "next/link"
import { ArrowLeft, Check } from "lucide-react"
import { usePitches } from "@/lib/store"
import { matches, programmeState, REGIONS, SECTORS, STAGES, type Frequency, type ProgrammePrefs } from "@/lib/accelerator"
import { Loading } from "@/components/ui"
import { useOrg } from "@/lib/programme"

const frequencies: { key: Frequency; title: string; text: string }[] = [
  { key: "instant", title: "Right away", text: "An email as soon as a matching startup joins or is ready to apply." },
  { key: "weekly", title: "Weekly digest", text: "One email every Monday with all new matches." },
  { key: "off", title: "No emails", text: "Only see new startups here, in your overview." },
]

export default function AcceleratorSettingsPage() {
  const me = programmeState.use()
  const org = useOrg()
  const all = usePitches()
  if (!me || !all || !org) return <Loading />

  const prefs = me.prefs
  const setPrefs = (patch: Partial<ProgrammePrefs>) => programmeState.update({ prefs: { ...prefs, ...patch } })
  const toggle = (key: "sectors" | "regions" | "stages", value: string) =>
    setPrefs({ [key]: prefs[key].includes(value) ? prefs[key].filter((v) => v !== value) : [...prefs[key], value] })
  const matchCount = all.filter((p) => matches(p, prefs)).length

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/accelerators" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Startups
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Which startups fit your programme?</h1>
      <p className="mt-2 text-muted">
        {org.contactName.split(" ")[0]}, we only notify you about startups that match. Leave a group empty to see everything.
      </p>

      <div className="mt-10 space-y-9">
        <ChipGroup title="Sectors" options={SECTORS} selected={prefs.sectors} onToggle={(v) => toggle("sectors", v)} />
        <ChipGroup title="Regions" options={REGIONS} selected={prefs.regions} onToggle={(v) => toggle("regions", v)} />
        <ChipGroup title="Stage" options={STAGES} selected={prefs.stages} onToggle={(v) => toggle("stages", v)} />

        <fieldset>
          <legend className="text-sm font-medium">Email notifications</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {frequencies.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setPrefs({ frequency: f.key })}
                aria-pressed={prefs.frequency === f.key}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  prefs.frequency === f.key ? "border-fg" : "border-line hover:border-fg/40"
                }`}
              >
                <p className="flex items-center justify-between text-sm font-medium">
                  {f.title}
                  {prefs.frequency === f.key && <Check className="h-4 w-4" />}
                </p>
                <p className="mt-1 text-xs text-muted">{f.text}</p>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-subtle p-5">
        <p className="text-sm">
          <span className="font-semibold">{matchCount}</span> startup{matchCount === 1 ? "" : "s"} match your preferences
          right now. Changes are saved automatically.
        </p>
        <Link href="/accelerators" className="btn-secondary">
          View startups
        </Link>
      </div>
    </div>
  )
}

function ChipGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string
  options: readonly string[]
  selected: string[]
  onToggle: (v: string) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">
        {title} <span className="font-normal text-muted">{selected.length === 0 ? "· all" : ""}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = selected.includes(o)
          return (
            <button
              key={o}
              type="button"
              onClick={() => onToggle(o)}
              aria-pressed={on}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                on ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
              }`}
            >
              {o}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
