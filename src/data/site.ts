/**
 * ALL WEBSITE CONTENT LIVES HERE — in English (en) and German (de).
 *
 * Edit this file to change what the website (and the chat assistant)
 * shows. It is checked against `schema.ts` when the site builds, so a
 * typo such as a missing translation stops the build with a clear error.
 */
import { siteSchema } from "./schema";

const lavaPizzaLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='%23e63920' d='M50 5c10 20-15 20-15 40 0 12 8 20 15 20s15-8 15-20c0-10-8-12-8-22 8 5 18 20 18 35 0 16-11 30-25 30S25 74 25 58c0-25 17-35 25-53z'/%3E%3C/svg%3E";

export const site = siteSchema.parse({
  person: {
    name: "Emran Azizi",
    email: "emranazizi1002@gmail.com",
    github: "https://github.com/emranaziziwebsite",
    linkedin: "https://www.linkedin.com/in/emran-azizi-5b2409403",
    cv: "/documents/cv.pdf",
    university: "GISMA University of Applied Sciences",
    location: { en: "Berlin, Germany", de: "Berlin, Deutschland" },
    availability: {
      en: "Open to part-time / student job (Werkstudent)",
      de: "Offen für Teilzeit- / Werkstudentenjob",
    },
    about: [
      {
        en: "I am a Software Engineering student at GISMA University of Applied Sciences in Berlin, passionate about software development, artificial intelligence, and creating practical technology solutions.",
        de: "Ich bin Student der Softwaretechnik an der GISMA University of Applied Sciences in Berlin und begeistere mich für Softwareentwicklung, künstliche Intelligenz und die Entwicklung praktischer Technologielösungen.",
      },
      {
        en: "My interests include full-stack web development, Python programming, software engineering, and continuous learning through real-world projects. I enjoy solving problems, collaborating with teams, and developing innovative software solutions.",
        de: "Zu meinen Interessen gehören Full-Stack-Webentwicklung, Python-Programmierung, Softwaretechnik und kontinuierliches Lernen durch praxisnahe Projekte. Ich löse gerne Probleme, arbeite im Team und entwickle innovative Softwarelösungen.",
      },
    ],
    roles: {
      en: ["Web Developer", "Python Developer", "AI Enthusiast", "IT Support"],
      de: ["Webentwickler", "Python-Entwickler", "KI-Enthusiast", "IT-Support"],
    },
    tagline: {
      en: "Software Engineering Student | Future Software Engineer",
      de: "Student der Softwaretechnik | Zukünftiger Software-Ingenieur",
    },
  },

  certificates: [
    {
      emoji: "🎓",
      title: { en: "High School Diploma", de: "Schulabschluss" },
      description: {
        en: "Completed secondary education with focus on science and mathematics.",
        de: "Sekundarschulausbildung mit Schwerpunkt auf Naturwissenschaften und Mathematik abgeschlossen.",
      },
      badge: { en: "Verified Certificate", de: "Geprüftes Zertifikat" },
      href: "/documents/diploma.jpg",
      keywords: ["diploma", "high school", "schulabschluss", "abitur"],
    },
    {
      emoji: "💻",
      title: { en: "JavaScript Certificate – ReDi School", de: "JavaScript-Zertifikat – ReDi School" },
      description: {
        en: "JavaScript programming course at ReDi School of Digital Integration in Berlin.",
        de: "JavaScript-Programmierkurs an der ReDi School of Digital Integration in Berlin.",
      },
      badge: { en: "Verified Certificate", de: "Geprüftes Zertifikat" },
      href: "/documents/redi-javascript.pdf",
      keywords: ["redi"],
    },
    {
      emoji: "🛠",
      title: { en: "CompTIA A+ Certificate", de: "CompTIA A+ Zertifikat" },
      description: {
        en: "Fundamentals of computer hardware, software, and troubleshooting.",
        de: "Grundlagen der Computerhardware, Software und Fehlerbehebung.",
      },
      badge: { en: "IT Certification", de: "IT-Zertifizierung" },
      href: "/documents/computer-a+.pdf",
      keywords: ["a+"],
    },
    {
      emoji: "🌐",
      title: { en: "CompTIA Network+ Certificate", de: "CompTIA Network+ Zertifikat" },
      description: {
        en: "Core knowledge of networking concepts, infrastructure, and IT systems.",
        de: "Grundkenntnisse zu Netzwerkkonzepten, Infrastruktur und IT-Systemen.",
      },
      badge: { en: "IT Certification", de: "IT-Zertifizierung" },
      href: "/documents/computer-n+.pdf",
      keywords: ["network+", "networking", "netzwerk"],
    },
  ],

  languages: [
    { name: { en: "Dari (Native)", de: "Dari (Muttersprache)" }, flag: "flag-af", level: 100 },
    { name: { en: "Pashto B1", de: "Paschtu B1" }, flag: "flag-af", level: 52 },
    { name: { en: "English B2", de: "Englisch B2" }, flag: "circle-flags:us", level: 66 },
    { name: { en: "German B1", de: "Deutsch B1" }, flag: "circle-flags:de", level: 52 },
  ],

  skillGroups: [
    {
      id: "programming",
      emoji: "💻",
      title: { en: "Programming Skills", de: "Programmierkenntnisse" },
      skills: [
        { name: { en: "HTML", de: "HTML" }, icon: "fa6-brands:html5", level: 80 },
        { name: { en: "CSS", de: "CSS" }, icon: "fa6-brands:css3-alt", level: 80 },
        { name: { en: "JavaScript", de: "JavaScript" }, icon: "fa6-brands:square-js", level: 75 },
        { name: { en: "Python", de: "Python" }, icon: "fa6-brands:python", level: 65 },
        { name: { en: "Git & GitHub", de: "Git & GitHub" }, icon: "fa6-brands:github", level: 50 },
        { name: { en: "LaTeX", de: "LaTeX" }, icon: "simple-icons:latex", level: 60 },
        { name: { en: "Claude AI", de: "Claude AI" }, icon: "simple-icons:anthropic", level: 80 },
      ],
    },
    {
      id: "it",
      emoji: "🖥️",
      title: { en: "IT Skills", de: "IT-Kenntnisse" },
      skills: [
        { name: { en: "CompTIA A+", de: "CompTIA A+" }, icon: "fa6-solid:screwdriver-wrench", level: 70 },
        { name: { en: "CompTIA Network+", de: "CompTIA Network+" }, icon: "fa6-solid:network-wired", level: 70 },
        { name: { en: "MS Windows", de: "MS Windows" }, icon: "fa6-brands:windows", level: 92 },
        { name: { en: "macOS", de: "macOS" }, icon: "fa6-brands:apple", level: 50 },
        { name: { en: "Linux", de: "Linux" }, icon: "fa6-brands:linux", level: 50 },
      ],
    },
    {
      id: "soft",
      emoji: "🤝",
      title: { en: "Soft Skills", de: "Soziale Kompetenzen" },
      skills: [
        { name: { en: "Project Management", de: "Projektmanagement" }, emoji: "📋", level: 60 },
        { name: { en: "Team Work", de: "Teamarbeit" }, emoji: "🤝", level: 100 },
        {
          name: { en: "Essay & Report Writing", de: "Verfassen von Aufsätzen & Berichten" },
          emoji: "✍️",
          level: 80,
        },
        { name: { en: "MS Office", de: "MS Office" }, icon: "fa6-brands:microsoft", level: 60 },
        {
          name: { en: "Parcel Loading & Unloading", de: "Paketverladung & Entladung" },
          emoji: "📦",
          level: 60,
        },
        { name: { en: "Kitchen Assistant", de: "Küchenhilfe" }, emoji: "🍽️", level: 75 },
      ],
    },
  ],

  experience: [
    {
      emoji: "🧑‍💻",
      title: { en: "Computer Lab Assistant", de: "Computerlabor-Assistent" },
      badge: { en: "IT Support", de: "IT-Support" },
      description: {
        en: "Helped students with IT and software issues in the computer lab.",
        de: "Unterstützte Studierende bei IT- und Softwareproblemen im Computerlabor.",
      },
      highlights: [
        { en: "System troubleshooting", de: "Systemfehlerbehebung" },
        { en: "Software installation", de: "Softwareinstallation" },
      ],
      keywords: ["lab", "labor", "computerlabor", "it support"],
    },
    {
      emoji: "📦",
      title: { en: "Warehouse & Logistics Worker — DHL", de: "Lager- & Logistikmitarbeiter — DHL" },
      badge: { en: "Logistics", de: "Logistik" },
      description: {
        en: "Loading and unloading parcels and boxes at DHL.",
        de: "Be- und Entladen von Paketen und Kartons bei DHL.",
      },
      highlights: [
        { en: "Loading delivery vehicles", de: "Beladen der Zustellfahrzeuge" },
        { en: "Unloading and sorting shipments", de: "Entladen und Sortieren von Sendungen" },
      ],
      keywords: ["dhl", "warehouse", "logistics", "lager", "logistik", "parcel", "paket", "pakete"],
    },
    {
      emoji: "🍽️",
      title: { en: "Restaurant Worker", de: "Restaurantmitarbeiter" },
      badge: { en: "Customer Service", de: "Kundenservice" },
      description: {
        en: "Customer service and food preparation in a busy restaurant.",
        de: "Kundenservice und Essenszubereitung in einem belebten Restaurant.",
      },
      highlights: [
        { en: "Customer support", de: "Kundenbetreuung" },
        { en: "Food preparation", de: "Essenszubereitung" },
      ],
      keywords: ["restaurant", "customer service", "kundenservice", "food", "essen"],
    },
    {
      emoji: "👨‍🎓",
      title: { en: "Project Collaboration (University)", de: "Projektzusammenarbeit (Universität)" },
      badge: { en: "Academic Project", de: "Akademisches Projekt" },
      description: {
        en: "Group software engineering projects at university.",
        de: "Softwaretechnik-Gruppenprojekte an der Universität.",
      },
      highlights: [
        { en: "Group coordination", de: "Gruppenkoordination" },
        { en: "Documentation writing", de: "Dokumentationserstellung" },
      ],
      keywords: ["group project", "gruppenprojekt", "collaboration", "zusammenarbeit"],
    },
  ],

  projectGroups: [
    {
      id: "client",
      emoji: "👥",
      title: { en: "Freelance & Client Work", de: "Freelance- & Kundenprojekte" },
      projects: [
        {
          name: { en: "Lava Pizza", de: "Lava Pizza" },
          description: {
            en: "Restaurant website for a Berlin pizza shop with a live menu, cart, and online ordering",
            de: "Restaurant-Website für eine Berliner Pizzeria mit Live-Menü, Warenkorb und Online-Bestellung",
          },
          icon: { kind: "image", src: lavaPizzaLogo, alt: { en: "Lava Pizza logo", de: "Lava Pizza Logo" } },
          live: "https://emranaziziwebsite.github.io/lava-Pizza/",
          repo: "https://github.com/emranaziziwebsite/lava-Pizza",
        },
        {
          name: { en: "FEA", de: "FEA" },
          description: {
            en: "Non-profit platform guiding students and refugees to free education in 4 languages",
            de: "Gemeinnützige Plattform, die Studierende und Geflüchtete zu kostenloser Bildung in 4 Sprachen berät",
          },
          icon: {
            kind: "image",
            src: "https://happy-trustcore.github.io/FEA/assets/img/favicon.svg",
            alt: { en: "FEA logo", de: "FEA Logo" },
          },
          live: "https://happy-trustcore.github.io/FEA/",
          repo: "https://github.com/Happy-TrustCore/FEA",
        },
        {
          name: { en: "CodePath Academy", de: "CodePath Academy" },
          description: {
            en: "Interactive coding-learning platform with live lessons, a built-in editor, and progress tracking",
            de: "Interaktive Lernplattform fürs Programmieren mit Live-Lektionen, integriertem Editor und Fortschrittsverfolgung",
          },
          icon: {
            kind: "image",
            src: "https://new-three-tan-91.vercel.app/favicon.ico",
            alt: { en: "CodePath Academy logo", de: "CodePath Academy Logo" },
          },
          live: "https://new-three-tan-91.vercel.app/",
          repo: "https://github.com/Happy-TrustCore/New",
        },
      ],
    },
    {
      id: "personal",
      emoji: "💡",
      title: { en: "Personal & Practice Projects", de: "Persönliche & Übungsprojekte" },
      projects: [
        {
          name: { en: "Scientific Calculator", de: "Scientific Calculator" },
          description: {
            en: "Full-featured scientific calculator with graphing, quadratic, and simultaneous equation solving",
            de: "Wissenschaftlicher Rechner mit Graphen sowie Lösung quadratischer und simultaner Gleichungen",
          },
          icon: { kind: "icon", name: "fa6-solid:calculator" },
          live: "https://pattson22.github.io/scientific-calculator/",
          repo: "https://github.com/Pattson22/scientific-calculator",
        },
        {
          name: { en: "Football Match Predictor", de: "Football Match Predictor" },
          description: {
            en: "Machine-learning web app predicting football outcomes with an XGBoost model across 6 European leagues",
            de: "Machine-Learning-Webanwendung zur Vorhersage von Fußballergebnissen mit einem XGBoost-Modell",
          },
          icon: { kind: "icon", name: "fa6-solid:futbol" },
          repo: "https://github.com/Pattson22/Football-Match-Predictor",
        },
      ],
    },
    {
      id: "academic",
      emoji: "🎓",
      title: { en: "Academic Projects", de: "Akademische Projekte" },
      projects: [
        {
          name: { en: "Technology Research", de: "Technologie-Forschung" },
          description: {
            en: "Documentation covering technology research topics, trends, and key findings",
            de: "Ausführliche Dokumentation zu aktuellen Themen, Trends und Ergebnissen der Technologieforschung",
          },
          icon: { kind: "icon", name: "fa6-solid:microchip" },
          live: "/projects/technology-research.pdf",
        },
        {
          name: { en: "Blockchain Research", de: "Blockchain-Forschung" },
          description: {
            en: "Academic research and presentation exploring blockchain technology and its real-world applications",
            de: "Akademische Forschung und Präsentation zur Blockchain-Technologie und ihren praktischen Anwendungen",
          },
          icon: { kind: "icon", name: "fa6-solid:link" },
          live: "/projects/blockchain.pdf",
        },
        {
          name: { en: "Portfolio Website", de: "Portfolio-Website" },
          description: {
            en: "Development project designing and building a personal portfolio website from scratch",
            de: "Entwicklungsprojekt zur eigenständigen Umsetzung einer persönlichen Portfolio-Website",
          },
          icon: { kind: "icon", name: "fa6-solid:globe" },
          live: "/projects/portfolio-website.pdf",
        },
        {
          name: { en: "Project Management", de: "Projektmanagement" },
          description: {
            en: "Academic project applying project management principles, planning, and execution",
            de: "Akademisches Projekt zur Anwendung von Prinzipien, Planung und Umsetzung im Projektmanagement",
          },
          icon: { kind: "icon", name: "fa6-solid:diagram-project" },
          live: "/projects/project-management.pdf",
        },
      ],
    },
  ],
});
