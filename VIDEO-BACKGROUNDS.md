# Background videos — what's live & how to swap it

**Live now on every page:** two stacked layers —
1. a real desaturated **plexus/neural loop** (`public/videos/neural.mp4`, ~260 KB,
   seamless 16s, Pexels License = free commercial use, no attribution), dimmed and
   blurred to soft bokeh, and
2. the **animated neural field** (`components/bg/NeuralField.tsx`) on top — drifting
   nodes + firing synapses, tinted to each page's colour.

Video is auto-disabled on mobile and for reduced-motion users, who keep the light
neural field only. To turn video off entirely, set `VIDEOS_ENABLED = false` in
`components/bg/PageBackground.tsx`.

## To replace the loop with your own (e.g. an AI-generated one)

Generate a clip with the prompt below, save it as `public/videos/neural.mp4`
(keep it small — under ~2 MB; compress with `ffmpeg -crf 31` or handbrake.fr), and
refresh. To use a **different clip per page**, pass `video="/videos/<name>.mp4"` to
that page's `<NoteShell>` (or `<PageBackground>` on the facts page).

---

## Recommended tools

Any text-to-video model works. In rough order of quality for this abstract look:
**Google Veo 3 / Sora / Kling 2.x / Runway Gen-4 / Higgsfield / Pika / Luma**.
Ask for a **seamless loop**, **5–8 seconds**, **1920×1080**, **no audio**.

---

## Master prompt (use this, then swap the colour word per page)

> Abstract 3D neural network in a vast dark void. Hundreds of small glowing
> nodes connected by thin luminous filaments, forming a slowly rotating
> brain-like constellation. Soft pulses of light travel along the connections
> like synapses firing. Deep near-black background (#0a0e16), extremely dark and
> minimal, high contrast, cinematic depth of field with gentle bokeh, subtle
> particle drift. Colour accent: **electric cyan**. Slow, calm, hypnotic motion.
> Seamless loop. No text, no faces, no people, no logos. 1920x1080, 24fps.

**Technical**: seamless/loopable · 5–8s · 1920×1080 · no audio · slow motion ·
shallow depth of field · very dark exposure (it sits *behind* text).

**Negative prompt**: text, watermark, logo, human, face, hands, bright white
background, fast cuts, camera shake, flashing, epilepsy strobe, cluttered,
oversaturated, cartoon.

---

## Per-page variants (match each page's accent colour)

Change only the **Colour accent** line of the master prompt:

| Page | File to save as | Colour accent line |
|------|-----------------|--------------------|
| Home / about / journey | `about.mp4` / `journey.mp4` | `warm amber gold (#f5b85f)` |
| Projects | `projects.mp4` | `electric cyan (#5fd4f4)` |
| Contact | `contact.mp4` | `mint green (#6ee7b7)` |
| Facts | `facts.mp4` | `soft off-white (#e9e4d8)` |

You can also just generate **one** cyan clip and reuse it everywhere.

### Alternate looks worth trying
- *"Slow flythrough between glowing neurons, dendrites branching, bokeh light
  particles, dark teal void, macro depth of field, seamless loop."*
- *"Rotating wireframe knowledge graph, nodes and edges of light on black,
  data flowing along connections, minimal, elegant, seamless loop."*

---

## Drop-in steps (once you have a file)

1. Save your clip(s) to `public/videos/` — e.g. `public/videos/projects.mp4`.
   Keep each **under ~6 MB** (compress at [handbrake.fr] or `ffmpeg -crf 30`).
2. In `components/bg/PageBackground.tsx`, set `VIDEOS_ENABLED = true`.
3. In each page (e.g. `app/(brain)/projects/page.tsx`), pass the path to
   `<NoteShell ... video="/videos/projects.mp4" />`.
   (`app/(brain)/facts/page.tsx` uses `<PageBackground hue="paper" video="/videos/facts.mp4" />`.)

The video plays dimmed at 40% under a dark scrim, with the neural field composited
on top — so text stays readable. Videos are automatically **disabled on mobile and
for reduced-motion users**, who keep the lightweight neural field. No layout changes
needed.
