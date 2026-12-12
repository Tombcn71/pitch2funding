import Link from "next/link"
import { ArrowRight, Building2, Captions, Check, GraduationCap, Mic, Rocket, ScrollText, Sparkles } from "lucide-react"
import { coach } from "@/lib/coach"
import { RecentStartups } from "@/components/recent-startups"
import { LiveDemo, RecordDemo, VoiceDemo } from "@/components/tool-demos"


const tools = [
  {
    id: "voice",
    icon: Mic,
    eyebrow: "Voice to pitch",
    title: "Answer 8 simple questions. Get a pitch with structure.",
    text: "It's like a short interview. You answer one question at a time, out loud, and keep it brief. Our pitch generator shapes your answers into a clear script.",
    points: ["Just answer — it's easy, and nothing to write", "Short answers are all it takes", "A structured pitch script in minutes"],
    pain: "Rambling? Over-explaining?",
    short: "Just answer 8 simple questions out loud. We give your pitch its structure.",
    cta: "Build your pitch by voice",
    href: "/pitch",
    demo: <VoiceDemo />,
  },
  {
    id: "teleprompter",
    icon: ScrollText,
    eyebrow: "Teleprompter & video",
    title: "Record your video pitch. Looking into the lens.",
    text: "No more laptop on a pile of books with a phone taped on top. Your script scrolls right under the camera while you record.",
    points: ["The text sits under your camera, so you look at the viewer", "Set your own speed and text size", "Record, watch it back and share"],
    pain: "Laptop on a pile of books, phone taped on top?",
    short: "Read and record in one place, with the text right under the lens.",
    cta: "Try the teleprompter",
    href: "/pitch",
    demo: <RecordDemo />,
  },
  {
    id: "live",
    icon: Captions,
    eyebrow: "Pitch live",
    title: "Your words, live on the screen.",
    text: "Not sure about your English? Pitching to people who speak another language? Your words appear as subtitles behind you while you talk.",
    points: ["Works with different accents and languages", "Put it on a screen or a projector", "Get your full pitch back as text"],
    pain: "Worried about your English?",
    short: "We turn your speech into live subtitles on a big screen, so everyone follows every word.",
    cta: "Open Pitch live",
    href: "/space/live",
    demo: <LiveDemo />,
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
      "Pitch live: your words as live subtitles on a big screen",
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
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent-soft px-4 py-1.5 text-[min(12px,3.1vw)] font-medium whitespace-nowrap text-primary sm:text-sm">
            For startups and students applying to accelerators
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-7xl">
            Get your pitch ready to apply for funding.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
            Build your pitch with your voice, record your video with our teleprompter, and train with a professional coach.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="btn-primary btn-shine gap-2 rounded-full px-5 py-4 text-[15px] whitespace-nowrap sm:px-9 sm:text-lg">
              <Sparkles className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Build your pitch by voice — free <ArrowRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">
            Looking for coaching?{" "}
            <Link href="/coaching" className="font-medium text-primary underline underline-offset-4">
              See the 4-hour group programme with {coach.firstName}
            </Link>
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <div className="grid gap-3 md:grid-cols-3">
            {tools.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="group rounded-2xl border border-line bg-card p-6 text-left transition-colors hover:border-primary"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-primary">
                  <t.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-xs font-medium uppercase tracking-widest text-muted">{t.eyebrow}</p>
                <p className="mt-1 text-lg font-semibold tracking-tight">{t.pain}</p>
                <p className="mt-1 text-muted">{t.short}</p>
                <p className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                  See how <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* De drie tools */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
          <p className="text-sm font-medium text-primary">Your toolkit</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Three tools. One great pitch.</h2>

          <div className="mt-16 space-y-24">
            {tools.map((t, i) => (
              <div key={t.title} id={t.id} className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-primary">
                    <t.icon className="h-6 w-6" />
                  </span>
                  <p className="mt-6 text-sm font-medium text-muted">{t.eyebrow}</p>
                  <h3 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{t.text}</p>
                  <ul className="mt-6 space-y-3">
                    {t.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={t.href} className="btn-primary mt-8 rounded-full px-6 py-3">
                    {t.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className={i % 2 === 1 ? "lg:order-1" : ""}>{t.demo}</div>
              </div>
            ))}
          </div>

          <div className="mt-24 flex flex-col gap-6 rounded-2xl bg-subtle p-6 sm:flex-row sm:items-center sm:p-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coach.photo} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-widest text-muted">Your coach</p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">Train with {coach.name}</h3>
              <p className="mt-1 text-muted">
                <span className="font-semibold text-primary">{coach.startupsTrained}</span> startups trained in Spain and Latin America · certified Best 3 Minutes coach
              </p>
            </div>
            <Link href="/coaching" className="btn-primary rounded-full">
              Coaching &amp; pricing <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-8 text-center text-sm text-muted">
            Are you a business school or accelerator?{" "}
            <Link href="/#plans" className="font-medium text-primary underline underline-offset-4">
              See how we work with programmes
            </Link>
          </p>
        </div>
      </section>

      {/* Recent aangemeld */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <RecentStartups />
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
