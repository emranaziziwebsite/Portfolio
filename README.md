<div align="center">

<img src="public/og-image.png" alt="Emran Azizi — Software Engineering Student" width="720" />

# Emran Azizi — Portfolio

Software Engineering student and web developer based in Berlin.<br />
A fast, bilingual portfolio with interactive 3D scenes and a built-in website assistant.

**[Visit the website →](https://emranaziziwebsite.github.io/Portfolio/)**

![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![React](https://img.shields.io/badge/React-149ECA?logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)

</div>

## Features

- **English & German** — full translations, switchable at any time (`/` and `/de/`)
- **Interactive 3D** — realistic Three.js scenes that load only when visible
- **Website assistant** — answers visitors' questions about my skills, projects and experience, right in the browser
- **Projects dashboard** — client, personal and academic work with live demos and source code
- **Contact form** — sends messages straight to my inbox via EmailJS
- **Fast & accessible** — static pages, optimized images, responsive on every screen, respects "reduce motion"

## Tech stack

| Area      | Tools                                    |
| --------- | ---------------------------------------- |
| Framework | Astro, TypeScript (strict)               |
| Styling   | Tailwind CSS v4, custom design system    |
| Interface | React 19, Motion, Three.js               |
| Services  | EmailJS                                  |
| Quality   | ESLint, Prettier, `astro check`          |
| Hosting   | GitHub Pages, deployed by GitHub Actions |

## Getting started

Requires [Node.js](https://nodejs.org) 22+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Open http://localhost:4321/Portfolio/ in your browser.

| Command       | Description                                |
| ------------- | ------------------------------------------ |
| `pnpm dev`    | Start the development server               |
| `pnpm build`  | Type-check and build the site into `dist/` |
| `pnpm lint`   | Check the code with ESLint                 |
| `pnpm format` | Format the code with Prettier              |

## Project structure

```
src/
├── components/
│   ├── sections/    Page sections (Hero, Certificates, Skills, …)
│   ├── layout/      Navigation, footer, welcome screen, background
│   ├── ui/          Small reusable pieces
│   └── assistant/   Website assistant and its answer engine
├── data/            All site content in both languages
├── i18n/            Interface translations
├── layouts/         Page shell and SEO tags
├── pages/           Routes: /, /de/, 404
├── scripts/         Animations, 3D scenes and contact form
└── styles/          Global and section styles
public/              CV, certificates, project PDFs, images
```

All text, skills, projects and certificates live in **`src/data/site.ts`** — edit that one file to update the site.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages automatically.

## Contact

- **Email:** emranazizi1002@gmail.com
- **LinkedIn:** [Emran Azizi](https://www.linkedin.com/in/emran-azizi-5b2409403)
- **GitHub:** [@emranaziziwebsite](https://github.com/emranaziziwebsite)

## License

[MIT](LICENSE) © Emran Azizi
