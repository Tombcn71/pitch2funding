import type { TeamMember } from "@/lib/profile"
import { Avatar } from "./avatar"

/** Team met fotootjes. `compact` = alleen overlappende fotootjes + namen. */
export function TeamList({ team, compact = false }: { team: TeamMember[]; compact?: boolean }) {
  if (team.length === 0) return null
  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {team.map((m) => (
            <span key={m.name} className="rounded-full ring-2 ring-bg">
              <Avatar src={m.photo} name={m.name} size={28} />
            </span>
          ))}
        </div>
        <p className="text-sm text-muted">{team.map((m) => m.name.split(" ")[0]).join(", ")}</p>
      </div>
    )
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {team.map((m) => (
        <div key={m.name} className="flex items-center gap-3">
          <Avatar src={m.photo} name={m.name} size={44} />
          <div className="min-w-0">
            <p className="text-sm font-medium">{m.name}</p>
            <p className="text-xs leading-snug text-muted">{m.role}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
