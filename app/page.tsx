import Link from "next/link"
import { ArrowRight, Captions, Check, GraduationCap, Mic, Rocket, ScrollText, Sparkles } from "lucide-react"
import { coach } from "@/lib/coach"
import { RecentStartups } from "@/components/recent-startups"
import { LiveDemo, RecordDemo, VoiceDemo } from "@/components/tool-demos"


const allTools = [
  {
    id: "voice",
    icon: Mic,
    eyebrow: "Voice to pitch",
    title: "Your ideas. Your voice. A clear pitch.",
    text: "Answer guided questions out loud, one at a time. Our AI turns your answers into a structured script you can edit and make your own.",
    points: ["Start by speaking", "Get a structured first draft", "Edit and refine your script"],
    pain: "Rambling? Over-explaining?",
    short: "Just answer simple questions out loud. We give your pitch its structure.",
    cta: "Create your pitch",
    href: "/pitch",
    demo: <VoiceDemo />,
  },
  {
    id: "teleprompter",
    icon: ScrollText,
    eyebrow: "Teleprompter & video",
    title: "Practise and record. All in one place.",
    text: "Keep your script close to the camera as you rehearse and record. Adjust the scrolling speed, watch yourself back and try another take.",
    points: ["Adjust speed and text size", "Record and review", "Share your video pitch"],
    pain: "Laptop on a pile of books, phone taped on top?",
    short: "Read and record in one place, with the text right under the lens.",
    cta: "Start practising",
    href: "/pitch",
    demo: <RecordDemo />,
  },
  {
    id: "live",
    icon: Captions,
    eyebrow: "Pitch live",
    title: "Your words, live on screen.",
    text: "Display real-time subtitles as you speak, helping your audience follow your presentation.",
    points: ["Display live subtitles", "Use a screen or projector", "Keep a transcript of your pitch"],
    pain: "Help your audience follow every word.",
    short: "Display live subtitles while you present.",
    cta: "Explore Pitch Live",
    href: "/space/live",
    demo: <LiveDemo />,
  },
]

// Pitch live (speech-to-text scherm) staat uit op de site: de tool zelf blijft bestaan op /space/live.
const tools = allTools.filter((t) => t.id !== "live")

const roadmap = [
  { status: "In development", title: "Q&A practice", text: "Get the five toughest questions an investor or jury would ask about your pitch, and practise your answers out loud." },
  { status: "Next", title: "Speech analysis", text: "See your speaking pace, pauses and filler words after every recording." },
  { status: "Exploring", title: "Feedback by link", text: "Share a recording with your team or teacher and collect comments at exact moments in the video." },
]

const goals = [
  { value: "investor", title: "Investor Pitch", text: "Prepare for your next investor meeting." },
  { value: "accelerator", title: "Accelerator Application", text: "Create a video pitch for your application." },
  { value: "demo_day", title: "Demo Day", text: "Rehearse before you take the stage." },
  { value: "competition", title: "Startup Competition", text: "Make your idea stand out to the judges." },
  { value: "business", title: "Business Presentation", text: "Present your proposal with confidence." },
  { value: "academic", title: "Academic Presentation", text: "Present and defend your project." },
]

const plans = [
  {
    title: "Individual",
    icon: Rocket,
    who: "For individuals",
    price: "14 days free, then €9 for 30 days",
    pitch: "One-off pass, no automatic charge or renewal. The expiry date is shown before checkout.",
    includes: "What you get",
    items: ["Build your pitch by voice", "Teleprompter with adjustable speed", "Record your video pitch", "Read access to saved work after expiry"],
    cta: "Get started free",
    href: "/pitch",
  },
  {
    title: "Expert Coaching",
    icon: GraduationCap,
    who: "For founders and teams",
    price: "€197",
    pitch: "A 60-minute online session, a review of one existing pitch and a brief written summary with next steps.",
    includes: "Everything in Individual, plus",
    items: ["Feedback on structure and storytelling", "What to keep, what to cut", "Investor questions you are likely to get", "Best3Minutes® Master Trainer"],
    cta: "Work with Martina",
    href: "/contact?topic=coaching",
    highlight: true,
  },
  {
    title: "Organisations",
    icon: Check,
    who: "For education and innovation teams",
    price: "Custom pricing",
    pitch: "Explore a cohort pilot for your classroom, accelerator or programme.",
    includes: "What you get",
    items: ["Pitch preparation for the whole cohort", "Professional coaching", "Pilot programme for your next cohort"],
    cta: "Book a demo",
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
        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent-soft px-4 py-1.5 text-[min(12px,3.1vw)] font-medium whitespace-nowrap text-primary sm:text-sm">
            AI-powered pitch &amp; presentation lab
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-7xl">
            Pitch with confidence.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
            Turn every pitch into your next opportunity.
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-muted">
            Tell us about your idea. Our AI turns your answers into a script you can edit, rehearse and record in your own voice.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="btn-primary btn-shine gap-2 rounded-full px-5 py-4 text-[15px] whitespace-nowrap sm:px-9 sm:text-lg">
              <Sparkles className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Start practising for free <ArrowRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            </Link>
            <Link href="/contact?topic=school" className="btn-secondary rounded-full px-6 py-4 text-[15px] sm:text-lg">
              Book a demo
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">
            Free to get started. No credit card required.
          </p>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="grid gap-3 md:grid-cols-2">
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

      {/* What are you preparing for */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">What are you preparing for?</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {goals.map((g) => (
              <Link key={g.value} href={`/pitch?goal=${g.value}`} className="group flex items-center justify-between rounded-2xl border border-line bg-card p-5 transition-colors hover:border-primary">
                <span>
                  <span className="block font-semibold">{g.title}</span>
                  <span className="block text-sm text-muted">{g.text}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* De drie tools */}
      <section id="how-it-works" className="scroll-mt-16 border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
          <p className="text-sm font-medium text-primary">How it works</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Everything you need to prepare your pitch.</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Create your script, rehearse on camera and refine your pitch—all in one place.</p>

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
              <p className="text-xs font-medium uppercase tracking-widest text-muted">Human coaching</p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">Practise with AI. Refine your pitch with Martina.</h3>
              <p className="mt-1 text-muted">
                Entrepreneur, business strategist and Best3Minutes® Master Trainer. <span className="font-semibold text-primary">1,250+</span> founders coached worldwide · 3 startups founded · 1 successful exit
              </p>
            </div>
            <Link href="/contact?topic=coaching" className="btn-primary rounded-full">
              Work with Martina <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* Organisations */}
      <section id="organisations" className="scroll-mt-16 border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-sm font-medium text-primary">For organisations</p>
          <h2 className="mx-auto mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Give every founder and student the opportunity to practise.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted">Bring AI-powered pitch preparation and professional coaching into your classroom, accelerator or entrepreneurship programme.</p>
          <p className="mt-4 text-sm font-medium">Universities &amp; Business Schools · Incubators &amp; Accelerators · Entrepreneurship Programmes · Corporate Innovation Teams</p>
          <Link href="/institutions" className="btn-primary mt-8 rounded-full px-6 py-3">
            Book a demo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Roadmap */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-sm font-medium text-primary">What&apos;s coming next</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Prepare for what happens after the pitch.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {roadmap.map((r) => (
              <div key={r.title} className="rounded-2xl border border-line bg-card p-6">
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold tracking-wide text-primary uppercase">{r.status}</span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent aangemeld */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <RecentStartups />
        </div>
      </section>

      {/* Plannen */}
      <section id="plans" className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="text-center">
            <p className="text-sm font-medium text-primary">Plans</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Choose the support your programme needs.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Whether you pitch on your own, with your team or with a whole class — there&apos;s a way in.
            </p>
          </div>
          <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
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
                <p className="mt-6 text-2xl font-semibold tracking-tight">{plan.price}</p>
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
        <div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-fg sm:px-12 sm:py-20">
          <p className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Your next pitch starts here.
          </p>
          <p className="mx-auto mt-5 max-w-xl opacity-80">Create it. Practise it. Deliver it with confidence.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="inline-flex items-center justify-center rounded-full bg-card px-6 py-3 text-sm font-medium text-fg hover:opacity-90">
              Get started for free
            </Link>
            <Link href="/contact?topic=coaching" className="rounded-full border border-primary-fg/40 px-6 py-3 text-sm font-medium hover:bg-primary-fg/10">
              Work with Martina
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
