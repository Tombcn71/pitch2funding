import { MessageSquare } from "lucide-react"
import { brand } from "@/lib/brand"

/** Logo in de kopbalk: blauw omlijnd spreekwolkje met de naam. */
export function Logo() {
  return (
    <>
      <MessageSquare className="h-5 w-5 text-primary" strokeWidth={2.25} />
      <span>{brand.name}</span>
    </>
  )
}
