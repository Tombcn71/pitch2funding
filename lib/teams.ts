import type { TeamMember } from "./types"

/** Teams van de demo-startups (eigen startup: team uit het profiel). */
export const demoTeams: Record<string, TeamMember[]> = {
  greenroute: [
    { name: "Ana García", role: "CEO & co-founder · ex-Glovo operations", photo: "/team/greenroute-1.jpg" },
    { name: "Javier Moreno", role: "CTO & co-founder · 10 years logistics software", photo: "/team/greenroute-2.jpg" },
    { name: "Lucía Fernández", role: "Head of Operations · runs our 18 riders", photo: "/team/greenroute-3.jpg" },
    { name: "Marc Puig", role: "Head of Growth · onboards the shops", photo: "/team/greenroute-4.jpg" },
  ],
  agrodata: [
    { name: "Camila Restrepo", role: "CEO & co-founder · agronomist, PhD", photo: "/team/agrodata-1.jpg" },
    { name: "Andrés Gómez", role: "CTO & co-founder · ML engineer, ex-Glovo", photo: "/team/agrodata-2.jpg" },
    { name: "Juliana Ortiz", role: "Partnerships · works with the cooperatives", photo: "/team/agrodata-3.jpg" },
  ],
  saludya: [
    { name: "Diego Hernández", role: "CEO & co-founder · MD, ex-Doctoralia", photo: "/team/saludya-1.jpg" },
    { name: "María López", role: "CTO & co-founder · built two health apps", photo: "/team/saludya-2.jpg" },
    { name: "Sofía Ramírez", role: "Head of Medical Operations · 120 doctors", photo: "/team/saludya-3.jpg" },
  ],
  pagofacil: [
    { name: "Valentina Rojas", role: "CEO & co-founder · ex-BBVA payments", photo: "/team/pagofacil-1.jpg" },
    { name: "Tomás Muñoz", role: "CTO & co-founder · payments infrastructure", photo: "/team/pagofacil-2.jpg" },
    { name: "Ignacio Vera", role: "Head of Growth · 24,000 merchants", photo: "/team/pagofacil-3.jpg" },
    { name: "Catalina Soto", role: "Head of Risk · lending product", photo: "/team/pagofacil-4.jpg" },
  ],
  lingolabs: [
    { name: "Lucía Martín", role: "Founder · former language teacher", photo: "/team/lingolabs-1.jpg" },
    { name: "Omar Benali", role: "Co-founder · product & AI", photo: "/team/lingolabs-2.jpg" },
  ],
}
