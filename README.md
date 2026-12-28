# Rohan Untawale — Portfolio

Portfolio of Rohan Untawale, an AI engineer. The landing page is a 3D world
you fly through as you scroll: past project islands, a draggable constellation
of skills and the VanniKawachh drone. Each project has a small interactive demo.

> **Live:** https://rohanuntawaleportfolio.vercel.app

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router) and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) for the landing-page 3D scenes
- Bricolage Grotesque, Manrope and Space Mono via `next/font`

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # content and demo logic tests
npm run build        # production build
npm run start        # serve the production build
```

## Editing content

| File | Contents |
|------|----------|
| [`data/profile.ts`](data/profile.ts) | name, intro, links, resume path |
| [`data/projects.ts`](data/projects.ts) | featured projects and other builds |
| [`data/skills.ts`](data/skills.ts) | skills and the projects that use them |
| [`data/experience.ts`](data/experience.ts) | experience and education |
| [`data/achievements.ts`](data/achievements.ts) | sports results |
| [`data/vannikawachh.ts`](data/vannikawachh.ts) | drone parts and mission stages |
| [`data/graph.ts`](data/graph.ts) | landing-page map and navigation |

## Project structure

```
app/                  landing page and (brain)/ pages
components/drone/     3D drone model and panel
components/graph/     draggable project and skill constellation
components/stage/     the scroll-driven 3D world
components/demos/     interactive project demos
components/ask/       Ctrl/Cmd+K search and question menu
components/nav/       navigation and page shell
lib/                  journey, mission, demo and question logic
public/               resume, portrait cutout and project photos
```

## Deployment

The site is deployed on [Vercel](https://vercel.com/). Every push to `main`
redeploys production.

## Contact

- Email: untawalerohan@gmail.com
- GitHub: [@rohanuntawale](https://github.com/rohanuntawale)
- LinkedIn: [rohan-untawale](https://www.linkedin.com/in/rohan-untawale)
