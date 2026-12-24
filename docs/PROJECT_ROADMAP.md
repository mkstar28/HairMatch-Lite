# HairMatch Lite — Project Roadmap

HairMatch Lite is designed to grow in three clear phases without rewriting the core Phase 1 frontend.

| Phase | Module | Status | Notes |
|---|---|---|---|
| **Phase 1** | Hairstyle discovery & catalog (20 styles) | Implemented | Local structured TypeScript data, search, combined filters |
| **Phase 1** | Hairstyle detail pages & barber instructions | Implemented | Copy button + selectable fallback, SEO metadata |
| **Phase 1** | Personalized 5-step recommendation quiz | Implemented | Rule-based 100-point scoring engine |
| **Phase 1** | Local saved styles (`localStorage`) | Implemented | Swappable storage abstraction ready for Phase 2 |
| **Phase 1** | Grooming guide (12 articles) | Implemented | Non-medical practical grooming & styling advice |
| **Phase 1** | Multilingual support (English, Tamil, Hindi) | Implemented | Centralized dictionary with English fallback |
| **Phase 1** | Optional GA4 analytics + consent controls | Implemented | Safe no-op when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset |
| **Phase 1** | SEO (`sitemap.xml`, `robots.txt`, metadata) | Implemented | Configurable domain via `NEXT_PUBLIC_SITE_URL` |
| **Phase 2** | Customer, Barber Shop & Admin authentication | Planned | See [AUTHENTICATION_PLAN.md](./AUTHENTICATION_PLAN.md) |
| **Phase 2** | Nearby barber shop discovery & Google Maps | Planned | See [BARBER_BOOKING_PLAN.md](./BARBER_BOOKING_PLAN.md) |
| **Phase 2** | Appointment booking & live waiting queue | Planned | See [BARBER_BOOKING_PLAN.md](./BARBER_BOOKING_PLAN.md) |
| **Phase 2** | Owner admin dashboard & authorized analytics | Planned | Backend-only credentials |
| **Phase 3** | AI virtual hairstyle preview | Planned | See [AI_PREVIEW_PLAN.md](./AI_PREVIEW_PLAN.md) |
| **Phase 3** | Free preview allowance, credit packs & payments | Planned | Razorpay or suitable provider |

## Creator Branding

**Powered by MK Star** must remain subtle, readable, and centralized in `src/config/site.ts` across all phases.
