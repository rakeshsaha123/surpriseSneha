# The Story That Never Ended — Sneha Paul's 20th Birthday Experience

A cinematic, scroll-driven 3D animated storytelling website dedicated to **Sneha Paul** on her 20th birthday (**26 December 2026**).

Built with **HTML5, CSS3, Vanilla JavaScript (ES6+), GSAP + ScrollTrigger, Howler.js, SVG, Canvas API, and Vite**.

---

## 1. Local Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

---

## 2. Connecting Sneha's Photographs (Automatic `/photo` Folder)

Simply drop Sneha's photographs into **`photo/`** (or `public/photo/`). Any `.jpg`, `.jpeg`, `.png`, `.webp`, or `.avif` file placed there is **automatically discovered and connected** by [vite.config.js](vite.config.js) and [src/data/photos.js](src/data/photos.js) into the 6 Polaroid story slots (plus extra gallery frames if you upload more than 6!).

You can also place files directly in `public/images/sneha/` using these slot paths:

| Slot | Chapter | Path |
| :--- | :--- | :--- |
| **Photo 01** | Chapter 02 — KG Classroom | `public/images/sneha/childhood/sneha-childhood-01.webp` |
| **Photo 02** | Chapter 03 — Childhood Memories | `public/images/sneha/childhood/sneha-childhood-02.webp` |
| **Photo 03** | Chapter 05 — Drawing Examination | `public/images/sneha/growing-up/sneha-growing-01.webp` |
| **Photo 04** | Chapter 08 — WhatsApp Reunion | `public/images/sneha/recent/sneha-recent-01.webp` |
| **Photo 05** | Chapter 08 — Memory Gallery | `public/images/sneha/recent/sneha-recent-02.webp` |
| **Photo 06** | Chapter 09 — Birthday Finale | `public/images/sneha/special/sneha-special-01.webp` |

You can also customize paths, captions, and subtitles in [`src/data/photos.js`](src/data/photos.js).
Until real photos are added, Polaroid frames automatically display [`public/images/placeholders/photo-placeholder.svg`](public/images/placeholders/photo-placeholder.svg) with zero broken images.

---

## 3. Adding or Replacing Background Music & Sound Effects

Audio paths are centralised in [`src/data/audio.js`](src/data/audio.js):

- **Background Piano**: `public/audio/background/dreamy-piano.mp3`
- **Sound Effects**:
  - `public/audio/effects/page-turn.mp3`
  - `public/audio/effects/notification.mp3`
  - `public/audio/effects/camera-click.mp3`
  - `public/audio/effects/magical-chime.mp3`
  - `public/audio/effects/confetti.mp3`
  - `public/audio/effects/fireworks.mp3`

**Built-in Audio Synthesizer:** Even before you place external `.mp3` files, the experience includes a Web Audio API emotional piano & memory sound-effect synthesizer so every scene sounds alive out of the box. Adding your `.mp3` files automatically activates Howler.js playback.

---

## 4. Production Build

```bash
npm run build
npm run preview
```

The production-ready static bundle is output to `dist/`.

---

## 5. Deployment

### Option A: Vercel
1. Push this repository to GitHub (or install Vercel CLI `npm i -g vercel`).
2. Run `vercel` in the project root, or import the repo on [vercel.com](https://vercel.com) with **Framework Preset: Vite**, **Build Command: `npm run build`**, and **Output Directory: `dist`**.

### Option B: GitHub Pages
1. In `vite.config.js` (create if deploying to a repo subpath), set `base: '/<your-repo-name>/'`.
2. Run `npm run build` and publish the `dist/` folder via GitHub Actions or `gh-pages`.
