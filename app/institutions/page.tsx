import Link from "next/link"
import { ArrowRight, Captions, Mic, ScrollText } from "lucide-react"

export const metadata = { title: "For institutions" }

const steps = [
  { icon: Mic, title: "Create", text: "Students answer a few questions out loud. AI shapes their answers into a clear pitch script." },
  { icon: ScrollText, title: "Practise", text: "They rehearse with a teleprompter, record a take and watch it back at their own pace." },
  { icon: Captions, title: "Deliver", text: "They record a final video or present live with real-time subtitles. Expert coaching is available throughout." },
]

export default function Institutions() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        <p className="inline-flex rounded-full border border-primary/30 bg-accent-soft px-4 py-1.5 text-sm font-medium text-primary">
          AI-powered pitch &amp; presentation lab
        </p>
        <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-6xl">Help every student pitch with confidence.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
          Bring guided pitch creation, rehearsal and expert coaching into your programme. Help students prepare, present and defend their ideas.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/contact?topic=school" className="btn-primary rounded-full px-7 py-4 text-base">
            Book a programme demo <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/pitch" className="btn-secondary rounded-full px-7 py-4 text-base">
            Try the pitch builder
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted">For business schools, universities and entrepreneurship programmes.</p>
      </section>

      <section className="border-t border-line bg-subtle">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:px-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-line bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-primary">
                <s.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-medium text-muted">0{i + 1}</p>
              <h2 className="text-xl font-semibold tracking-tight">{s.title}</h2>
              <p className="mt-2 text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
