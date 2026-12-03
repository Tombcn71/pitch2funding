"use server"

import { auth, clerkClient } from "@clerk/nextjs/server"

/** Rol kiezen na aanmelden. Coach kan niet zelf gekozen worden; accelerators wachten op goedkeuring. */
export async function chooseRole(role: "startup" | "accelerator") {
  const { userId } = await auth()
  if (!userId) throw new Error("Not signed in")
  if (role !== "startup" && role !== "accelerator") throw new Error("Invalid role")
  const client = await clerkClient()
  const user = await client.users.getUser(userId)
  if (user.publicMetadata.role) return // rol staat al vast; wijzigen via het Clerk-dashboard
  await client.users.updateUserMetadata(userId, { publicMetadata: { role, approved: role === "startup" } })
}
