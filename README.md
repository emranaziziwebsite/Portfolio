# Emran Azizi — Portfolio

My personal portfolio website: background, certificates, languages, skills, experience and projects as a Software Engineering student in Berlin. Available in English and German, with a built-in website assistant that answers visitors' questions.

**Live site:** https://emranaziziwebsite.github.io/Portfolio/ · German: https://emranaziziwebsite.github.io/Portfolio/de/

## Tech stack

| Area            | Technology                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Framework       | [Astro](https://astro.build) — static site, zero JavaScript by default                                          |
| Language        | [TypeScript](https://www.typescriptlang.org) (strictest mode)                                                   |
| Styling         | [Tailwind CSS v4](https://tailwindcss.com) + custom CSS design system                                           |
| Interactive UI  | [React 19](https://react.dev) (website assistant island)                                                        |
| Animations      | [Motion](https://motion.dev)                                                                                    |
| Icons           | [Iconify](https://iconify.design) via `astro-icon` (Font Awesome 6, Simple Icons), [Lucide](https://lucide.dev) |
| Font            | Inter Variable via [Fontsource](https://fontsource.org) (self-hosted)                                           |
| Data validation | [Zod](https://zod.dev) schemas for all site content                                                             |
| Contact form    | [EmailJS](https://www.emailjs.com)                                                                              |
| SEO             | Sitemap, hreflang, Open Graph, JSON-LD                                                                          |
| Quality         | ESLint, Prettier, `astro check`                                                                                 |
| Hosting         | GitHub Pages, deployed by GitHub Actions                                                                        |

## Features

- English and German versions (`/` and `/de/`) with a language switcher
- Responsive layout for desktop, tablet and mobile
- Animated welcome screen, matrix canvas background, scroll reveal, card tilt and spotlight effects
- Scroll-triggered project dashboard (client, personal and academic projects)
- Website assistant: answers questions about the site's content in English or German (runs in the browser, no API key)
- Contact form that sends email through EmailJS without a backend
- Optimized images (WebP, responsive sizes), respects "reduce motion" settings

## Project structure

```
src/
├── assets/          Images processed at build time (profile photo)
├── components/      Astro section components + React assistant
├── data/            All site content (site.ts) and its Zod schema
├── i18n/            UI translations and URL helpers
├── layouts/         Page shell: <head>, SEO and meta tags
├── lib/assistant/   Assistant question-answering engine
├── pages/           Routes: / (English), /de/ (German), 404
├── scripts/         Browser scripts (animations, projects panel, EmailJS)
└── styles/          Global styles and design tokens
public/              Static files: CV, certificates, project PDFs, favicon
```

To change text, skills, projects or certificates, edit **`src/data/site.ts`** — both languages are in that one file, and the build fails with a clear message if something is missing.

## Running locally

Requires [Node.js](https://nodejs.org) 22.23+ and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/emranaziziwebsite/Portfolio.git
cd Portfolio
pnpm install
pnpm dev
```

Then open http://localhost:4321/Portfolio/.

| Command        | What it does                               |
| -------------- | ------------------------------------------ |
| `pnpm dev`     | Start the development server               |
| `pnpm build`   | Type-check and build the site into `dist/` |
| `pnpm preview` | Preview the production build               |
| `pnpm lint`    | Check the code with ESLint                 |
| `pnpm format`  | Format the code with Prettier              |

## Deployment

Every push to `main` builds and deploys the site automatically (`.github/workflows/deploy.yml`).
One-time setup: in the GitHub repository go to **Settings → Pages → Source** and choose **GitHub Actions**.

## Contact

- Email: emranazizi1002@gmail.com
- GitHub: https://github.com/emranaziziwebsite
- LinkedIn: https://www.linkedin.com/in/emran-azizi-5b2409403

## License

MIT — see [LICENSE](LICENSE).

---

Developed by **Emran Azizi**
