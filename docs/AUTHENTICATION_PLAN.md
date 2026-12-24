# Future Authentication Plan (Phase 2)

> **Status:** Documentation only. Phase 1 requires zero login and includes no authentication UI or credentials.

## Planned Provider

- **Supabase Auth** + **Supabase PostgreSQL**
- Single centralized identity system backing three separate role-based dashboards.

## Roles & Access Rules

1. **`CUSTOMER`** (default role assigned on public signup)
   - Manage profile, face/hair preferences, and synced favorites.
   - Book/cancel appointments and track live queue status.
   - View AI preview history and credit balance in Phase 3.
2. **`BARBER`** (granted only after admin approval of a shop registration)
   - Manage shop profile, address, hours, staff capacity, services, and pricing.
   - View and manage bookings and live queue entries for their own shop only.
   - View daily and monthly shop booking reports.
3. **`ADMIN`** (created privately — no public admin registration)
   - Approve, reject, suspend, or reactivate barber shops.
   - Manage hairstyle catalog content.
   - View authorized platform analytics and audit logs.
   - Manage AI credit rules and payment records in Phase 3.

## Planned Routes

- `/login` — Shared login & customer signup
- `/customer/dashboard`
- `/barber/dashboard`
- `/admin/dashboard`

All private routes are already disallowed in `src/app/robots.ts`.

## Security Principles

- Never trust client-side role checks alone — enforce authorization in API routes/server actions **and** PostgreSQL Row-Level Security (RLS) policies.
- Customers must never be able to self-assign `BARBER` or `ADMIN` roles.
- Replace `src/features/favorites/storage.ts` behind a repository interface so logged-in customers sync favorites to PostgreSQL while guests continue using `localStorage`.
