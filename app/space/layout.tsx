import { Suspense, type ReactNode } from "react"
import { SpaceShell } from "@/components/space-shell"

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <SpaceShell>{children}</SpaceShell>
    </Suspense>
  )
}
