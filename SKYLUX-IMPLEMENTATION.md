# SkyLux CRM implementation notes

## Database

The connected Supabase database already received the first three SQL scripts under drizzle in numeric order through terminal transactions. These are manual scripts outside the Drizzle journal. Do not replay them on this database. Migration 0002 includes demo cleanup and 0003 reconciles one demo commission. Review data-specific statements before using these scripts in another environment.

The original pre-change PostgreSQL archive is pre-1798060601125.dump. The next two checkpoints are pre-1798061507965.dump and pre-1798062347536.dump. Each has an adjacent SHA-256 file in the local SkyLux-backups folder under the operator's home directory. Keep these private. Archive reads and checksums passed. Before applying 0005_deal_reviews.sql through a terminal transaction on Supabase, I verified pre-1798131917621.dump by checksum, archive listing and decoding. Migration 0005 adds the deal review queue. Both 0004 and 0005 are already applied.

I restored the public schema to disposable PostgreSQL 17 and applied 0005 there. The restore stream omitted Supabase-specific pg_attver settings. The archive remains unchanged. This exercise covered 11 leads, 5 contracts, 37 units and 24 logs. It excluded managed schemas and external storage. Compare newer records before any rollback.

In-app JSON restore covers 18 operational tables and preserves account credentials, sessions and audit history. Create a fresh snapshot after migration. Older snapshots missing deal_reviews fail validation. On the isolated copy, restoring after a test edit recovered the U-101 price of EGP 4,410,000 and created a safety snapshot.

## Connected data checks

The latest check showed one active B12-102 link to unit 160. V-18 and W-07 now link to units 178 and 179.
- Omar and Sara now use SALES access. Hany retains SUPER_ADMIN access. The historical EGP 74,000 commission reconciles an existing payslip and must not be paid again.

## Verification and activation

### Deal documents

Open Deals, choose the deal, select Upload document, choose the file and select Attach to deal. PDF, JPEG, PNG and WebP are supported up to 4 MiB. Uploading stages a private object. Only attaching it adds the document to the deal. Cancelling after upload can leave an unlinked private file.

Chrome rejected a mislabeled PDF and accepted a valid one. The integration test used real private Supabase storage with temporary deal rows, verified byte-for-byte downloads and denied another salesperson access. It also checked retry behavior, preservation of both attachments and denial before attachment. Test objects were removed.

### In-app reminders

The bell polls while the page is visible. Task and follow-up alerts cover the next 30 minutes with a ten-minute catch-up window. Unpaid installments and cheques alert finance and administrators up to three days before the due date. A separate overdue alert covers late or bounced payments. These are CRM notifications only.

Migration 0004_skylux_cron.sql was applied after verifying pre-1798131340254.dump. Supabase Cron runs skylux_internal.run_operations() as job skylux-operations every ten minutes, including when the web app is offline. No local runner or Vercel scheduler is needed. The authenticated operations endpoint remains available for manual runs only. CRON_SECRET is still required for HTTP maintenance endpoints.

Check Supabase Cron history or use this read-only query.

```sql
SELECT j.jobname, j.schedule, j.active, r.start_time, r.status, r.return_message
FROM cron.job j LEFT JOIN cron.job_run_details r USING (jobid)
WHERE j.jobname='skylux-operations'
ORDER BY r.start_time DESC LIMIT 10;
```

### Meta Lead Ads

Use META_APP_SECRET, META_PAGE_ACCESS_TOKEN and META_VERIFY_TOKEN in the hosting environment. Legacy FACEBOOK_PAGE_ACCESS_TOKEN and FACEBOOK_VERIFY_TOKEN are also accepted. Verify the app's supported META_GRAPH_VERSION, page access and lead retrieval permissions. Subscribe the page to leadgen using the deployed HTTPS path /api/webhooks/meta-messenger. Send a test lead with full_name or first_name and last_name plus phone_number. Check Leads for source META_AD, the campaign, owner, call task and assignment notification. Retry the same event to verify only one lead exists. Check activity logs for lead.meta_invalid if required data was missing.

The integration suite exercised the actual webhook with test signatures and a simulated Graph API. It covered challenge verification, signature rejection, source and campaign mapping, assignment, deduplication, malformed contact fields and retrieval failure. A live Page event remains unverified. Never commit tokens.

## Repeatable checks

- npm run test:operations runs the integration suite against transaction-local temporary PostgreSQL tables and rolls back. Session identities and Meta responses are simulated. Set TEST_PRIVATE_UPLOAD=1 for disposable Supabase uploads and cleanup.
- node --import tsx --test tests/skylux.test.ts covers phone normalization, Cairo time, reporting dates, stage and role boundaries, and missing signatures.
- npx tsx tests/verify-skylux.ts checks the connected demo's December 2026 analytics, contract links and user totals.
- npm run build checks compilation and types.

## Verification results

The production build, six unit tests, connected demo checks and operations suite with private uploads passed. ESLint reported 83 warnings and zero errors. Integration tests covered duplicate imports, holds, reminder retries, leave overlap, clock-out, payroll through payment, installment and payroll retries, discount commission calculations and release on approved cancellation.

On the restored copy, Omar submitted a discount and could not approve it. Khaled approved it under Deals > Discount and cancellation requests. The saved price was EGP 4,300,000 and commission was EGP 107,500. Browser checks covered six roles, reserved inventory, HR date persistence, Arabic search and a quotation PDF. Excel and print-view PDF row counts matched across seven screens in English and Arabic.

## Remaining live checks

Application changes await deployment. Live Meta Page and chatbot credentials were unavailable. Real payment settlement, device GPS, external sharing, native print dialogs and full Supabase disaster recovery were outside the test run. Role checks sampled access paths and do not exhaust all combinations.
