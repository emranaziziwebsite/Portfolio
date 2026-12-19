/**
 * Website assistant — answer engine.
 *
 * Understands questions in English or German about the portfolio and
 * answers from `src/data/site.ts`, in the language of the page. It runs
 * entirely in the browser (no server, no API key).
 */
import type { Certificate, Experience, Project, Site, Skill } from "@/data/schema";
import type { Lang } from "@/i18n/ui";

/** A reply is a list of blocks the chat window renders. */
export type Block =
  | { type: "text"; text: string; muted?: boolean }
  | { type: "list"; items: Inline[][] }
  | { type: "links"; links: LinkItem[] };

export type Inline = { type: "text"; text: string; bold?: boolean } | LinkItem;

export interface LinkItem {
  type: "link";
  label: string;
  href: string;
}

export type Reply = Block[];

type Intent =
  | "greet"
  | "thanks"
  | "cv"
  | "contact"
  | "availability"
  | "location"
  | "certificates"
  | "languages"
  | "experience"
  | "projects"
  | "skills"
  | "about";

const INTENT_WORDS: Record<Intent, string[]> = {
  greet: ["hi", "hello", "hey", "hallo", "moin", "servus", "guten tag", "good morning", "salam"],
  thanks: ["thanks", "thank you", "thx", "danke", "dankeschön", "vielen dank"],
  cv: ["cv", "resume", "résumé", "lebenslauf"],
  contact: [
    "contact",
    "email",
    "e-mail",
    "mail",
    "reach",
    "linkedin",
    "github",
    "phone",
    "kontakt",
    "erreichen",
    "schreiben",
    "kontaktieren",
  ],
  availability: [
    "available",
    "availability",
    "werkstudent",
    "part-time",
    "part time",
    "internship",
    "hire",
    "hiring",
    "open to",
    "verfügbar",
    "teilzeit",
    "praktikum",
    "einstellen",
    "student job",
    "studentenjob",
  ],
  location: ["where", "location", "live", "lives", "city", "berlin", "wo", "wohnt", "stadt", "lebt"],
  certificates: [
    "certificate",
    "certificates",
    "certification",
    "certifications",
    "certified",
    "diploma",
    "education",
    "school",
    "degree",
    "zertifikat",
    "zertifikate",
    "ausbildung",
    "abschluss",
    "schule",
    "bildung",
  ],
  languages: [
    "language",
    "languages",
    "speak",
    "speaks",
    "english",
    "german",
    "dari",
    "pashto",
    "paschtu",
    "sprache",
    "sprachen",
    "spricht",
    "deutsch",
    "englisch",
  ],
  experience: [
    "experience",
    "work",
    "worked",
    "working",
    "jobs",
    "job",
    "employment",
    "career",
    "erfahrung",
    "arbeit",
    "arbeitet",
    "gearbeitet",
    "beruf",
    "berufserfahrung",
    "tätig",
  ],
  projects: [
    "project",
    "projects",
    "portfolio",
    "built",
    "build",
    "made",
    "created",
    "apps",
    "projekt",
    "projekte",
    "gebaut",
    "erstellt",
    "entwickelt",
  ],
  skills: [
    "skill",
    "skills",
    "know",
    "knows",
    "can he",
    "technologies",
    "technology",
    "tech",
    "stack",
    "programming",
    "coding",
    "code",
    "tools",
    "fähigkeit",
    "fähigkeiten",
    "kenntnisse",
    "kann",
    "programmieren",
    "technologien",
  ],
  about: [
    "who",
    "about",
    "yourself",
    "himself",
    "introduce",
    "tell me",
    "study",
    "studies",
    "studying",
    "university",
    "uni",
    "gisma",
    "background",
    "wer",
    "über",
    "studium",
    "studiert",
    "universität",
    "hochschule",
    "erzähl",
  ],
};

/** Order used to break ties between topics. */
const INTENT_PRIORITY: Intent[] = [
  "cv",
  "contact",
  "availability",
  "certificates",
  "languages",
  "experience",
  "projects",
  "skills",
  "location",
  "about",
  "thanks",
  "greet",
];

/** Words too generic to identify one specific project, skill or certificate. */
const STOP_WORDS = new Set([
  "and",
  "und",
  "the",
  "der",
  "die",
  "das",
  "von",
  "with",
  "from",
  "project",
  "projects",
  "projekt",
  "research",
  "forschung",
  "website",
  "management",
  "academy",
  "certificate",
  "zertifikat",
  "course",
  "kurs",
  "school",
  "work",
  "team",
  "technology",
  "technologie",
  "technologies",
  "portfolio",
  "computer",
  "skills",
  "assistant",
  "assistent",
  "worker",
  "mitarbeiter",
]);

/* ---------- text helpers ---------- */

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9äöü+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word match, so "fea" does not match "feature". */
export function hasWord(query: string, word: string): boolean {
  const w = normalize(word);
  if (!w) return false;
  return new RegExp(`(^|[^a-z0-9äöü])${escapeRegExp(w)}([^a-z0-9äöü]|$)`).test(query);
}

/** Distinctive words of a title, e.g. "Lava Pizza" → ["lava", "pizza"]. */
function distinctiveWords(title: string): string[] {
  return normalize(title)
    .split(/[\s()–—\-/,&]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

/* ---------- answer builders ---------- */

const text = (value: string, muted = false): Block => ({ type: "text", text: value, muted });
const bold = (value: string): Inline => ({ type: "text", text: value, bold: true });
const plain = (value: string): Inline => ({ type: "text", text: value });
const link = (label: string, href: string): LinkItem => ({ type: "link", label, href });

function levelWord(level: number, lang: Lang): string {
  const words =
    lang === "de"
      ? (["sehr gut", "gut", "solide", "Grundkenntnisse"] as const)
      : (["very strong", "strong", "solid", "basic"] as const);
  if (level >= 90) return words[0];
  if (level >= 75) return words[1];
  if (level >= 55) return words[2];
  return words[3];
}

export interface AssistantContext {
  site: Site;
  lang: Lang;
  /** Turns a site path like "/documents/cv.pdf" into a full link. */
  resolveHref: (path: string) => string;
}

export function greeting({ site, lang }: AssistantContext): Reply {
  const name = site.person.name;
  return [
    text(
      lang === "de"
        ? `Hallo! 👋 Ich bin der Assistent von ${name}. Frag mich gerne nach seinen Fähigkeiten, seiner Erfahrung, seinen Projekten, Zertifikaten oder wie du ihn erreichen kannst.`
        : `Hi! 👋 I'm ${name}'s assistant. Ask me anything about his skills, experience, projects, certificates, or how to get in touch.`,
    ),
  ];
}

function fallback({ lang }: AssistantContext): Reply {
  return lang === "de"
    ? [
        text("Dazu habe ich leider keine Information auf dieser Website. 🤔"),
        text(
          "Du kannst mich nach Fähigkeiten, Erfahrung, Projekten, Zertifikaten, Sprachen, Lebenslauf oder Kontakt fragen – oder Emran direkt über das Kontaktformular schreiben.",
        ),
      ]
    : [
        text("Sorry, I don't have information about that on this website. 🤔"),
        text(
          "You can ask me about his skills, experience, projects, certificates, languages, CV or contact details – or message Emran directly using the contact form.",
        ),
      ];
}

const answers: Record<Intent, (ctx: AssistantContext) => Reply> = {
  greet: greeting,

  thanks: ({ lang }) => [
    text(
      lang === "de"
        ? "Gern geschehen! 😊 Hast du noch eine Frage?"
        : "You're welcome! 😊 Anything else you'd like to know?",
    ),
  ],

  about: ({ site, lang }) => [
    ...site.person.about.map((p) => text(p[lang])),
    text(`✅ ${site.person.availability[lang]}`, true),
  ],

  location: ({ site, lang }) => [
    text(
      lang === "de"
        ? `Emran lebt und studiert in ${site.person.location.de} – an der ${site.person.university}.`
        : `Emran lives and studies in ${site.person.location.en} – at ${site.person.university}.`,
    ),
  ],

  availability: ({ site, lang }) => [
    text(`✅ ${site.person.availability[lang]}`),
    text(
      lang === "de"
        ? "Schreib ihm gern über das Kontaktformular unten auf der Seite oder per E-Mail:"
        : "Feel free to reach out through the contact form at the bottom of the page or by email:",
    ),
    { type: "links", links: [link(site.person.email, `mailto:${site.person.email}`)] },
  ],

  skills: ({ site, lang }) => [
    text(lang === "de" ? "Das sind Emrans Fähigkeiten:" : "Here are Emran's skills:"),
    {
      type: "list",
      items: site.skillGroups.map((group) => [
        bold(`${group.title[lang]}: `),
        plain(group.skills.map((s) => s.name[lang]).join(", ")),
      ]),
    },
  ],

  experience: ({ site, lang }) => [
    text(lang === "de" ? "Emrans Berufserfahrung:" : "Emran's work experience:"),
    {
      type: "list",
      items: site.experience.map((job) => [bold(job.title[lang]), plain(` – ${job.description[lang]}`)]),
    },
  ],

  projects: ({ site, lang }) => [
    text(
      lang === "de"
        ? "Emrans Projekte – scrolle zum Bereich Projekte, um alle Details zu sehen:"
        : "Emran's projects – scroll to the Projects section to see them all:",
    ),
    {
      type: "list",
      items: site.projectGroups.map((group) => [
        bold(`${group.title[lang]}: `),
        plain(group.projects.map((p) => p.name[lang]).join(", ")),
      ]),
    },
  ],

  certificates: ({ site, lang, resolveHref }) => [
    text(lang === "de" ? "Emrans Zertifikate & Ausbildung:" : "Emran's certificates & education:"),
    {
      type: "list",
      items: site.certificates.map((cert) => [
        bold(cert.title[lang]),
        plain(" – "),
        link(lang === "de" ? "ansehen" : "view", resolveHref(cert.href)),
      ]),
    },
  ],

  languages: ({ site, lang }) => [
    text(lang === "de" ? "Emran spricht:" : "Emran speaks:"),
    { type: "list", items: site.languages.map((l) => [plain(l.name[lang])]) },
  ],

  contact: ({ site, lang }) => [
    text(lang === "de" ? "So erreichst du Emran:" : "Here's how to reach Emran:"),
    {
      type: "list",
      items: [
        [plain("📧 "), link(site.person.email, `mailto:${site.person.email}`)],
        [plain("💼 "), link("LinkedIn", site.person.linkedin)],
        [plain("💻 "), link("GitHub", site.person.github)],
      ],
    },
    text(
      lang === "de"
        ? "Oder nutze das Kontaktformular unten auf der Seite."
        : "Or use the contact form at the bottom of the page.",
      true,
    ),
  ],

  cv: ({ site, lang, resolveHref }) => [
    text(lang === "de" ? "Hier ist Emrans Lebenslauf:" : "Here is Emran's CV:"),
    {
      type: "links",
      links: [link(lang === "de" ? "Lebenslauf öffnen (PDF)" : "Open CV (PDF)", resolveHref(site.person.cv))],
    },
  ],
};

function projectAnswer(project: Project, { lang, resolveHref }: AssistantContext): Reply {
  const links: LinkItem[] = [];
  if (project.live) links.push(link(lang === "de" ? "Ansehen" : "View live", resolveHref(project.live)));
  if (project.repo) links.push(link(lang === "de" ? "Code auf GitHub" : "Code on GitHub", project.repo));
  return [
    text(project.name[lang]),
    text(project.description[lang], true),
    ...(links.length ? [{ type: "links", links } as Block] : []),
  ];
}

function jobAnswer(job: Experience, { lang }: AssistantContext): Reply {
  return [
    text(`${job.emoji} ${job.title[lang]} (${job.badge[lang]})`),
    text(job.description[lang], true),
    { type: "list", items: job.highlights.map((h) => [plain(h[lang])]) },
  ];
}

function certificateAnswer(cert: Certificate, { lang, resolveHref }: AssistantContext): Reply {
  return [
    text(`${cert.emoji} ${cert.title[lang]}`),
    text(cert.description[lang], true),
    { type: "links", links: [link(lang === "de" ? "Zertifikat ansehen" : "View certificate", resolveHref(cert.href))] },
  ];
}

function skillAnswer(skill: Skill, { lang }: AssistantContext): Reply {
  const name = skill.name[lang];
  const level = levelWord(skill.level, lang);
  return [
    text(
      lang === "de"
        ? `Ja! ${name} gehört zu Emrans Fähigkeiten – sein Niveau ist: ${level}.`
        : `Yes! ${name} is one of Emran's skills – his level is ${level}.`,
    ),
  ];
}

/* ---------- understanding the question ---------- */

type Entity =
  | { type: "project"; item: Project }
  | { type: "job"; item: Experience }
  | { type: "certificate"; item: Certificate }
  | { type: "skill"; item: Skill };

function findEntity(site: Site, query: string): Entity | null {
  for (const group of site.projectGroups) {
    for (const project of group.projects) {
      const names = [project.name.en, project.name.de];
      if (names.some((n) => hasWord(query, n) || distinctiveWords(n).some((w) => w.length >= 4 && hasWord(query, w)))) {
        return { type: "project", item: project };
      }
    }
  }

  for (const job of site.experience) {
    const words = [...distinctiveWords(job.title.en), ...distinctiveWords(job.title.de), ...job.keywords];
    if (
      words.some(
        (w) =>
          w.length >= 3 &&
          !["assistant", "assistent", "worker", "mitarbeiter", "university", "universität"].includes(w) &&
          hasWord(query, w),
      )
    ) {
      return { type: "job", item: job };
    }
  }

  // A skill name ("JavaScript", "CompTIA") points to a certificate only when
  // the visitor is actually asking about certificates.
  const askingCertificates = INTENT_WORDS.certificates.some((w) => hasWord(query, w));
  const skillWords = new Set(
    site.skillGroups.flatMap((g) => g.skills.flatMap((s) => normalize(s.name.en).split(/[\s&]+/))),
  );
  for (const cert of site.certificates) {
    const words = [...distinctiveWords(cert.title.en), ...distinctiveWords(cert.title.de), ...cert.keywords];
    if (words.some((w) => hasWord(query, w) && (askingCertificates || !skillWords.has(w)))) {
      return { type: "certificate", item: cert };
    }
  }

  for (const group of site.skillGroups) {
    for (const skill of group.skills) {
      const names = [skill.name.en, skill.name.de];
      if (names.some((n) => hasWord(query, n) || distinctiveWords(n).some((w) => hasWord(query, w)))) {
        return { type: "skill", item: skill };
      }
    }
  }

  return null;
}

/** Answer one visitor question. */
export function answer(question: string, ctx: AssistantContext): Reply {
  const query = normalize(question);
  if (!query) return fallback(ctx);

  const scores = Object.fromEntries(
    (Object.keys(INTENT_WORDS) as Intent[]).map((intent) => [
      intent,
      INTENT_WORDS[intent].filter((w) => hasWord(query, w)).length,
    ]),
  ) as Record<Intent, number>;

  const entity = findEntity(ctx.site, query);
  if (entity) {
    switch (entity.type) {
      case "project":
        return projectAnswer(entity.item, ctx);
      case "job":
        return jobAnswer(entity.item, ctx);
      case "certificate":
        return certificateAnswer(entity.item, ctx);
      case "skill":
        if (!scores.languages && !scores.contact && !scores.cv) return skillAnswer(entity.item, ctx);
    }
  }

  let best: Intent | null = null;
  for (const intent of INTENT_PRIORITY) {
    if (scores[intent] > (best ? scores[best] : 0)) best = intent;
  }

  return best ? answers[best](ctx) : fallback(ctx);
}
