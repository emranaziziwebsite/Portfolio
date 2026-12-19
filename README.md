# Emran Azizi — Portfolio

Personal portfolio of Emran Azizi, Software Engineering student in Berlin. Available in English and German, with interactive 3D scenes and a built-in website assistant.

**Live:** https://emranaziziwebsite.github.io/Portfolio/

## Tech stack

Astro · TypeScript · Tailwind CSS · React · Three.js · Motion · EmailJS

## Getting started

Requires Node.js 22+ and pnpm.

```bash
pnpm install
pnpm dev      # http://localhost:4321/Portfolio/
pnpm build    # type-check and build into dist/
```

## Project structure

```
src/
├── components/
│   ├── sections/    Page sections (Hero, Certificates, Skills, …)
│   ├── layout/      Navigation, footer, welcome screen, background
│   ├── ui/          Small reusable pieces
│   └── assistant/   Website assistant (React) and its answer engine
├── data/            All site content in both languages (site.ts)
├── i18n/            Interface translations
├── layouts/         Page shell and SEO tags
├── pages/           Routes: /, /de/, 404
├── scripts/         Browser scripts (animations, 3D scenes, contact form)
└── styles/          Global styles and section styles
public/              CV, certificates, project PDFs, favicon
```

To change any text, skill, project or certificate, edit `src/data/site.ts`.

## Deployment

Every push to `main` is built and deployed to GitHub Pages by GitHub Actions.

## License

[MIT](LICENSE) © Emran Azizi
