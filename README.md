# HairMatch Lite

**Find the hairstyle that suits you.**  
*Powered by MK Star*

HairMatch Lite is a modern, responsive men's hairstyle discovery and personalized haircut recommendation website built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

**Current scope:** Phase 1 only (discovery, catalog, quiz, rule-based recommendations, grooming guide, saved styles, multilingual UI, optional GA4 analytics, and SEO). No database, authentication, paid API, or payment service is required to run Phase 1.

---

## Features Implemented in Phase 1

- **Premium Responsive Homepage (`/`)** — Hero editorial portrait, Popular Hairstyles grid, Browse by Face Shape (6 interactive SVG illustrations), How It Works, Editor's Picks, Grooming Tips preview, Coming Soon roadmap cards, and subtle **"Powered by MK Star"** footer credit on every page.
- **Hairstyle Catalog (`/hairstyles`)** — 20 curated men's hairstyles with instant search and combined URL-synced filters (face shape, hair type, hair length, maintenance level, style category), empty state, and responsive mobile filter drawer.
- **Hairstyle Detail Pages (`/hairstyles/[slug]`)** — SEO-friendly pages for all 20 hairstyles with key specs, suitable face shapes and hair types, recommended styling products, step-by-step styling, related styles, and a **Copy Barber Instructions** button (with selectable text fallback).
- **Personalized Quiz (`/quiz`) & Results (`/recommendations`)** — Guided 5-step quiz with progress indicator, face-shape self-check guide for "I am not sure", validation, back/next/restart controls, and a transparent 100-point rule-based recommendation engine with plain-language explanations and grow-out badges.
- **Saved Styles (`/favorites`)** — Save/remove hairstyles across pages with `localStorage` persistence and cross-component sync.
- **Grooming Guide (`/grooming-guide`)** — 12 practical, non-medical grooming articles filterable by topic.
- **Multilingual UI** — English (default), Tamil (`தமிழ்`), and Hindi (`हिन्दी`) via a centralized dictionary with English fallback and `localStorage` persistence.
- **Optional Google Analytics 4** — Safe, consent-gated GA4 loader driven by `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Works completely without credentials.
- **SEO Foundation** — Unique titles/descriptions, canonical URLs, Open Graph tags, `sitemap.xml`, and `robots.txt` (excluding personalized `/recommendations`, `/favorites`, and future private dashboards).
- **Privacy & Legal Clarity (`/about`, `/privacy`, `/contact`)** — Transparent privacy policy with a working **Clear Saved Data & Preferences** button and no invented contact info or fake forms.

---

## Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **State / Storage:** React Context + Browser `localStorage` / `sessionStorage`
- **Unit Testing:** Vitest
- **End-to-End Testing:** Playwright
- **Analytics:** Optional Google Analytics 4 (consent-gated)

---

## Prerequisites

- **Node.js** 20+ (tested on Node 26)
- **npm** 10+
- **Git**

---

## Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. (Optional) Copy environment variable template:
   ```bash
   cp .env.example .env.local
   ```
   Leave `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty if you do not want analytics locally.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Build & Run Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (static + server routes) |
| `npm run start` | Run the built production app locally |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run test:unit` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests (desktop + mobile) |
| `npm test` | Run unit tests followed by E2E tests |

> **First-time Playwright browser setup:**  
> `npx playwright install chromium`

---

## Folder Structure

```text
src/
  app/
    page.tsx                 # Homepage
    layout.tsx               # Root layout, fonts, Navbar, Footer, providers
    globals.css              # Design tokens and Tailwind theme
    sitemap.ts               # XML sitemap generator
    robots.ts                # Robots.txt generator
    not-found.tsx            # Friendly 404 page
    hairstyles/
      page.tsx               # Catalog page
      [slug]/page.tsx        # Dynamic/static detail page for each style
    quiz/page.tsx            # 5-step quiz
    recommendations/page.tsx # Quiz results (noindex)
    favorites/page.tsx       # Local saved styles (noindex)
    grooming-guide/page.tsx  # 12 grooming guide articles
    about/page.tsx           # About & roadmap
    privacy/page.tsx         # Privacy policy + clear local data tool
    contact/page.tsx         # Honest contact status page
  components/
    layout/                  # Navbar, Footer
    home/                    # HomeClient
    hairstyles/              # HairstyleCard, CatalogClient, HairstyleDetailClient
    quiz/                    # QuizClient, RecommendationsClient
    favorites/               # FavoritesClient
    guide/                   # GroomingGuideClient
    privacy/                 # PrivacyClient
    analytics/               # AnalyticsProvider (consent + GA4)
    providers/               # LanguageProvider, FavoritesProvider
    ui/                      # FaceShapeIcon
  config/
    site.ts                  # Central site branding, creator credit, URLs, keys
  data/
    hairstyles/index.ts      # Structured catalog of 20 hairstyles
    translations/index.ts    # English, Tamil, Hindi dictionary
    grooming-guide/index.ts  # 12 practical grooming articles
  features/
    recommendations/engine.ts # Pure rule-based scoring engine
    favorites/storage.ts      # localStorage abstraction (swappable in Phase 2)
    analytics/analytics.ts    # Consent-gated typed GA4 utility
  lib/
    filter-hairstyles.ts     # Combined catalog filtering & URL serialization
    utils.ts                 # Small shared helpers
  types/
    hairstyle.ts             # Shared TypeScript interfaces
tests/
  unit/                      # Vitest unit tests
  e2e/                       # Playwright E2E tests
docs/
  PROJECT_ROADMAP.md
  AUTHENTICATION_PLAN.md
  BARBER_BOOKING_PLAN.md
  AI_PREVIEW_PLAN.md
  ANALYTICS_SETUP.md
  IMAGE_SOURCES.md
public/images/
  hero-editorial.jpg
  hairstyles/                # 5 editorial JPGs + 15 labeled SVG placeholders
```

---

## Common Customization Tasks

### Add a New Hairstyle
1. Place a `3:4` portrait image (`.jpg` or `.webp`) in `public/images/hairstyles/<slug>.jpg`.
2. Append a new entry to `HAIRSTYLES` in `src/data/hairstyles/index.ts`.
3. Add matching `imageSource` details and record the license in `docs/IMAGE_SOURCES.md`.

### Modify Recommendation Rules or Weights
Edit `DEFAULT_SCORING_WEIGHTS`, `STRONG_MATCH_THRESHOLD`, or `ALTERNATIVE_THRESHOLD` in `src/features/recommendations/engine.ts`. All weights are normalized out of 100 points.

### Update Translations (English / Tamil / Hindi)
Edit `src/data/translations/index.ts`. Any key omitted in Tamil (`ta`) or Hindi (`hi`) automatically falls back to English (`en`).

### Change Creator Branding ("MK Star")
Update `creator` inside `src/config/site.ts`. The footer and About page update automatically.

---

## Deploying to Vercel

1. Initialize Git if not already done, commit your code, and push to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com) and import the repository.
3. Add optional environment variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = `https://your-real-domain.com`
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID` = `G-XXXXXXXXXX` (optional)
4. Click **Deploy**. Vercel automatically detects Next.js and runs `npm run build`.
5. To attach a custom domain later, go to **Project Settings → Domains**, add your domain, and update `NEXT_PUBLIC_SITE_URL` to match.

---

## Troubleshooting

- **Fonts fail to load during an offline build:** Next.js `next/font/google` fetches Google Fonts during `npm run build`. Ensure network access is available for the production build.
- **Playwright says browser executable not found:** Run `npx playwright install chromium`.
- **Port 3000 already in use:** Stop the running process or start with `PORT=3001 npm run dev`.
- **Favorites missing on another browser/device:** In Phase 1, favorites are stored locally in browser `localStorage`. Cross-device sync is planned for Phase 2 accounts.
