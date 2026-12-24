# Google Analytics 4 (GA4) Setup Guide

HairMatch Lite works normally **without** Google Analytics configured. To enable optional, consent-gated analytics:

## 1. Create a GA4 Property
1. Go to [Google Analytics](https://analytics.google.com/) and sign in.
2. Open **Admin → Create → Property**.
3. Name it `HairMatch Lite`, select your reporting time zone and currency, and complete setup.

## 2. Create a Web Data Stream
1. Inside the new property, go to **Data streams → Add stream → Web**.
2. Enter your deployed website URL (e.g., `https://your-domain.com`) and stream name.
3. Copy the **Measurement ID** (format: `G-XXXXXXXXXX`).

## 3. Configure the Environment Variable
- **Local development:** add this to `.env.local` (never commit `.env.local`):
  ```env
  NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
  ```
- **Vercel deployment:** go to **Project Settings → Environment Variables**, add `NEXT_PUBLIC_GA_MEASUREMENT_ID`, and redeploy.

## 4. Custom Events Already Wired in Code
All custom events are defined in `src/features/analytics/analytics.ts` and only fire **after** the user clicks **Accept Analytics**:

| Event Name | Safe Parameters |
|---|---|
| `hairstyle_viewed` | `hairstyle_id`, `maintenance_level` |
| `catalog_search` | `result_count`, `has_query` (no search text!) |
| `catalog_filter_used` | `filter_type`, `filter_value` |
| `quiz_started` | `entry_point` |
| `quiz_completed` | `face_shape`, `hair_type`, `hair_length`, `maintenance`, `style_preference`, `result_count` |
| `favorite_added` | `hairstyle_id` |
| `favorite_removed` | `hairstyle_id` |
| `language_selected` | `locale` |
| `booking_interest` | `source` |
| `ai_preview_interest` | `source` |

No names, emails, phone numbers, photos, or free-text search queries are transmitted.

## 5. Verify Events Using GA4 DebugView
1. Install the Google Analytics Debugger Chrome extension (or open with debug mode).
2. Visit your site, click **Accept Analytics** on the consent banner, browse a hairstyle, and complete the quiz.
3. In GA4, open **Admin → DebugView** and confirm each event arrives once with expected parameters.

## 6. View Reports
- **Daily / Monthly users & sessions:** **Reports → Acquisition / Engagement → Overview**
- **Device categories:** **Reports → Tech → Tech details**
- **Traffic sources:** **Reports → Acquisition → Traffic acquisition**
- **Custom events:** **Reports → Engagement → Events** or build a custom table under **Explore → Free-form**.
