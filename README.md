# Rohan Untawale — Second Brain Portfolio

An interactive portfolio built as a **knowledge graph**. Instead of a single
scrolling page, the site opens on a living constellation of nodes — projects,
skills, experience — that you drag, rearrange and click to explore, all over a
slow liquid-aurora backdrop. It's a personal "second brain," and it's built in
the image of its own flagship project.

> **Live:** https://rohanuntawaleportfolio.vercel.app

---

## Concept

Every page is a **note**. Notes link to each other with `[[wiki-links]]`, each
one shows the other notes it connects to, and a mini-map keeps you oriented in
the graph. The landing constellation, every page's mini-map and every
"connected notes" footer all read from **one shared graph** ([`data/graph.ts`](data/graph.ts)),
so the whole site is genuinely wired together rather than a set of separate pages.

## Features

- **Interactive constellation landing** — a force-directed graph you can drag and
  click, with glassy glowing nodes, breathing halos and synapse pulses firing
  along the edges ([`components/graph/BrainGraph.tsx`](components/graph/BrainGraph.tsx)).
- **Liquid-aurora background** — an animated, blurred mesh-gradient rendered on a
  tiny canvas; no WebGL, no video, tiny footprint ([`components/graph/AuroraBackground.tsx`](components/graph/AuroraBackground.tsx)).
- **Note-style pages** — `about`, `projects`, `journey`, `contact`, and a plain
  `facts` resume view, each with YAML-style frontmatter, wiki-links, a local
  mini-map and a connections footer.
- **Animated neural background** on the note pages, layered over a subtle plexus
  video loop ([`components/bg/NeuralField.tsx`](components/bg/NeuralField.tsx)).
- **Discoverable achievements** — exploring the graph unlocks small badges,
  persisted to `localStorage`.
- **Accessible & responsive** — respects `prefers-reduced-motion`, keyboard
  navigable, and swaps heavy effects for light fallbacks on mobile / low-power
  devices. Content is always reachable without playing with the graph.

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) for transitions
- HTML Canvas 2D for the graph, aurora and neural field
- Fonts via `next/font`: Fraunces (display), Spectral (body), IBM Plex Mono (data)

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # lint
```

## Editing content

All content lives in typed data files — edit these, not the components:

| File | Contents |
|------|----------|
| [`data/profile.ts`](data/profile.ts) | name, role, links, résumé path |
| [`data/projects.ts`](data/projects.ts) | project write-ups |
| [`data/skills.ts`](data/skills.ts) | skill groups |
| [`data/experience.ts`](data/experience.ts) | experience & education timeline |
| [`data/achievements.ts`](data/achievements.ts) | real-world wins + unlockable badges |
| [`data/graph.ts`](data/graph.ts) | the shared graph (nodes + edges) |

The served résumé lives in [`public/`](public/). Background-video options and a
generation prompt are documented in [`VIDEO-BACKGROUNDS.md`](VIDEO-BACKGROUNDS.md).

## Project structure

```
app/
  page.tsx            landing (constellation + aurora)
  (brain)/            note pages: about, projects, journey, contact, facts
components/
  graph/              BrainGraph, AuroraBackground
  bg/                 NeuralField, PageBackground
  notes/              NoteShell, MiniMap, Connections, WikiLink, ...
  nav/  hud/          navigation + achievement toast
data/                 all site content
lib/                  game/exploration state + hooks
public/               résumé, background video
```

## Deployment

The site is deployed on [Vercel](https://vercel.com/):

1. Import this repo on Vercel — it auto-detects Next.js (no config needed).
2. Deploy. Every push to `main` redeploys automatically; pull requests get
   preview URLs.

## Credits

- Plexus background loop: [Pexels](https://www.pexels.com/) (Pexels License —
  free for commercial use, no attribution required).
- Everything else — graph, aurora, neural field and node rendering — is drawn
  in code.

## Contact

**Rohan Ninad Untawale** — AI / ML Engineer

- Email: untawalerohan@gmail.com
- GitHub: [@rohanuntawale](https://github.com/rohanuntawale)
- LinkedIn: [rohan-untawale](https://www.linkedin.com/in/rohan-untawale)

---

*This portfolio lives alongside the AI job-hunting workspace in `../Portfolio` — a separate Next.js project.*
