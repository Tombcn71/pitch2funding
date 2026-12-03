import type { ReactNode } from "react"
import { requireRole } from "@/lib/roles"

export default async function Layout({ children }: { children: ReactNode }) {
  await requireRole("accelerator")
  return children
}
