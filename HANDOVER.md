# Thanh Mai — RC1 handover
## Architecture
Browser-native HTML/CSS/JS in web/, Cloudflare Worker API in worker/, D1 relational storage plus versioned invitation JSON, R2 private image storage. scripts/build.mjs bundles the deployable Worker; drizzle/ contains additive migrations. scripts/test.mjs exercises API behavior independently of production; scripts/dev.mjs is a synthetic local emulator, never deploy it.
## Operations and transfer
1. Retain current Git commit and deployment ID, and record the hosting owner, domain/URL, environment bindings and ADMIN_EMAIL secret separately from source. Never share credentials in Git or documentation.
2. Before a commercial migration or destructive change, arrange an authorized D1 export and R2 object backup; include invitation data, publication snapshots, RSVP and order data. Record schema migration state and verify restore in an isolated environment. Do not introduce a production reset. The new commerce migration only adds tables/indexes.
3. Transfer source with LICENSE notices, installation steps, change history and tests; media/customer data only after explicit authorization and a suitable data-transfer agreement. Reconfigure identity and payment with the destination operator. A source package is not automatically a transfer of hosting ownership or user data.
4. Execute npm test and npm run build with Node 24. Run npm run dev only locally for synthetic tests; never deploy the local mock identity. Deploy Worker with D1/R2 bindings and apply migrations in order. Confirm existing invitations still load; validate own-account isolation, admin permissions, draft/publish/RSVP, and sandbox order activation. If regression, restore previous code deployment; additive tables may remain. Do not remove them when rolling back.
## Production release gates
- Keep the Site private until owner approves external guest access. Establish independent customer authentication, authorization and identity recovery.
- Define customer-facing privacy notice, consent, retention, correction/deletion, export, and support policies; approve actual hosting and data-transfer arrangements. RSVP retention and media purge are not automated.
- Confirm commercial rights for brand, images, fonts and customer uploads; no competitor asset copying. Verify licenses and ownership with the restaurant.
- Contracts, accounting, real payment provider integration, signature verification, refunds, reconciliation and anti-abuse controls require separate approval and testing. Sandbox order prices and package durations are proposals, not a published commercial tariff. Do not turn on real transactions.
- Test browser/device coverage (physical iOS/Android, low-memory, poor connections), accessibility, load and security review. Validate backups and disaster recovery. The private pilot is not yet a commercial release.

## Customer enrollment and manual activation

Before rollout, back up D1 and rehearse 0003_accounts.sql on a copy. Apply the migration in a transaction with the other migrations in sequence. Verify order counts, unique pending index and foreign keys. This migration rebuilds orders to extend the status check. Historical paid_test rows remain separate. Only admin can grant active status. Neither status proves payment.

Validate PBKDF2-SHA256 (600000 iterations), CPU budget, trusted host headers and Secure cookie forwarding on staging before enrolling users. Provide an identity recovery process before commercial use. No OTP or reset endpoint is included. Customer enrollment does not replace the private Site gate or ADMIN_EMAIL.
