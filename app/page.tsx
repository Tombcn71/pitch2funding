import Link from "next/link"
import { ArrowRight, Building2, Check, ClipboardCheck, GraduationCap, Rocket, Sparkles } from "lucide-react"
import { coach } from "@/lib/coach"
import { RecentStartups } from "@/components/recent-startups"
import { TeleprompterDemo } from "@/components/teleprompter-demo"


const steps = [
  {
    title: "Speak & Build",
    text: "Don't stare at a blank page. Just explain your idea out loud—our voice-to-pitch AI turns your words into a clear, investor-ready script built on the Best 3 Minutes® methodology.",
  },
  {
    title: "Practise & Record",
    text: "Rehearse your script with our scrolling teleprompter and record your application video directly on the platform—no extra tools needed.",
  },
  {
    title: "Coach & Certify",
    text: `Request feedback from pitch coach ${coach.name}. She reviews every part of your pitch and marks your profile Ready to Apply when it meets accelerator standards.`,
  },
  {
    title: "Apply & Get Invited",
    text: "Submit your video pitch to an accelerator or funding programme in Spain—or get discovered and invited directly by programmes on the platform.",
  },
]

const plans = [
  {
    title: "Free",
    icon: Rocket,
    who: "For every startup and student",
    price: "€0",
    pitch: "Build your pitch, practise it and put your startup online.",
    includes: "What you get",
    items: [
      "Build your pitch by voice, in 8 simple blocks",
      "AI turns your answers into a pitch script",
      "Teleprompter with adjustable speed",
      "Record your video pitch",
      "Work on one pitch with your whole team",
      "Your own public startup page to share",
      "Get discovered by accelerators",
    ],
    cta: "Start free",
    href: "/sign-up",
  },
  {
    title: "Coaching",
    icon: GraduationCap,
    who: `Train with ${coach.name}`,
    price: "Per session",
    pitch: "Personal training until you're ready to apply.",
    includes: "Everything in Free, plus",
    items: [
      "Written feedback on every part of your pitch",
      "1-on-1 coaching on content and delivery",
      "Group training for your team (4 hours)",
      "Stage presence, voice and opening",
      "Best 3 Minutes certified coach",
      "“Ready to apply” mark on your startup",
    ],
    cta: "Request training",
    href: "/contact?topic=coaching",
    highlight: true,
  },
  {
    title: "Schools & accelerators",
    icon: Building2,
    who: "For business schools and programmes",
    price: "Per cohort",
    pitch: "Give your whole cohort one place to train and show their work.",
    includes: "Everything in Free, plus",
    items: [
      "Your own link: pitch2funding.com/yourname",
      "As many places as your cohort needs",
      "Overview of your students and their progress",
      "Watch their pitches and videos",
      "“From your school” on their startup pages",
      `Training by ${coach.firstName} for your cohort`,
    ],
    cta: "Contact us",
    href: "/contact?topic=school",
  },
]

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--line)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div className="relative mx-auto max-w-5xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
          <Link
            href="/coaching"
            className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent transition-opacity hover:opacity-80"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> New: 4-hour group programme with {coach.firstName}
            <ArrowRight className="h-3 w-3" />
          </Link>
          <h1 className="mx-auto mt-6 max-w-4xl text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-7xl">
            Get your pitch ready to apply for funding.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
            For startups and students applying to accelerators in Spain. Build your pitch by voice, record with our
            teleprompter, and train with a professional coach.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="btn-primary btn-shine gap-2 rounded-full px-9 py-4 text-lg">
              <Sparkles className="h-5 w-5" /> Build your pitch by voice — free <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">
            Looking for coaching?{" "}
            <Link href="/coaching" className="font-medium text-primary underline underline-offset-4">
              See the 4-hour group programme with {coach.firstName}
            </Link>
          </p>
        </div>

        {/* Productvoorbeeld */}
        <div className="relative mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <div className="rounded-2xl border border-line bg-subtle p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] sm:p-3">
            <div className="grid gap-2 rounded-xl sm:gap-3 md:grid-cols-[1.25fr_1fr]">
              {/* Teleprompter op een telefoon */}
              <div className="rounded-xl border border-line bg-card px-5 py-7 sm:py-8">
                <TeleprompterDemo />
              </div>

              {/* Op mobiel alleen de teleprompter */}
              <div className="hidden gap-2 sm:gap-3 md:grid">
                {/* Coach-feedback */}
                <div className="rounded-xl border border-line bg-card p-6 text-left">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coach.photo} alt="" className="h-11 w-11 rounded-full object-cover" />
                    <p className="text-lg">
                      <span className="font-medium">{coach.firstName}</span> <span className="text-accent">left feedback</span>
                    </p>
                  </div>
                  <p className="mt-4 border-l-2 border-accent pl-4 text-xl leading-snug font-medium">
                    Strong number — now start with one person. Make us feel it.
                  </p>
                </div>
                {/* Klaar om aan te melden */}
                <div className="rounded-xl border border-line bg-card p-6 text-left">
                  <p className="flex items-center gap-2 text-lg font-semibold text-success">
                    <ClipboardCheck className="h-5 w-5" /> Ready to apply
                  </p>
                  <ul className="mt-4 space-y-2.5 text-base">
                    {["Pitch script", "Practised with teleprompter", "Feedback from coach"].map((x) => (
                      <li key={x} className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-success" /> {x}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center gap-2.5 border-t border-line pt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coach.photo} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <span className="text-sm text-muted">{coach.firstName} marked GreenRoute ready to apply</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <RecentStartups />
        </div>
      </section>

      {/* Hoe het werkt */}
      <section className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="bg-card p-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-sm tabular-nums">
                  {i + 1}
                </span>
                <h3 className="mt-5 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Bento: drie doelgroepen */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
          <p className="text-sm font-medium text-muted">Practise for free, train when it matters</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Everyone gets something out of it.
          </h2>

          <div className="mt-12 grid gap-3 md:grid-cols-6">
            {/* Startups — groot */}
            <div className="flex flex-col justify-between rounded-2xl border border-line p-7 md:col-span-4 md:row-span-2">
              <div>
                <Rocket className="h-6 w-6" />
                <p className="mt-6 text-xs font-medium uppercase tracking-widest text-muted">For startups & students</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">Build a pitch that gets you in.</h3>
                <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                  {[
                    "Build your pitch with AI in minutes",
                    "Practise with the teleprompter and record your video pitch",
                    "Request training and get feedback from a coach",
                    "Get ready to apply to programmes in Spain",
                  ].map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                {/* Mini-voorbeeld van de voortgang */}
                <div className="mt-8 grid gap-3 rounded-xl border border-line bg-subtle p-4 sm:grid-cols-3">
                  {[
                    { label: "Canvas", value: "8 / 8", pct: 100 },
                    { label: "Speaking time", value: "~2:45", pct: 92 },
                    { label: "Coach review", value: "Ready", pct: 100 },
                  ].map((m) => (
                    <div key={m.label}>
                      <p className="text-xs text-muted">{m.label}</p>
                      <p className="mt-0.5 font-semibold tabular-nums">{m.value}</p>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                        <div className="h-full bg-primary" style={{ width: `${m.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/pitch" className="btn-primary rounded-full">
                  Build your pitch — free <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={`/team/greenroute-${i}.jpg`} alt="" className="h-8 w-8 rounded-full border-2 border-bg object-cover" />
                  ))}
                </div>
              </div>
            </div>

            {/* Coach */}
            <Link href="/coaching" className="group rounded-2xl border border-line p-6 transition-colors hover:border-fg md:col-span-2">
              <GraduationCap className="h-6 w-6" />
              <p className="mt-5 text-xs font-medium uppercase tracking-widest text-muted">Your coach</p>
              <h3 className="mt-2 font-semibold">Train with {coach.name}.</h3>
              <p className="mt-2 text-sm text-muted">Feedback on every part of your pitch — and she tells you when you&apos;re ready to apply.</p>
              <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-accent">{coach.startupsTrained}</p>
              <p className="text-sm text-muted">startups trained in Spain and Latin America · certified Best 3 Minutes coach</p>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium">
                Coaching & pricing <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            {/* Accelerators — omgekeerd */}
            <Link href="/accelerators" className="group rounded-2xl bg-primary p-6 text-primary-fg md:col-span-2">
              <Building2 className="h-6 w-6" />
              <p className="mt-5 text-xs font-medium uppercase tracking-widest opacity-60">For accelerators</p>
              <h3 className="mt-2 font-semibold">Find startups that are ready.</h3>
              <p className="mt-2 text-sm opacity-70">See coached startups and students, and invite them to your demo day or next cohort.</p>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium">
                Accelerator view <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Plannen */}
      <section id="plans" className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="text-center">
            <p className="text-sm font-medium text-primary">Plans</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Start free. Train when it matters.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Whether you pitch on your own, with your team or with a whole class — there&apos;s a way in.
            </p>
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.title}
                className={`relative flex flex-col rounded-3xl bg-card p-8 ${
                  plan.highlight ? "border-2 border-primary shadow-[0_30px_70px_-30px_rgba(26,115,232,0.45)]" : "border border-line"
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-8 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-fg">Most personal</span>
                )}
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-primary">
                  <plan.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">{plan.title}</h3>
                <p className="mt-1 text-sm text-muted">{plan.who}</p>
                <p className="mt-6 text-4xl font-semibold tracking-tight">{plan.price}</p>
                <p className="mt-3 min-h-12 leading-relaxed">{plan.pitch}</p>
                <Link href={plan.href} className={`mt-6 rounded-full py-3.5 text-base ${plan.highlight ? "btn-primary" : "btn-secondary"}`}>
                  {plan.cta} <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-8 border-t border-line pt-6 text-sm font-semibold">{plan.includes}</p>
                <ul className="mt-4 space-y-3 text-sm">
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Afsluiter */}
      <section className="px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-fg sm:px-12 sm:py-20">
          <p className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Walk into your next application with a pitch that&apos;s ready.
          </p>
          <p className="mx-auto mt-5 max-w-xl opacity-80">Practise for free. Train with a professional pitch coach when it matters.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="inline-flex items-center justify-center rounded-full bg-card px-6 py-3 text-sm font-medium text-fg hover:opacity-90">
              Build your pitch — free
            </Link>
            <Link href="/space" className="rounded-full border border-primary-fg/40 px-6 py-3 text-sm font-medium hover:bg-primary-fg/10">
              Request training
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
