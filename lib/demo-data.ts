import type { Pitch } from "./store"
import { demoScript } from "./demo-script"

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

type Seed = Omit<Pitch, "versions" | "createdAt" | "updatedAt"> & { age: number; withScript: boolean }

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
    introRequests: [],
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
    country: "Colombia",
    sector: "AgriTech",
    title: "AgroData — pre-seed",
    status: "in_review",
    pitchDate: inDays(20),
    age: 1,
    withScript: true,
    introRequests: [],
    canvas: {
      problem: "Small coffee farmers in Colombia lose up to 25% of their harvest to plant disease they detect too late.",
      solution: "A WhatsApp bot: farmers send a photo of a leaf and get a diagnosis and treatment advice in 30 seconds.",
      uniqueness: "Works on any phone via WhatsApp, offline-first, trained on 400,000 local leaf photos.",
      market: "540,000 coffee farms in Colombia, 12 million small farmers in Latin America.",
      traction: "6,200 farmers using it, partnership with two cooperatives, 41% weekly active.",
      business: "Cooperatives pay €1.20 per farmer per month; input suppliers pay for targeted offers.",
      team: "Camila (agronomist, PhD), Andrés (ML engineer, ex-Rappi).",
      ask: "€400k to expand to Peru and Central America.",
    },
    feedback: [],
  },
  {
    id: "saludya",
    mine: false,
    company: "SaludYa",
    founder: "Diego Hernández",
    country: "Mexico",
    sector: "HealthTech",
    title: "SaludYa — seed",
    status: "investment_ready",
    pitchDate: inDays(5),
    age: 14,
    withScript: true,
    introRequests: ["Seaside Ventures"],
    canvas: {
      problem: "In Mexico, 50 million people have no affordable access to a doctor; a private consult costs a day's wage.",
      solution: "Video consults with licensed doctors for €4, plus prescriptions delivered by partner pharmacies.",
      uniqueness: "Pharmacies pay us for referrals, so the consult can stay cheap. Doctors work flexible shifts from home.",
      market: "€6B outpatient care market in Mexico; similar gap in Colombia and Peru.",
      traction: "38,000 consults, 4.8 rating, 31% of patients come back within 3 months, profitable per consult.",
      business: "€4 per consult plus 8% referral fee on prescriptions.",
      team: "Diego (MD, ex-Doctoralia), María (CTO, built two health apps), 120 doctors in the network.",
      ask: "€1.5M to reach 1 million consults per year.",
    },
    feedback: [
      {
        id: "f4",
        section: "general",
        body: "Excellent — clear hook, strong traction, crisp ask. Ready for investors.",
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
    country: "Chile",
    sector: "FinTech",
    title: "PagoFácil — seed",
    status: "investment_ready",
    pitchDate: null,
    age: 21,
    withScript: true,
    introRequests: [],
    canvas: {
      problem: "Street vendors and market stalls in Chile lose sales because 70% of customers no longer carry cash.",
      solution: "Accept card and QR payments with just a phone — no terminal, no contract, money on your account the same day.",
      uniqueness: "Onboarding in 3 minutes with only an ID; fees 40% lower than terminal providers.",
      market: "1.1 million micro-merchants in Chile, 30 million across the Andean region.",
      traction: "24,000 active merchants, €3.1M processed per month, 18% month-over-month growth.",
      business: "1.9% per transaction; working-capital loans based on sales data.",
      team: "Valentina (ex-Mercado Pago), Tomás (payments infrastructure), team of 14.",
      ask: "€2M to launch in Peru and our lending product.",
    },
    feedback: [],
  },
  {
    id: "lingolabs",
    mine: false,
    company: "Lingo Labs",
    founder: "Lucía Martín",
    country: "Spain",
    sector: "EdTech",
    title: "Lingo Labs — first draft",
    status: "draft",
    pitchDate: null,
    age: 3,
    withScript: false,
    introRequests: [],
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
  greenroute: { stage: "Seed", applause: 12 },
  agrodata: { stage: "Pre-seed", public: true, applause: 22, tagline: "Plant-disease diagnosis for coffee farmers, via WhatsApp" },
  saludya: {
    stage: "Seed",
    public: true,
    applause: 48,
    tagline: "€4 video consults with licensed doctors across Mexico",
    readyAt: daysAgo(3),
    events: [
      { type: "view", investor: "Seaside Ventures", at: daysAgo(2) },
      { type: "intro", investor: "Seaside Ventures", at: daysAgo(2) },
    ],
  },
  pagofacil: { stage: "Seed", public: true, applause: 31, tagline: "Card and QR payments for street vendors — just a phone", readyAt: daysAgo(10), events: [{ type: "view", investor: "Andes Capital", at: daysAgo(8) }] },
  lingolabs: { stage: "Pre-seed", public: true, applause: 9, tagline: "A WhatsApp language coach for migrants, focused on work" },
}

export function seedPitches(): Pitch[] {
  return seeds.map(({ age, withScript, ...p }) => ({
    ...p,
    ...extra[p.id],
    versions: withScript
      ? [{ id: `${p.id}-v1`, script: demoScript(p.canvas), source: "ai" as const, createdAt: daysAgo(age) }]
      : [],
    createdAt: daysAgo(age),
    updatedAt: daysAgo(Math.max(0, age - 2)),
  }))
}
