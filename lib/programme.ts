"use client"

import * as api from "./orgs"
import { createRemote } from "./remote"
import type { MyOrg } from "./orgs"

const remote = createRemote(api.fetchMyOrg)

/** De eigen school of organisatie (`null` tijdens laden). */
export function useOrg(): MyOrg | null {
  return remote.use()
}

export const programmeOf = (org: MyOrg) => ({
  name: org.name,
  city: "",
  contact: {
    name: org.contactName,
    firstName: org.contactName.split(" ")[0],
    role: "Organisation",
    photo: org.contactPhoto as string | undefined,
  },
})
