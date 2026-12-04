# ODL MOCK — Project Status

## Implemented Features
- **Reference-Matched Homepage**: Header (ODL MOCK logo, Search, Animated Menu Drawer), 16:9 Admin-managed Banner Slider (max 5 active), YouTube & Telegram quick-link cards (no WhatsApp), Search bar, 2-column Categories grid (6 default categories: Syllabus, Books, Mock Test, Chapter-wise MCQ Practice, Sample Paper, PYQ Bank), Premium promotional banner, Floating capsule bottom nav, and water-drop ripple touch effect (`prefers-reduced-motion` respected).
- **Bilingual (Odia + English)**: `LanguageProvider` (`EN` / `ଓଡ଼ିଆ`), `Inter` + `Noto Sans Oriya` web fonts, and embedded `NotoSansOriya-Regular.ttf` / `NotoSansOriya-Bold.ttf` in `public/fonts/` for `pdf-lib`.
- **MongoDB Atlas Schema & Scripts**: `npm run db:indexes` (18 collections, unique/TTL indexes, `collMod` validation), `npm run db:seed` (6 default categories + `websiteSettings`), `npm run create-admin`.
- **Auth & Security**: `bcryptjs` (cost 12), DB-backed `httpOnly` SHA-256 session cookies, email verification, forgot/reset password (revokes all sessions), MongoDB rate limiting, Zod validation on all APIs.
- **Flexible Content & Private PDFs**: Option A (PDF only), Option B (Sanitized Rich Text), Option C (Both), S3/R2 private storage, watermarked PDF streaming (`ODL MOCK + masked email + timestamp`), policy-enforced download URLs.
- **Quiz Engine**: Immutable quiz versions, 2–6 option MCQs, instructions page, one-question-per-screen attempt UI, palette, mark for review, timer + auto-submit, idempotent server-side scoring with `E11000` race handling, question-wise review, and A4 Question Paper PDF export (`answerKey=true|false`).
- **Admin Panel**: Overview, 16:9 Banners with live preview, Categories, Academics (Class/Subject/Chapter), Content (Text/PDF/Both), PDF Manager, Quizzes & Questions, Students & Entitlements, Activity Logs, Website Settings (YouTube/Telegram URLs, legal pages, Premium pricing).
- **Payment Gateway Integration**: `EntitlementGrantor` interface + `BetaGateway` client (`/api/payments/create`, `/api/payments/[orderId]`, `/api/webhooks/beta-payment` with `X-BBH-Signature` HMAC-SHA256 verification) + companion `payment-gateway/` source.

## Tests Included (`tests/`)
- `tests/scoring.test.ts`
- `tests/access-policy.test.ts`
- `tests/payment-webhook.test.ts`
- `tests/odia-pdf.test.ts`

## Verification Note
- In this offline sandbox environment, outbound network / `npm install` is disabled, so `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` have not been executed inside the sandbox. Run them after `npm install` on your machine or CI.
