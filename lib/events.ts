/** Pitch-events in de agenda (prototype: verzonnen voorbeelden, data relatief aan vandaag). */
export type PitchEvent = {
  id: string
  title: string
  city: string
  venue: string
  type: "Competition" | "Demo day" | "Investor evening" | "Workshop" | "Masterclass"
  organizer: string
  description: string
  inDays: number
  time: string
  online?: boolean
  byCoach?: boolean // georganiseerd door / met Martina
}

export const events: PitchEvent[] = [
  { id: "e1", title: "Madrid Startup Pitch Night", city: "Madrid", venue: "Matadero", type: "Investor evening", organizer: "Madrid Founders Club", description: "Ten seed-stage startups pitch to a room of angels and VCs, followed by drinks.", inDays: 6, time: "19:00" },
  { id: "e2", title: "Pitch your pitch — workshop", city: "Valencia", venue: "Las Naves", type: "Workshop", organizer: "Martina Guzman", description: "Hands-on half-day workshop: build and rehearse your pitch in small groups.", inDays: 9, time: "10:00", byCoach: true },
  { id: "e3", title: "Barcelona Tech Demo Day", city: "Barcelona", venue: "Pier01", type: "Demo day", organizer: "Mediterranean Accelerator", description: "Graduation day of the autumn cohort: 12 startups on stage.", inDays: 13, time: "16:00" },
  { id: "e4", title: "Bilbao Industry 4.0 Pitch Contest", city: "Bilbao", venue: "BEC", type: "Competition", organizer: "Basque Innovation Hub", description: "Industrial and deep-tech startups compete for a €25k prize and pilot projects.", inDays: 17, time: "11:00" },
  { id: "e5", title: "Online masterclass: the perfect opening", city: "Online", venue: "Zoom", type: "Masterclass", organizer: "Martina Guzman", description: "45 minutes on the first 30 seconds of your pitch. In Spanish, open to Latin America.", inDays: 20, time: "18:00", online: true, byCoach: true },
  { id: "e6", title: "Sevilla Agrifood Pitch Day", city: "Sevilla", venue: "Cartuja", type: "Competition", organizer: "Andalucía AgriTech", description: "Agrifood and agritech startups pitch to corporates and investors from the south.", inDays: 24, time: "10:30" },
  { id: "e7", title: "Málaga Founders & Funders", city: "Málaga", venue: "Polo de Contenidos Digitales", type: "Investor evening", organizer: "Costa Angels", description: "Speed-pitching: 5 minutes per investor table, 8 tables per evening.", inDays: 29, time: "18:30" },
  { id: "e8", title: "Zaragoza Logistics Challenge", city: "Zaragoza", venue: "Etopia", type: "Competition", organizer: "Ebro Logistics Network", description: "Logistics and mobility startups pitch solutions to regional logistics companies.", inDays: 34, time: "09:30" },
  { id: "e9", title: "Palma Blue Economy Demo Day", city: "Palma", venue: "ParcBit", type: "Demo day", organizer: "Balearic Ocean Lab", description: "Startups working on oceans, tourism and sustainability present their progress.", inDays: 40, time: "17:00" },
  { id: "e10", title: "Granada University Spin-off Pitch", city: "Granada", venue: "Parque Tecnológico de la Salud", type: "Competition", organizer: "Granada Science Ventures", description: "Research spin-offs pitch to investors and the university's tech-transfer office.", inDays: 46, time: "12:00" },
  { id: "e11", title: "Keynote: pitching to investors", city: "Madrid", venue: "IE Tower", type: "Masterclass", organizer: "Martina Guzman", description: "Keynote by Martina for founders preparing their first investor round.", inDays: 52, time: "19:30", byCoach: true },
  { id: "e12", title: "A Coruña Fashion & Retail Tech Pitch", city: "A Coruña", venue: "Palexco", type: "Competition", organizer: "Galicia Retail Lab", description: "Retail and fashion-tech startups pitch to brands from the region.", inDays: 58, time: "11:00" },
  { id: "e13", title: "San Sebastián Food Tech Night", city: "San Sebastián", venue: "Basque Culinary Center", type: "Investor evening", organizer: "Gastro Ventures", description: "Food-tech pitches paired with a tasting menu. 6 startups, 40 investors.", inDays: 65, time: "20:00" },
  { id: "e14", title: "Alicante Digital Demo Day", city: "Alicante", venue: "Distrito Digital", type: "Demo day", organizer: "Levante Startups", description: "Demo day of the spring programme: SaaS, gaming and digital health.", inDays: 72, time: "16:30" },
  { id: "e15", title: "Valladolid Rural Innovation Pitch", city: "Valladolid", venue: "Cúpula del Milenio", type: "Competition", organizer: "Castilla Innova", description: "Startups bringing technology to rural Spain compete for funding and mentoring.", inDays: 80, time: "10:00" },
]

export const eventDate = (e: PitchEvent) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + e.inDays)
  return d
}
