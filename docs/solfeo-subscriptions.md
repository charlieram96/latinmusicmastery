# Solfeo Aplicado subscriptions

## Access

A signed-in student can open the first three lessons in course order, including their practice and quiz activities. The current IDs end in `m01-c01`, `m01-c05` and `m01-c06`. The next lesson, `m01-c02`, requires payment. The same account covers Classic and Kids. Other courses remain locked for students. Authors retain access through their administrator role.

The only plan is **Solfeo Aplicado at $19.99 USD per month**. The server picks the price and checks the Stripe price before opening Checkout. A success page or an enrollment record cannot grant access. The server reconciles signed Stripe notifications with the current Stripe subscription, customer, price, latest invoice and billing period.

A paid subscription scheduled for cancellation stays open through the paid period. Expired, incomplete, canceled and past-due plans only get the free lessons. A new payment after cancellation can replace the previous subscription. Old notifications cannot reactivate the former subscription.

## Production release on December 30, 2026

The release requires the authenticated media routes in this build. Keep the storage bucket private during any application rollback. Older builds that use the previous public links cannot play course media.

- [Migration 046](../supabase/migrations/046_solfeo_paywall.sql) was applied once under hosted version `20261230081558`. Do not replay it or run the initial media move again on production.
- The private bucket `course-release-media` contains 6,668 verified files totaling 6,416,103,764 bytes. These include 5,216 current manifest entries and 1,452 files from earlier releases. The move preserved the keys and removed the public originals after verification. All 20 public catalog assets remain available. Seven sampled old links denied access and their signed replacements returned HTTP 206 for byte ranges.
- A private local backup includes the pre-migration public schema, object inventories, source media, SHA-256 checksums, applied SQL and verification results. A hosted database backup was also confirmed before the change.
- An isolated Stripe sandbox and a local Supabase copy were used for Checkout, duplicate checkout protection, cancellation, reactivation, resubscription, renewal, a declined payment and recovery on the same invoice. Short test-only trials triggered billing cycles. The test finalized invoices and attempted payment through the sandbox API. Checkout itself has no trial. Duplicate and out-of-order event deliveries left current access and history intact.
- The live Stripe product is **Solfeo Aplicado**. Its default price is USD 19.99 per month with no trial. The site uses the admin pricing setting (`pricing.base_monthly`) for its dedicated price ID. The former generic price is retained in Stripe for historical subscriptions.
- The existing live webhook now receives `invoice.paid` along with its previous ten events. The live portal permits payment method changes and cancellation at the end of the period. Plan switching is disabled.

## Prepare a staging release

1. Back up the database and Storage. Use a staging Supabase project with a copy of the release assets and an isolated Stripe sandbox. Keep `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` on the server. Set `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for that environment.
2. Apply [migration 046](../supabase/migrations/046_solfeo_paywall.sql) after the previous migrations. This enables the release restrictions, creates the private media bucket and records subscription changes. Deploy the matching application with these policies. Coordinate the switch with the media move so traffic does not reach an incomplete release.
3. Use a Stripe product named **Solfeo Aplicado** with an active, per-unit, licensed monthly USD price of 1,999 cents. Set `STRIPE_SOLFEO_PRICE_ID` or save the price ID under `/admin/pricing`. The environment setting takes precedence over the existing `pricing.base_monthly` fallback. Confirm the product name customers see in Checkout. The old base price has a generic instrument label.
4. Point the [Stripe webhook endpoint](https://docs.stripe.com/billing/subscriptions/webhooks) at `/api/webhooks/stripe`. Keep the existing ticket events. Enable `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.paid` and `invoice.payment_failed`. Use the signing secret for this exact endpoint. Configure the [billing portal](https://docs.stripe.com/customer-management/configure-portal) for payment updates and cancellation at period end. Leave plan switching and quantity changes disabled.
5. Run the following commands from the repo root with the intended Supabase environment. The first command only counts entries in the release manifest. The second **moves existing objects out of public storage** and verifies destination sizes. Run it only after validating the target project and backup. The third checks sample documents and media.

```sh
node scripts/release/privatize-course-media.cjs
node scripts/release/privatize-course-media.cjs --apply
node scripts/release/verify-release.cjs
```

The move uses [Supabase Storage moves](https://supabase.com/docs/guides/storage/management/copy-move-objects) and preserves object keys. The release reader maps protected entries to the private bucket even when the older manifest lists a public source. A stopped move can be resumed. The dry-run count comes from the manifest and stays unchanged after the move. Check that original public URLs no longer serve protected media, including through caches. Review any historical files outside the manifest separately. Previously downloaded copies cannot be revoked.

## Verify before accepting payments

- With a fresh student account, try both worlds and locales. Open the first three lessons, then lesson 1.4, a later module, an exam, a direct media URL and a different course. Check signed-out access too.
- Use Stripe test mode for a successful Checkout, duplicate tabs, a canceled Checkout, a failed renewal, recovery, scheduled cancellation and resubscription. Check retries and out-of-order webhooks. Never use a live card for this test.
- Confirm the student can manage billing from `/dashboard/subscription`. Confirm paid users see the entire Solfeo course and the other courses stay locked. Authorized media links expire after 15 minutes.
- Check `/admin/users` and open a subscriber profile. The current row is in `instrument_subscriptions` under the reserved instrument key `Solfeo Aplicado`. The last twelve changes appear in the profile. The full administrator-only history is in `solfeo_subscription_history`. Duplicate notifications with unchanged status, period and cancellation settings add no entry.
- Before switching live traffic, repeat the configuration and storage checks against the production project with the corresponding live Stripe IDs and secrets. Keep a backup of the previous release. If a rollout must stop, pause new sales and leave the media private while resolving the issue.
