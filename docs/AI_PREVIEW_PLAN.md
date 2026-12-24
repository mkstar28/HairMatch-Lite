# Future AI Hairstyle Preview Plan (Phase 3)

> **Status:** Documentation only. Phase 1 does not upload user photos, run AI generation, or collect payments.

## Future User Journey
1. Customer logs in.
2. Customer selects a hairstyle from the catalog or quiz recommendations.
3. Customer uploads a front-facing photo after reviewing an explicit privacy & consent prompt.
4. Backend requests virtual hairstyle generation from a provider-independent AI adapter.
5. Customer compares original vs. preview image (before/after slider).
6. Customer saves or downloads the generated preview.
7. Additional previews consume server-verified credits.

## Credits & Payments
- 1 free preview per eligible verified customer account.
- Paid credit packs processed via Razorpay (or another suitable provider) with signed webhook verification.
- Credit balance ledger stored server-side only — never trust client-submitted credit deductions.

## Privacy, Security & Cost Controls
- Keep all AI provider API keys exclusively on the server.
- Store uploaded and generated images in private object storage with short-lived signed URLs.
- Give users immediate one-click photo and preview deletion.
- Enforce clear retention limits (e.g., auto-delete raw uploads after processing unless saved by user).
- Track generation status (`queued`, `processing`, `succeeded`, `failed`), per-request cost, rate limits, and abuse protection.
