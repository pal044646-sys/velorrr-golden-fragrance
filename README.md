# ITTRAFA Storefront

ITTRAFA is a TanStack Start storefront for [ittrafa.in](https://ittrafa.in). Cloudflare Workers serves the storefront and server functions. Supabase stores the catalog, orders, reviews, and support conversations. Razorpay handles online payments.

## Local development

Use Node.js 22.12 or later and npm. Install from the npm lockfile and copy `.env.example` to `.env.local` before filling in the values for your environment.

```sh
npm ci
npm run dev
npm run typecheck
npm test
```

The repository's `.env` contains Lovable's public Supabase configuration. Keep private values in an ignored local file or Cloudflare secrets.

## Supabase and payment configuration

| Variable | Where it is used |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Build-time public browser configuration |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Worker runtime catalog and authentication |
| `SUPABASE_SERVICE_ROLE_KEY` | Worker secret for checkout, store settings, reviews, and support |
| `RAZORPAY_KEY_ID` | Worker runtime checkout configuration |
| `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Worker secrets for payment and webhook verification |
| `AI` | Cloudflare Workers AI binding for the concierge, declared in `wrangler.jsonc` |
| `LOVABLE_DB_MIGRATION_URL` | Operator or CI database connection for applying migrations |

Use the same Supabase project for the browser and Worker. Apply the SQL migrations in `drizzle/migrations` to that database, using `npx drizzle-kit migrate` with `LOVABLE_DB_MIGRATION_URL` set in your shell. Verify the migration state before running against an existing database. Migration 0005 sets the Ittrafa store name and the `ITT-` prefix for new orders. Migration 0006 adds 30 ml combo and 10 ml trial bottle variants with zero initial stock. Set the actual bottle counts per fragrance in Supabase before selling the sets. Their prices are set per box in `src/lib/offers.ts`.

Configure the Razorpay webhook at `https://ittrafa.in/api/public/razorpay-webhook` for `payment.captured`, `order.paid`, and `payment.failed`. Set its signing secret on the Worker. Verify successful and failed payments, retries, stock updates, and delayed webhook delivery in test mode before enabling live payments.

Before publishing customer signup, apply migration `0008_remove_first_signup_admin` to remove automatic admin assignment without changing existing roles. In Supabase Auth, allow the storefront's exact `/account` and `/reset-password` redirect URLs and confirm that confirmation and recovery emails arrive. Customer profiles store the display name in Supabase Auth user metadata. Order tracking still uses the order number and private access code.

## Deploy on Cloudflare Workers

1. Add `ittrafa.in` as an active Cloudflare zone in the account that owns the Worker. The root `wrangler.jsonc` binds the Worker to the apex domain as a Custom Domain. Resolve any conflicting records before binding it and retain existing mail records.
2. Set the public Vite variables in the build environment. Add server variables and secrets to the Worker under **Settings → Variables and Secrets**. For a first deployment, create the Worker with the name `ittrafa-storefront` before adding secrets. Never copy service-role or signing secrets into a `VITE_` variable.
3. Build and validate the Worker bundle locally.

   ```sh
   npm run deploy:check
   ```

4. Run `npx wrangler login` and `npm run deploy` when ready to publish. For Workers Builds, use `npx wrangler deploy` as the deploy command. You can leave the dashboard build command empty because Wrangler builds the application before uploading.

Wrangler runs the Vite/Nitro build and uploads the resulting Worker and static assets from `.output`. The root config specifies the entry point so deployment works from a clean checkout. If you also serve `www.ittrafa.in`, set up a permanent redirect to the apex in Cloudflare that preserves the path and query string.

## Search indexing and launch checks

- Visit `https://ittrafa.in/robots.txt` and `https://ittrafa.in/sitemap.xml` after deployment. The sitemap includes the public storefront pages and reads active product slugs from Supabase. Canonical URLs use the apex domain.
- Verify the domain in [Google Search Console](https://search.google.com/search-console) and submit `https://ittrafa.in/sitemap.xml`. Use URL Inspection on the homepage and a product URL. Search engines decide when URLs enter their indexes.
- Add real support contact information and approve the shipping, returns, privacy, and terms copy before accepting live orders. These draft policy routes have `noindex`. When approved, update the policy pages and their entries in `src/lib/site-url.ts`.
- Test storefront browsing, cart, checkout, guest order tracking, and support against the production configuration before announcing the launch.

The project also syncs to the [Lovable editor](https://lovable.dev/projects/73a54318-a061-4874-82da-fdc315f90414). Preserve published Git history on the connected branch.
