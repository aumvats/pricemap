# PriceMap

See your price everywhere. Enter your product price, get tax-correct pricing for 40+ countries with an embeddable widget — in seconds.

## Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Required environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase anon/public key
   - `NEXT_PUBLIC_APP_URL` — Your deployed app URL (e.g., `https://pricemap.app`)
   - `CRON_SECRET` — Random secret for authenticating cron API calls

3. Run the Supabase migration (see `supabase/` directory).

4. Start the dev server:
   ```bash
   npm run dev
   ```

## Spec

See [PROJECT-1773903417-SPEC.md](./PROJECT-1773903417-SPEC.md) for the full product specification.
