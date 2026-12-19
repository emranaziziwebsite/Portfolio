/**
 * Interface text (menus, buttons, labels) for both languages.
 * Portfolio content itself lives in `src/data/site.ts`.
 */
import type { Localized } from "@/data/schema";

export const languages = { en: "English", de: "Deutsch" } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = "en";

export const ui = {
  en: {
    meta: {
      title: "Emran Azizi | Portfolio",
      description:
        "Portfolio of Emran Azizi — Software Engineering student in Berlin. Skills, experience, projects, certificates and contact.",
    },
    welcome: {
      text: "Welcome to Emran Azizi Portfolio",
      ready: "System Ready",
      loading: "Initializing Portfolio System...",
    },
    nav: {
      about: "About",
      certificates: "Certificates & Education",
      skills: "Skills",
      experience: "Experience",
      projects: "Projects",
      contact: "Contact & Message",
      switchLabel: "🇩🇪 Deutsch",
      main: "Main navigation",
    },
    hero: {
      photoAlt: "Emran Azizi Profile",
      rolePrefix: "Software Engineering Student · ",
      viewCv: "View CV",
      stats: { certificates: "Certificates", projects: "Projects", languages: "Languages" },
      greetings: {
        morning: "Good morning",
        afternoon: "Good afternoon",
        evening: "Good evening",
        night: "Hello, night owl",
        default: "Hello",
      },
      clock: "Berlin",
      scroll: "Scroll down",
      avatarHint: "Click me!",
    },
    sections: {
      certificates: "Certificates & Education",
      languages: "Languages",
      skills: "Skills",
      experience: "Experience",
      projects: "Projects",
      contact: "Contact Me",
    },
    certificates: { view: "View Certificate" },
    projects: {
      teaser: "Scroll to explore my software engineering, university and innovation projects.",
      dashboard: "Project Dashboard",
      subtitle: "Software Engineering • University • Personal Innovation",
      viewLive: "View Live",
      viewRepo: "View Repository",
      close: "Close project panel",
      closeTitle: "Close",
      comingSoon: "Not available yet",
    },
    contact: {
      introTitle: "🚀 Let's Work Together",
      intro:
        "I am currently open to student jobs, internships, and software engineering opportunities. If you have a project, collaboration idea, or professional opportunity, feel free to send me a message.",
      formTitle: "Send Me a Message",
      name: "Your Name",
      email: "Your Email",
      message: "Write your message...",
      send: "Send Message",
      sending: "Sending…",
      success: "Message sent successfully!",
      failure: "Failed to send message.",
    },
    footer: { email: "Email", madeWith: "Made with", inBerlin: "in Berlin" },
    backToTop: "Back to top",
  },

  de: {
    meta: {
      title: "Emran Azizi | Portfolio",
      description:
        "Portfolio von Emran Azizi — Student der Softwaretechnik in Berlin. Fähigkeiten, Erfahrung, Projekte, Zertifikate und Kontakt.",
    },
    welcome: {
      text: "Willkommen im Portfolio von Emran Azizi",
      ready: "System Bereit",
      loading: "Portfolio-System wird initialisiert...",
    },
    nav: {
      about: "Über mich",
      certificates: "Zertifikate & Ausbildung",
      skills: "Fähigkeiten",
      experience: "Erfahrung",
      projects: "Projekte",
      contact: "Kontakt & Nachricht",
      switchLabel: "🇺🇸 English",
      main: "Hauptnavigation",
    },
    hero: {
      photoAlt: "Profilbild von Emran Azizi",
      rolePrefix: "Softwaretechnik-Student · ",
      viewCv: "Lebenslauf ansehen",
      stats: { certificates: "Zertifikate", projects: "Projekte", languages: "Sprachen" },
      greetings: {
        morning: "Guten Morgen",
        afternoon: "Guten Tag",
        evening: "Guten Abend",
        night: "Hallo, Nachteule",
        default: "Hallo",
      },
      clock: "Berlin",
      scroll: "Nach unten scrollen",
      avatarHint: "Klick mich!",
    },
    sections: {
      certificates: "Zertifikate & Ausbildung",
      languages: "Sprachen",
      skills: "Fähigkeiten",
      experience: "Berufserfahrung",
      projects: "Projekte",
      contact: "Kontaktiere mich",
    },
    certificates: { view: "Zertifikat ansehen" },
    projects: {
      teaser: "Scrollen Sie, um meine Softwaretechnik-, Universitäts- und Innovationsprojekte zu entdecken.",
      dashboard: "Projekt-Dashboard",
      subtitle: "Softwaretechnik • Universität • Eigene Innovation",
      viewLive: "Live ansehen",
      viewRepo: "Repository ansehen",
      close: "Projekt-Ansicht schließen",
      closeTitle: "Schließen",
      comingSoon: "Noch nicht verfügbar",
    },
    contact: {
      introTitle: "🚀 Lass uns zusammenarbeiten",
      intro:
        "Ich bin derzeit offen für Werkstudentenjobs, Praktika und Softwaretechnik-Möglichkeiten. Wenn Sie ein Projekt, eine Idee für eine Zusammenarbeit oder eine berufliche Gelegenheit haben, senden Sie mir gerne eine Nachricht.",
      formTitle: "Sende mir eine Nachricht",
      name: "Ihr Name",
      email: "Ihre E-Mail",
      message: "Schreiben Sie Ihre Nachricht...",
      send: "Nachricht senden",
      sending: "Wird gesendet…",
      success: "Nachricht erfolgreich gesendet!",
      failure: "Nachricht konnte nicht gesendet werden.",
    },
    footer: { email: "E-Mail", madeWith: "Gemacht mit", inBerlin: "in Berlin" },
    backToTop: "Nach oben",
  },
} as const;

export type UI = (typeof ui)[Lang];

/** Pick the right language out of a `{ en, de }` value. */
export function t(value: Localized, lang: Lang): string {
  return value[lang];
}

/** Prefix a site path with the deploy base (e.g. "/Portfolio"). */
export function withBase(path: string): string {
  if (/^(https?:|mailto:|data:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** URL of the home page in the given language. */
export function homeUrl(lang: Lang): string {
  return withBase(lang === defaultLang ? "/" : `/${lang}/`);
}
