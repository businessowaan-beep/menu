# Operations and recovery

Run npm install, npm run build and npm test with a MongoDB replica set binary available to mongodb-memory-server (MONGOMS_SYSTEM_BINARY may point to a local mongod). The tests create disposable databases and start the built app on loopback. Production requires a replica set or compatible Atlas cluster for transactions. Check index creation and duplicate records before rollout.

Before enabling permanent deletion, verify Atlas backup retention and a recent successful snapshot. Restore to a separate restricted cluster, never over production. Check collection counts, indexes, tenant settings, product totals and sample order histories against the snapshot time. Disable outbound integrations during drills. Validate cross-store access in isolation. Record restore time and recovery point. Only migrate approved changes after a fresh snapshot. Remove the temporary restore according to retention policy. The local BSON round trip does not certify Atlas backups.

Store deletion removes scoped operational data and domain mappings, reserves old QR slugs, retains audit records and does not remove external DNS or Vercel bindings. Deleting royal also retires its storefront and reserves its slug. Check external domains separately. Roll back code via a previously verified Vercel deployment. Code rollback cannot undo deletion.

Branches and gateway flags reserve future entitlements. Preserve the existing single-store default. A later branch rollout should scope catalog overrides, availability, delivery hours and immutable order snapshots by tenantId and branchId. Payment integration requires verified provider callbacks before marking an order paid.

## Verification scope for the store settings release

Run npm ci with current Node 22, then npm run build and npm test. For the complete browser pass set MENU_E2E=1 with Playwright Chromium installed, or CHROME_CHANNEL=chrome for an installed Chrome. Browser tests use an isolated replica set, local fixtures and test-results/. No live orders, tenant deletions or outbound messages are needed.

| Severity | Finding | Change and check |
| --- | --- | --- |
| High | A legacy route did not enforce tenant availability. Concurrent initial counter creation could fail. | Enforce active tenants on royal, retire slugs on confirmed deletion, retry duplicate counter creation and check parallel submissions in tests/stores.cjs. |
| High | Category changes could be partially applied and disabled categories could be ordered. | Use transactional writes and tenant-scoped validation in app/api/admin and app/api/orders. Verify rollback, visibility and audit isolation. |
| High | Known dependency advisories | Update Next.js and MongoDB dependencies, commit a lockfile and check npm audit. This check only covers published advisories. |
| Medium | History truncation distorted reports. Alias resolution could stop at the layout. | Stream projected rows, paginate results and test over 5,000 orders. Exercise alias redirects and expired subscriptions. |
| Medium | Operational settings appeared on order lists, category ordering and mobile navigation were confusing, and transparent logos lacked contrast. | Separate settings by feature in app/royal/admin, keep kitchen access on orders, review responsive screenshots and compare QR pixels with the generated source. |

Local results do not certify live DNS, Atlas snapshots, external messaging, browser background delivery, actual receipt printers, physical QR scanning or sustained production load. Retest these independently. Theme and print changes do not remove a background embedded in a source logo.
