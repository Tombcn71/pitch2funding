import Link from "next/link"
import { ArrowRight, Captions, Mic, ScrollText } from "lucide-react"
import { coach } from "@/lib/coach"

export const metadata = { title: "For institutions" }

const steps = [
  { icon: Mic, name: "Create", title: "Turn ideas into a clear pitch.", text: "Participants answer guided questions using their voice. AI helps organise their answers into a script they can review and make their own." },
  { icon: ScrollText, name: "Practise", title: "Give every participant time to rehearse.", text: "Use the teleprompter, record a first attempt and watch it back. Refine the script and practise again before presenting." },
  { icon: Captions, name: "Deliver", title: "Prepare for the presentation and the questions.", text: "Share the final recording or present live. Add professional human coaching with Martina to strengthen delivery and practise answering questions." },
]
const cases = ["Entrepreneurship Modules", "Final Project Presentations", "Demo Days", "Startup Competitions", "Accelerator Programmes", "Business Presentations"]

export default function Institutions() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        <p className="inline-flex rounded-full border border-primary/30 bg-accent-soft px-4 py-1.5 text-sm font-medium text-primary">
          AI-powered pitch &amp; presentation lab
        </p>
        <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-6xl">Help every student pitch with confidence.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
          Bring AI-powered pitch preparation and expert coaching into your programme. Help participants create, practise and deliver their pitches—and prepare for the questions that follow.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/contact?topic=school" className="btn-primary rounded-full px-7 py-4 text-base">
            Book a programme demo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted">For business schools, universities and entrepreneurship programmes.</p>
      </section>

      <section className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">From first draft to final presentation.</h2>
          <p className="mt-2 text-muted">A simple practice journey to bring into your classroom or cohort.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.name} className="rounded-2xl border border-line bg-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-xs font-medium text-muted">0{i + 1} · {s.name}</p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Where could this fit in your programme?</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {cases.map((c) => (
              <span key={c} className="rounded-full border border-line bg-card px-4 py-2 text-sm">{c}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Bring a Pitch &amp; Presentation Lab into your programme.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            Combine independent practice on Pitch2Funding with workshops, personalised feedback and live Q&amp;A sessions led by Martina Guzmán, international pitch coach and Best3Minutes® Master Trainer.
          </p>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coach.photo} alt="" className="h-24 w-24 rounded-full object-cover" />
          <p className="text-xs font-medium tracking-widest text-primary uppercase">Expert-led training</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Bring Martina into your programme.</h2>
          <p className="max-w-2xl text-lg text-muted">
            Work with an entrepreneur, business strategist and Best3Minutes® Master Trainer to help participants sharpen their message, strengthen their delivery and prepare for challenging questions.
          </p>
          <div>
            <p className="font-semibold">Experience matters.</p>
            <p className="text-muted">1,250+ founders coached worldwide · 3 startups founded · 1 successful exit.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact?topic=school" className="btn-primary rounded-full px-6 py-3">
              Discuss a workshop or programme <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/coaching" className="btn-secondary rounded-full px-6 py-3">
              Explore individual coaching <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-fg sm:px-12">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Start with one cohort.</h2>
          <p className="mx-auto mt-4 max-w-2xl opacity-90">
            Explore a pilot built around an existing module, presentation or Demo Day. Together, we&apos;ll agree the objectives, schedule and level of coaching support.
          </p>
          <Link href="/contact?topic=school" className="mt-8 inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-sm font-medium text-fg hover:opacity-90">
            Book a programme demo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  )
}
