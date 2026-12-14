"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useClerk, useOrganization, useOrganizationList } from "@clerk/nextjs"
import { UserPlus } from "lucide-react"
import { resetAllRemote } from "@/lib/remote"

/** De startup als team (Clerk-organisatie): aanmaken en teamleden uitnodigen. */
export function TeamCard() {
  const clerk = useClerk()
  const router = useRouter()
  const { organization, isLoaded } = useOrganization()
  const { userMemberships, setActive, isLoaded: listLoaded } = useOrganizationList({ userMemberships: true })
  const last = useRef<string | null | undefined>(undefined)

  // Uitgenodigd maar nog niet "in" het team: actief maken
  const first = userMemberships?.data?.[0]?.organization.id
  useEffect(() => {
    if (isLoaded && listLoaded && !organization && first) void setActive?.({ organization: first })
  }, [isLoaded, listLoaded, organization, first, setActive])

  // Ander team = andere pitches
  useEffect(() => {
    if (!isLoaded) return
    const id = organization?.id ?? null
    if (last.current !== undefined && last.current !== id) {
      resetAllRemote()
      router.refresh()
    }
    last.current = id
  }, [isLoaded, organization?.id, router])

  if (!isLoaded) return null

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-5 py-4">
      <div>
        <p className="text-sm font-medium">{organization ? `Your team: ${organization.name}` : "Create your startup"}</p>
        <p className="text-xs text-muted">
          {organization
            ? `${organization.membersCount} member${organization.membersCount === 1 ? "" : "s"} · everyone works on the same pitch`
            : "Give your startup a name and invite your team."}
        </p>
      </div>
      <button
        onClick={() => (organization ? clerk.openOrganizationProfile() : clerk.openCreateOrganization({ afterCreateOrganizationUrl: "/space" }))}
        className="btn-primary"
      >
        <UserPlus className="h-4 w-4" /> {organization ? "Invite your team" : "Create startup"}
      </button>
    </div>
  )
}
