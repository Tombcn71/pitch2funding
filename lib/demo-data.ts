import type { Pitch, TrainingRequest } from "./types"
import { demoScript } from "./demo-script"
import { toCanvas } from "./pitch-canvas"

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

/** `hook`: eigen opening voor het voorbeeldscript (anders een standaardzin). */
/** De voorbeeldstartups zijn geschreven met de oude acht vakken; ze worden bij het laden naar het nieuwe canvas omgezet. */
type OldCanvas = { problem: string; solution: string; uniqueness: string; market: string; traction: string; business: string; team: string; ask: string }
type Seed = Omit<Pitch, "versions" | "createdAt" | "updatedAt" | "canvas"> & { canvas: OldCanvas; age: number; withScript: boolean; hook?: string }

const seeds: Seed[] = [
  {
    id: "greenroute",
    mine: true,
    company: "GreenRoute",
    founder: "Ana García",
    country: "Spain",
    sector: "Logistics",
    title: "GreenRoute — seed round",
    status: "feedback",
    pitchDate: inDays(12),
    age: 6,
    withScript: true,
    city: "Valencia",
    hook: "Meet Carmen. She runs a small flower shop in Valencia. Last week she lost a customer — because delivering one bouquet would have cost her €9.",
    canvas: {
      problem:
        "Last-mile delivery causes 30% of urban traffic emissions in Spanish cities, and small shops pay up to €9 per delivery.",
      solution:
        "A shared network of electric cargo bikes and neighbourhood micro-hubs. Shops book a delivery in two clicks; our software bundles routes.",
      uniqueness: "We share capacity between shops — no single shop needs its own fleet. Route bundling cuts cost per delivery by 60%.",
      market: "180,000 independent shops in Spain's ten largest cities; €1.2B last-mile spend per year.",
      traction: "Live in Valencia: 140 shops, 9,000 deliveries per month, growing 22% month over month.",
      business: "€3.50 per delivery plus a €29/month subscription for shops with more than 50 deliveries.",
      team: "Ana (ex-Glovo operations), Javier (logistics software, 10 years), and 18 riders.",
      ask: "We are raising €750k to launch in Madrid and Barcelona within 9 months.",
    },
    feedback: [
      {
        id: "f1",
        section: "problem",
        body: "Strong number, but start with one person: the shop owner who loses a customer because delivery costs €9. Make us feel it.",
        author: "Martina Guzman",
        createdAt: daysAgo(2),
      },
      {
        id: "f2",
        section: "ask",
        body: "Good. Add what the €750k achieves in numbers — e.g. '1,000 shops and break-even by Q4'.",
        author: "Martina Guzman",
        createdAt: daysAgo(2),
      },
      {
        id: "f3",
        section: "general",
        body: "Very solid structure. Work on the opening hook and practise until you are at 2:50 — you are at 3:20 now.",
        author: "Martina Guzman",
        createdAt: daysAgo(2),
      },
    ],
  },
  {
    id: "agrodata",
    mine: false,
    company: "AgroData",
    founder: "Camila Restrepo",
    country: "Spain",
    city: "Córdoba",
    sector: "AgriTech",
    title: "AgroData — pre-seed",
    status: "in_review",
    pitchDate: inDays(20),
    age: 1,
    withScript: true,
    canvas: {
      problem: "Small olive farmers in Andalucía lose up to 20% of their harvest to leaf disease they detect too late.",
      solution: "A WhatsApp bot: farmers send a photo of a leaf and get a diagnosis and treatment advice in 30 seconds.",
      uniqueness: "Works on any phone via WhatsApp, offline-first, trained on 400,000 local leaf photos.",
      market: "250,000 olive farms in Spain, millions of small farmers across southern Europe.",
      traction: "3,100 farmers using it, partnership with two cooperatives in Jaén, 41% weekly active.",
      business: "Cooperatives pay €1.20 per farmer per month; input suppliers pay for targeted offers.",
      team: "Camila (agronomist, PhD), Andrés (ML engineer, ex-Glovo).",
      ask: "€400k to expand to Portugal and Italy.",
    },
    feedback: [],
  },
  {
    id: "saludya",
    mine: false,
    company: "SaludYa",
    founder: "Diego Hernández",
    country: "Spain",
    city: "Madrid",
    sector: "HealthTech",
    title: "SaludYa — seed",
    status: "investment_ready",
    pitchDate: inDays(5),
    age: 14,
    withScript: true,
    canvas: {
      problem: "In rural Spain, patients wait weeks for a GP appointment and often drive over an hour to see a doctor.",
      solution: "Video consults with licensed doctors within the hour, plus prescriptions delivered by partner pharmacies.",
      uniqueness: "Pharmacies pay us for referrals, so the consult can stay cheap. Doctors work flexible shifts from home.",
      market: "€8B private outpatient care market in Spain; similar gaps in Portugal and Italy.",
      traction: "38,000 consults, 4.8 rating, 31% of patients come back within 3 months, profitable per consult.",
      business: "€15 per consult plus 8% referral fee on prescriptions.",
      team: "Diego (MD, ex-Doctoralia), María (CTO, built two health apps), 120 doctors in the network.",
      ask: "€1.5M to reach 1 million consults per year.",
    },
    feedback: [
      {
        id: "f4",
        section: "general",
        body: "Excellent — clear hook, strong traction, crisp ask. Ready to apply.",
        author: "Martina Guzman",
        createdAt: daysAgo(3),
      },
    ],
  },
  {
    id: "pagofacil",
    mine: false,
    company: "PagoFácil",
    founder: "Valentina Rojas",
    country: "Spain",
    city: "Barcelona",
    sector: "FinTech",
    title: "PagoFácil — seed",
    status: "investment_ready",
    pitchDate: null,
    age: 21,
    withScript: true,
    canvas: {
      problem: "Market stalls and street vendors in Spain lose sales because more and more customers no longer carry cash.",
      solution: "Accept card and QR payments with just a phone — no terminal, no contract, money on your account the same day.",
      uniqueness: "Onboarding in 3 minutes with only an ID; fees 40% lower than terminal providers.",
      market: "Over 1 million micro-merchants in Spain, many more across southern Europe.",
      traction: "24,000 active merchants, €3.1M processed per month, 18% month-over-month growth.",
      business: "1.9% per transaction; working-capital loans based on sales data.",
      team: "Valentina (ex-BBVA payments), Tomás (payments infrastructure), team of 14.",
      ask: "€2M to launch in Portugal and our lending product.",
    },
    feedback: [],
  },
  {
    id: "lingolabs",
    mine: false,
    company: "Lingo Labs",
    founder: "Lucía Martín",
    country: "Spain",
    city: "Málaga",
    sector: "EdTech",
    title: "Lingo Labs — first draft",
    status: "draft",
    pitchDate: null,
    age: 3,
    withScript: false,
    canvas: {
      problem: "Migrants in Spain wait months for language classes, which delays work and integration.",
      solution: "An AI language coach on WhatsApp focused on work situations: job interviews, the doctor, the town hall.",
      uniqueness: "Practical, job-focused dialogues instead of grammar; works in 12 source languages.",
      market: "",
      traction: "",
      business: "",
      team: "",
      ask: "",
    },
    feedback: [],
  },
]

const extra: Record<string, Partial<Pitch>> = {
  greenroute: {
    stage: "Seed",
    applause: 12,
    public: true,
    tagline: "Shared, electric last-mile delivery for local shops",
    invites: [
      {
        id: "inv-levante",
        programme: "Levante Startups",
        from: "Javier Soler",
        title: "Alicante Digital Demo Day",
        date: inDays(72),
        city: "Alicante",
        message: "We liked your pitch — would you like to pitch at our spring demo day?",
        at: daysAgo(1),
      },
    ],
  },
  agrodata: { stage: "Pre-seed", public: true, applause: 22, tagline: "Plant-disease diagnosis for coffee farmers, via WhatsApp" },
  saludya: {
    stage: "Seed",
    public: true,
    applause: 48,
    tagline: "Video consults with a doctor within the hour, for rural Spain",
    readyAt: daysAgo(3),
  },
  pagofacil: { stage: "Seed", public: true, applause: 31, tagline: "Card and QR payments for street vendors — just a phone", readyAt: daysAgo(10) },
  lingolabs: { stage: "Pre-seed", public: true, applause: 9, tagline: "A WhatsApp language coach for migrants, focused on work" },
}

export function seedPitches(): Pitch[] {
  return seeds.map(({ age, withScript, hook, canvas: old, ...p }) => {
    const canvas = { ...toCanvas(old), oneliner: extra[p.id]?.tagline ?? "", cta: "Talk to us after this pitch, and help us bring it to your city." }
    return {
    ...p,
    canvas,
    ...extra[p.id],
    versions: withScript
      ? [{ id: `${p.id}-v1`, script: demoScript(canvas, hook), source: "ai" as const, createdAt: daysAgo(age) }]
      : [],
    createdAt: daysAgo(age),
    updatedAt: daysAgo(Math.max(0, age - 2)),
  }
  })
}

/** Voorbeeld-trainingsaanvragen (voor het coach-dashboard). */
export function seedTrainings(): TrainingRequest[] {
  return [
    {
      id: "t-agrodata",
      mine: false,
      company: "AgroData",
      pitchId: "agrodata",
      type: "coaching",
      format: "online",
      date: inDays(4),
      slot: "evening",
      message: "We pitch at an accelerator in Sevilla soon. Can we work on the opening and the ask?",
      status: "requested",
      createdAt: daysAgo(1),
    },
    {
      id: "t-pagofacil",
      mine: false,
      company: "PagoFácil",
      pitchId: "pagofacil",
      type: "workshop",
      format: "online",
      date: inDays(9),
      slot: "afternoon",
      message: "Workshop for our 6 founders and sales leads.",
      status: "confirmed",
      createdAt: daysAgo(6),
      confirmedAt: daysAgo(5),
    },
  ]
}
