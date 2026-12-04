# ODL MOCK — Your Board Exam. Before the Board Exam.

Presented by **ODISHA LEARNERS**.  
Bilingual (Odia + English) educational platform for Odisha board students, built with Next.js (App Router), TypeScript, Tailwind CSS, MongoDB Atlas, S3/R2 private PDF storage, `pdf-lib` (with embedded `Noto Sans Oriya`), and connected to the included **Beta Payment Gateway**.

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:
- `MONGODB_URI`: MongoDB Atlas connection string
- `MONGODB_DB`: `odl_mock`
- `APP_URL`: `http://localhost:3000` (or your production URL)
- `STORAGE_*`: Cloudflare R2 or AWS S3 private bucket credentials
- `BETA_GATEWAY_URL` & `BETA_GATEWAY_API_KEY`: URL and API key of your deployed `payment-gateway/` service

Initialize database indexes, schema validation, and default 6 categories:

```bash
npm run db:indexes
npm run db:seed
```

Create your first admin account (public admin registration is disabled):

```bash
npm run create-admin -- admin@odishalearners.in --superadmin
```

Run locally:

```bash
npm run dev
```

## 2. Payment Gateway Setup (`payment-gateway/`)

The attached Beta Payment Gateway is included inside `payment-gateway/beta_payment_gateway-main/`.
1. Deploy `payment-gateway/beta_payment_gateway-main/` to Railway/Render/VPS (Node.js service).
2. Sign up on `/dashboard` of the payment gateway to get your `API_KEY` and set your Webhook URL to:
   `https://YOUR_ODL_MOCK_DOMAIN/api/webhooks/beta-payment`
3. Set `BETA_GATEWAY_URL` and `BETA_GATEWAY_API_KEY` in ODL MOCK's environment variables.

## 3. Deploy to Railway / Heroku / VPS

- **Railway**: Push repo or upload zip; `railway.json` runs `npm run db:indexes && npm start`. Add all `.env.example` variables in Railway Variables.
- **Heroku**: `Procfile` runs `web: npm start`. Run `heroku run npm run db:indexes && heroku run npm run db:seed` after first deploy.
- **VPS (Docker)**:
  ```bash
  docker build -t odl-mock .
  docker run -p 3000:3000 --env-file .env.local odl-mock
  ```

## 4. Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
