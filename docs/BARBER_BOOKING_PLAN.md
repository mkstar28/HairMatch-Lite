# Future Barber Shop Booking Plan (Phase 2)

> **Status:** Documentation only. Phase 1 shows only a labeled "Coming Soon" card with zero fake bookings, ratings, or live queue counts.

## Core Modules

### 1. Barber Shop Discovery
- Map and list search by user location or area name.
- Shop profiles showing services, pricing, opening hours, available slots, live queue count, and authorized Google rating/review data.

### 2. Planned Shop Profile Fields
`id`, `name`, `owner_id`, `address`, `latitude`, `longitude`, `contact_info`, `services`, `working_hours`, `staff_capacity`, `approval_status`, `booking_enabled`, `google_place_id`, `rating_provider_ref`.

### 3. Appointment Booking & Double-Booking Prevention
- Flow: Select shop → service → date/time slot → confirm.
- Wrap slot reservations in a PostgreSQL transaction with row locking or an exclusion constraint covering `(shop_id, staff_id, time_range)` so concurrent requests cannot double-book the same slot.
- Compute available slots dynamically from working hours, service duration, existing bookings, and staff capacity.

### 4. Live Queue
- Track both scheduled appointments and walk-in customers separately.
- Authorized shop staff mark queue entries as `waiting`, `in_chair`, `completed`, or `cancelled`.
- Estimate waiting time strictly from actual remaining service durations and active chairs.

### 5. Google Maps & Places Integration
- Wrap map/places calls behind a provider abstraction so vendors can be swapped later.
- Store only `google_place_id` references where required by provider terms.
- Follow Google attribution requirements; never scrape reviews or fabricate ratings.
- Restrict API keys by HTTP referrer / server IP and set billing/usage quotas.

### 6. Proposed Database Entities
- `users` / `user_profiles` / `roles`
- `barber_shops` / `shop_staff`
- `services` / `working_hours` / `availability_exceptions`
- `bookings` / `queue_entries`
- `favorite_hairstyles`
- `audit_logs`
