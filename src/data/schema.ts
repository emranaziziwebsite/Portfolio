import { z } from "astro/zod";

/** A piece of text in both site languages. */
export const localized = z.object({
  en: z.string().min(1),
  de: z.string().min(1),
});

/** Skill / language level from 0 to 100 (drives the progress bars). */
const level = z.number().int().min(0).max(100);

/** An Iconify icon name such as "fa6-brands:github" or "simple-icons:latex". */
/** Iconify name like "fa6-solid:globe", or a local icon from src/icons like "flag-af". */
const iconName = z.string().regex(/^[a-z0-9-]+(:[a-z0-9-]+)?$/, "Use an Iconify name like 'fa6-solid:globe'");

/** A link that is either a site file (starts with "/") or a full URL. */
const href = z.string().refine((v) => v.startsWith("/") || /^https?:\/\//.test(v) || v.startsWith("mailto:"), {
  message: "Use a site path starting with '/' or a full https:// URL",
});

export const personSchema = z.object({
  name: z.string(),
  email: z.email(),
  github: z.url(),
  linkedin: z.url(),
  cv: href,
  location: localized,
  university: z.string(),
  availability: localized,
  about: z.array(localized).min(1),
  roles: z.object({ en: z.array(z.string()).min(1), de: z.array(z.string()).min(1) }),
  tagline: localized,
});

export const certificateSchema = z.object({
  emoji: z.string(),
  title: localized,
  description: localized,
  badge: localized,
  href,
  /** Extra words visitors might use when asking the assistant about it. */
  keywords: z.array(z.string()).default([]),
});

export const languageSchema = z.object({
  name: localized,
  /** Iconify flag icon shown in the middle of the ring. */
  flag: iconName,
  level,
});

export const skillSchema = z.object({
  name: localized,
  /** Iconify icon shown before the name, or an emoji when there is no logo. */
  icon: iconName.optional(),
  emoji: z.string().optional(),
  level,
});

export const skillGroupSchema = z.object({
  id: z.enum(["programming", "it", "soft"]),
  emoji: z.string(),
  title: localized,
  skills: z.array(skillSchema).min(1),
});

export const experienceSchema = z.object({
  emoji: z.string(),
  title: localized,
  badge: localized,
  description: localized,
  highlights: z.array(localized),
  keywords: z.array(z.string()).default([]),
});

const projectIcon = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("image"), src: z.string(), alt: localized }),
  z.object({ kind: z.literal("icon"), name: iconName }),
]);

export const projectSchema = z.object({
  name: localized,
  description: localized,
  icon: projectIcon,
  /** Live demo or document. Leave out when there is none yet. */
  live: href.optional(),
  /** Source code repository. Leave out when there is none. */
  repo: href.optional(),
});

export const projectGroupSchema = z.object({
  id: z.enum(["client", "personal", "academic"]),
  emoji: z.string(),
  title: localized,
  projects: z.array(projectSchema).min(1),
});

export const siteSchema = z.object({
  person: personSchema,
  certificates: z.array(certificateSchema),
  languages: z.array(languageSchema),
  skillGroups: z.array(skillGroupSchema),
  experience: z.array(experienceSchema),
  projectGroups: z.array(projectGroupSchema),
});

export type Localized = z.infer<typeof localized>;
export type Site = z.infer<typeof siteSchema>;
export type Person = Site["person"];
export type Certificate = Site["certificates"][number];
export type SpokenLanguage = Site["languages"][number];
export type SkillGroup = Site["skillGroups"][number];
export type Skill = SkillGroup["skills"][number];
export type Experience = Site["experience"][number];
export type ProjectGroup = Site["projectGroups"][number];
export type Project = ProjectGroup["projects"][number];
