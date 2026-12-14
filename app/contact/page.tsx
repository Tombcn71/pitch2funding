import { Suspense } from "react"
import Link from "next/link"
import { ContactForm } from "./contact-form"
import { coach } from "@/lib/coach"
import { Avatar } from "@/components/avatar"

export const metadata = { title: "Contact" }

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <div className="mt-4 flex items-center gap-3">
        <Avatar src={coach.photo} name={coach.name} size={40} />
        <p className="text-sm text-muted">
          Questions, keynotes or something else — {coach.firstName} will get back to you personally. Looking for coaching?{" "}
          <Link href="/coaching" className="text-fg underline underline-offset-4">
            See what {coach.firstName} offers
          </Link>
        </p>
      </div>
      <Suspense>
        <ContactForm />
      </Suspense>
    </div>
  )
}
