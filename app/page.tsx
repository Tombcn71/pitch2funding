import Link from "next/link"
import { ArrowRight, Bell, Check, GraduationCap, Play, Rocket, TrendingUp } from "lucide-react"
import { coach } from "@/lib/coach"
import { demoInvestor } from "@/lib/investor"
import { RecentStartups } from "@/components/recent-startups"


const steps = [
  { title: "Build", text: "Turn your idea into a clear pitch with AI and rehearse it until it's sharp." },
  { title: "Coach", text: "A coach gives feedback on every part and decides when the pitch is ready." },
  { title: "Match", text: "Investors whose sector, region and stage match get a notification. No events, no fixed dates." },
  { title: "Meet", text: "The investor watches and requests an intro. Both sides agree before contact details are shared." },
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
            href="/investors"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium text-muted transition-colors hover:text-fg"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> New: investors get notified when a startup is ready
            <ArrowRight className="h-3 w-3" />
          </Link>
          <h1 className="mx-auto mt-6 max-w-4xl text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-7xl">
            From first idea to investor meeting.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">
            The pitch-to-funding platform. Startups build their pitch and get it coached — investors only receive pitches
            that are ready, matched to what they invest in.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="btn-primary rounded-full px-6 py-3">
              Build your pitch — free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/investors" className="btn-secondary rounded-full bg-bg px-6 py-3">
              I&apos;m an investor
            </Link>
          </div>
        </div>

        {/* Productvoorbeeld */}
        <div className="relative mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <div className="rounded-2xl border border-line bg-subtle p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] sm:p-3">
            <div className="grid gap-2 rounded-xl sm:gap-3 md:grid-cols-[1.25fr_1fr]">
              {/* Pitch + teleprompter */}
              <div className="rounded-xl border border-line bg-bg p-5 text-left sm:p-6">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logos/greenroute.svg" alt="" className="h-10 w-10 rounded-lg" />
                  <div>
                    <p className="font-semibold">GreenRoute</p>
                    <p className="text-xs text-muted">Logistics · Spain · Seed</p>
                  </div>
                  <span className="ml-auto rounded-full bg-fg px-2.5 py-0.5 text-xs font-medium text-bg">Investment ready</span>
                </div>
                <div className="mt-6 flex items-end justify-between">
                  <p className="text-4xl font-semibold tabular-nums tracking-tight">2:47</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-fg text-bg">
                    <Play className="ml-0.5 h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-subtle">
                  <div className="h-full w-[38%] bg-fg" />
                </div>
                <p className="mt-5 text-xs font-medium uppercase tracking-widest text-muted">Opening — the hook</p>
                <p className="mt-1 text-lg leading-snug">
                  Imagine a shop owner losing a customer because delivery costs €9…
                </p>
                <p className="mt-2 text-lg leading-snug text-muted/60">That is the reality for 180,000 shops in Spain.</p>
              </div>

              <div className="grid gap-2 sm:gap-3">
                {/* Coach-feedback */}
                <div className="rounded-xl border border-line bg-bg p-5 text-left">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coach.photo} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <p className="text-sm">
                      <span className="font-medium">{coach.firstName}</span> <span className="text-muted">left feedback</span>
                    </p>
                  </div>
                  <p className="mt-3 border-l-2 border-fg pl-3 text-sm leading-relaxed">
                    Strong number — now start with one person. Make us feel it.
                  </p>
                </div>
                {/* Melding investeerder */}
                <div className="rounded-xl border border-line bg-bg p-5 text-left">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted">
                    <Bell className="h-3.5 w-3.5" /> Notification
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logos/greenroute.svg" alt="" className="h-9 w-9 rounded-lg" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">New startup: GreenRoute</p>
                      <p className="text-xs text-muted">Matches your interests · just now</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={demoInvestor.photo} alt="" className="h-6 w-6 rounded-full object-cover" />
                      <span className="text-xs text-muted">{demoInvestor.name} requested an intro</span>
                    </div>
                    <Check className="h-4 w-4 text-success" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <RecentStartups />
        </div>
      </section>

      {/* Bento: drie doelgroepen */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
          <p className="text-sm font-medium text-muted">One platform, three sides</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Everyone gets something out of it.
          </h2>

          <div className="mt-12 grid gap-3 md:grid-cols-6">
            {/* Startups — groot */}
            <div className="flex flex-col justify-between rounded-2xl border border-line p-7 md:col-span-4 md:row-span-2">
              <div>
                <Rocket className="h-6 w-6" />
                <p className="mt-6 text-xs font-medium uppercase tracking-widest text-muted">For startups</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">Build a pitch investors actually watch.</h3>
                <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                  {[
                    "Build your pitch with AI in minutes",
                    "Practise with the teleprompter",
                    "Request training and get feedback from a coach",
                    "Get seen automatically by investors who match",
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
                        <div className="h-full bg-fg" style={{ width: `${m.pct}%` }} />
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

            {/* Coaches */}
            <Link href="/coach" className="group rounded-2xl border border-line p-6 transition-colors hover:border-fg md:col-span-2">
              <GraduationCap className="h-6 w-6" />
              <p className="mt-5 text-xs font-medium uppercase tracking-widest text-muted">For coaches</p>
              <h3 className="mt-2 font-semibold">Guide startups to investor-ready.</h3>
              <p className="mt-2 text-sm text-muted">Feedback on every part, training requests, and you decide when a pitch is ready.</p>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium">
                Coach dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            {/* Investeerders — omgekeerd */}
            <Link href="/investors" className="group rounded-2xl bg-fg p-6 text-bg md:col-span-2">
              <TrendingUp className="h-6 w-6" />
              <p className="mt-5 text-xs font-medium uppercase tracking-widest opacity-60">For investors</p>
              <h3 className="mt-2 font-semibold">Coached deal flow, matched to you.</h3>
              <p className="mt-2 text-sm opacity-70">A notification when a matching startup is ready. Watch when it suits you.</p>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium">
                See the deal flow <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Hoe het werkt */}
      <section className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="bg-bg p-6">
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

      {/* Afsluiter */}
      <section className="px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-fg px-6 py-14 text-center text-bg sm:px-12 sm:py-20">
          <p className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            A pitch only reaches investors once a coach says it&apos;s ready.
          </p>
          <p className="mx-auto mt-5 max-w-xl opacity-70">So every pitch an investor sees is worth their time.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/pitch" className="inline-flex items-center justify-center rounded-full bg-bg px-6 py-3 text-sm font-medium text-fg hover:opacity-90">
              Build your pitch — free
            </Link>
            <Link href="/space" className="rounded-full border border-bg/30 px-6 py-3 text-sm font-medium hover:bg-bg/10">
              Request training
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
