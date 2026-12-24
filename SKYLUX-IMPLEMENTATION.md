# SkyLux CRM implementation notes

## Database

The connected Supabase database already received the three SQL scripts under drizzle in numeric order through terminal transactions. These are manual scripts outside the Drizzle journal. Do not replay them on this database. Migration 0002 includes demo cleanup and 0003 reconciles one demo commission. Review data-specific statements before using these scripts in another environment.

The original pre-change PostgreSQL archive is pre-1798060601125.dump. The next two checkpoints are pre-1798061507965.dump and pre-1798062347536.dump. Each has an adjacent SHA-256 file in the local SkyLux-backups folder under the operator's home directory. Keep these private. Archive reads and checksums passed. A restore rehearsal is still needed in an isolated database with the required Supabase roles and extensions. Compare data added after the checkpoint before any rollback. PostgreSQL archives exclude external storage objects. The in-app JSON restore covers only a subset of tables.

## Records requiring business confirmation

- B12-102 appears on both SLX-DL-2026-03 and SLX-DL-1543. The former has payroll and ledger history. The latter links to sold unit 160. Verify both signed contracts and unit assignments before correcting either.
- V-18 and W-07 refer to missing unit IDs 139 and 140 respectively. Confirm the correct inventory records before linking.
- Omar and Sara now use SALES access. Hany retains SUPER_ADMIN access. The historical EGP 74,000 commission reconciles an existing payslip and must not be paid again.

## Verification and activation

### Deal documents

Open Deals, choose the deal, select Upload document, choose the file and select Attach to deal. PDF, JPEG, PNG and WebP are supported up to 4 MiB. Uploading stages a private object. Only attaching it adds the document to the deal. Cancelling after upload can leave an unlinked private file.

Chrome rejected a mislabeled PDF and accepted a valid one. The integration test used real private Supabase storage with temporary deal rows, verified byte-for-byte downloads and denied another salesperson access. It also checked retry behavior, preservation of both attachments and denial before attachment. Test objects were removed.

### In-app reminders

The bell polls while the page is visible. Task and follow-up alerts cover the next 30 minutes with a ten-minute catch-up window. Unpaid installments and cheques alert finance and administrators up to three days before the due date. A separate overdue alert covers late or bounced payments. These are CRM notifications only.

For local operation, run npm run reminders:local alongside npm run dev. The runner calls the local operations endpoint immediately and every ten minutes, using PORT or 3000. It writes notifications, expires holds and closes incomplete prior-day attendance in the configured database. Stop with Ctrl+C. Do not run it against a shared database for testing.

For production, deploy vercel.json with CRON_SECRET configured on a plan supporting the ten-minute schedule. Check the authenticated /api/cron/operations invocation counts in the response and verify delivery under a test identity. The integration suite exercised the handler twice on temporary tables and checked notification queries. No live scheduling was enabled during verification.

### Meta Lead Ads

Use META_APP_SECRET, META_PAGE_ACCESS_TOKEN and META_VERIFY_TOKEN in the hosting environment. Legacy FACEBOOK_PAGE_ACCESS_TOKEN and FACEBOOK_VERIFY_TOKEN are also accepted. Verify the app's supported META_GRAPH_VERSION, page access and lead retrieval permissions. Subscribe the page to leadgen using the deployed HTTPS path /api/webhooks/meta-messenger. Send a test lead with full_name or first_name and last_name plus phone_number. Check Leads for source META_AD, the campaign, owner, call task and assignment notification. Retry the same event to verify only one lead exists. Check activity logs for lead.meta_invalid if required data was missing.

The integration suite exercised the actual webhook with test signatures and a simulated Graph API. It covered challenge verification, signature rejection, source and campaign mapping, assignment, deduplication, malformed contact fields and retrieval failure. A live Page event remains unverified. Never commit tokens.

## Repeatable checks

- npm run test:operations runs the integration suite against transaction-local temporary PostgreSQL tables and rolls back. Session identities and Meta responses are simulated. Set TEST_PRIVATE_UPLOAD=1 for disposable Supabase uploads and cleanup.
- node --import tsx --test tests/skylux.test.ts covers phone normalization, Cairo time, reporting dates, stage and role boundaries, and missing signatures.
- npx tsx tests/verify-skylux.ts checks the connected demo's December 2026 analytics, contract links and user totals.
- npm run build checks compilation and types.

## Remaining checks

Chrome exercised owner and sales calendars, finance routing, overdue filtering and commission selection. The integration suite also checked exclusive holds, import deduplication, cancellation self-approval denial and leave approval rules. A full payroll cycle, real payment settlement, a full restore, client-side sharing and every role combination have not been exercised. Discount and cancellation permissions do not include a pending request inbox. The application has not been deployed.
