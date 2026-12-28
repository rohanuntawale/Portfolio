# Rohan Untawale — Portfolio

Portfolio of Rohan Untawale, an AI engineer, styled as a night race. The
landing page has a 3D driver card, a draggable race circuit of projects and
skills over a star chart, and a 3D model of the VanniKawachh drone. Each
project has a small interactive demo.

> **Live:** https://rohanuntawaleportfolio.vercel.app

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router) and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) for the landing-page 3D scenes
- Barlow, Barlow Condensed and JetBrains Mono via `next/font`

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
components/graph/     draggable project and skill circuit
components/portrait/  3D driver card
components/stage/     shared WebGL stage and scenes
components/demos/     interactive project demos
components/ask/       Ctrl/Cmd+K search and question menu
components/nav/       navigation and page shell
lib/                  circuit, mission, demo and question logic
public/               resume, portrait cutout, star chart and project photos
```

## Deployment

The site is deployed on [Vercel](https://vercel.com/). Every push to `main`
redeploys production.

## Contact

- Email: untawalerohan@gmail.com
- GitHub: [@rohanuntawale](https://github.com/rohanuntawale)
- LinkedIn: [rohan-untawale](https://www.linkedin.com/in/rohan-untawale)
