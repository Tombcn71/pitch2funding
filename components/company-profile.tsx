"use client"

import { useState } from "react"
import { MapPin, Pencil } from "lucide-react"
import { saveProfile, type Profile } from "@/lib/profile"
import { Avatar } from "./avatar"

/** Bedrijfsprofiel: logo, korte tekst en team. `editable` toont de bewerk-knop (My space). */
export function CompanyProfile({ profile, editable = false }: { profile: Profile; editable?: boolean }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)

  if (editing) {
    const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setDraft({ ...draft, [key]: value })
    const setMember = (i: number, key: "name" | "role", value: string) =>
      set(
        "team",
        draft.team.map((m, j) => (j === i ? { ...m, [key]: value } : m)),
      )

    return (
      <section className="rounded-xl border border-line p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Company" value={draft.company} onChange={(v) => set("company", v)} />
          <TextField label="Tagline" value={draft.tagline} onChange={(v) => set("tagline", v)} />
          <TextField label="City" value={draft.city} onChange={(v) => set("city", v)} />
          <TextField label="Sector" value={draft.sector} onChange={(v) => set("sector", v)} />
        </div>
        <label className="mt-4 block text-sm font-medium">
          What do you do?
          <textarea
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
            rows={4}
            className="field mt-2 font-normal"
          />
        </label>
        <p className="mt-5 text-sm font-medium">Team</p>
        <div className="mt-2 space-y-3">
          {draft.team.map((m, i) => (
            <div key={i} className="flex items-center gap-3">
              <Avatar src={m.photo} name={m.name} size={36} />
              <input value={m.name} onChange={(e) => setMember(i, "name", e.target.value)} className="field w-40 sm:w-48" aria-label="Name" />
              <input value={m.role} onChange={(e) => setMember(i, "role", e.target.value)} className="field flex-1" aria-label="Role" />
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => {
              saveProfile(draft)
              setEditing(false)
            }}
            className="btn-primary"
          >
            Save profile
          </button>
          <button onClick={() => setEditing(false)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-line p-5 sm:p-6">
      <div className="flex items-start gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.logo} alt={`${profile.company} logo`} className="h-14 w-14 shrink-0 rounded-xl sm:h-16 sm:w-16" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight">{profile.company}</h2>
              <p className="text-sm text-muted">{profile.tagline}</p>
            </div>
            {editable && (
              <button
                onClick={() => {
                  setDraft(profile)
                  setEditing(true)
                }}
                className="btn-secondary shrink-0 px-3 py-1.5"
              >
                <Pencil className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Edit</span>
              </button>
            )}
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {profile.city}, {profile.country}
            </span>
            <span>{profile.sector}</span>
            <span>Founded {profile.founded}</span>
          </p>
        </div>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed">{profile.description}</p>

      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-line pt-5 sm:grid-cols-2 md:grid-cols-4">
        {profile.team.map((m) => (
          <div key={m.name} className="flex items-center gap-3 md:flex-col md:items-start">
            <Avatar src={m.photo} name={m.name} size={44} />
            <div className="min-w-0">
              <p className="text-sm font-medium">{m.name}</p>
              <p className="text-xs leading-snug text-muted">{m.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} className="field mt-2 font-normal" />
    </label>
  )
}
