# Operations and recovery

Run npm install, npm run build and npm test with a MongoDB replica set binary available to mongodb-memory-server (MONGOMS_SYSTEM_BINARY may point to a local mongod). The tests create disposable databases and start the built app on loopback. Production requires a replica set or compatible Atlas cluster for transactions. Check index creation and duplicate records before rollout.

Before enabling permanent deletion, verify Atlas backup retention and a recent successful snapshot. Restore to a separate restricted cluster, never over production. Check collection counts, indexes, tenant settings, product totals and sample order histories against the snapshot time. Disable outbound integrations during drills. Validate cross-store access in isolation. Record restore time and recovery point. Only migrate approved changes after a fresh snapshot. Remove the temporary restore according to retention policy. The local BSON round trip does not certify Atlas backups.

Store deletion removes scoped operational data and domain mappings, reserves old QR slugs, retains audit records and does not remove external DNS or Vercel bindings. The built-in royal route is protected. Check external domains separately. Roll back code via a previously verified Vercel deployment. Code rollback cannot undo deletion.

Branches and gateway flags reserve future entitlements. Preserve the existing single-store default. A later branch rollout should scope catalog overrides, availability, delivery hours and immutable order snapshots by tenantId and branchId. Payment integration requires verified provider callbacks before marking an order paid.
