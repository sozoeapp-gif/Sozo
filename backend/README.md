# Sozo-Dev · Identity and access

Sozo-Dev has zero application tables. [Migration 20261225000200](migrations/20261225000200_retire_empty_identity.sql) retired the empty schema through the dashboard and recorded its version in the same transaction. The dashboard showed zero Auth users and zero rows in all four tables before cleanup. No backup was taken. The project name, URL, keys and managed tables remain unchanged. Finalize names and relationships when authentication begins in P02. Keep the two historical migrations in order. The first migration is [20261225000100](migrations/20261225000100_identity_access.sql). The local CLI targets this project directly over verified TLS. No dashboard token or linked production project is needed.

## Historical access model · retired

| Resource | Access |
| --- | --- |
| public.profiles | Auth signup creates one profile with a blank name. Existing identities are backfilled. Signed-in users read their own profile and edit only their display name. Restricted users retain self-read for S10. |
| public.role_memberships | Read only your active grants. Customers are the baseline. A completed, unrestricted profile can start driver onboarding. This does not approve a driver or vehicle. |
| sozo_private.staff_invitations | Only trusted operators can issue invitations. Verified matching email, completed profile, active account, unexpired unused invitation and MFA level aal2 are required. The invitation supplies reviewer or admin. No mail is sent by the migration. |
| sozo_private.audit_events | Server-side change trail with IDs, operation and role. Client reads and writes are blocked. No raw names, credentials or email copies. |

Staff grants are hidden below aal2. Revoke a membership to remove accepted access. Revoking an unused invitation blocks acceptance. A restricted account has no usable roles. A staff grant alone does not expose other profiles. The dashboard team and app staff are separate. Add narrowly scoped operations and fresh verification for sensitive staff actions in later migrations.

## Migration workflow

Use Node 22 and the locked CLI via npm ci. Keep ordered SQL in backend/migrations. The [runner](migrate.cjs) stages copies in a temporary supabase/migrations directory for each command. This avoids a second versioned history. Use one deployer at a time.

1. Run npm run test:database. Local PostgreSQL tests simulate Auth functions and run from empty and seeded databases. Review SQL and grants before deployment.
2. For hosted commands, provide PGPASSWORD privately in the deployment session and set PGSSLROOTCERT to the path of the official [Supabase database certificate](https://supabase.com/docs/guides/platform/ssl-enforcement). Never use EXPO_PUBLIC variables for these. Clear credentials after use.
3. Run npm run db:list and npm run db:plan. Stop if the project or pending files differ from the expected change. Only run npm run db:apply for an approved batch. It confirms automatically and skips Vault and seed data.
4. Repeat list and plan, then run npm run db:verify. This runs [empty schema checks](tests/empty.sql) inside a transaction rolled back on success or failure. Never run this SQL directly without a rollback wrapper. Use only the designated development database.
5. Run npm run check:backend to verify public API access boundaries, then npm run check with all three servers. Update [client types](../packages/types/database.ts), API helpers and checks when P02 adds new tables. The old helpers and types in backend/history are reference examples only.

## Recovery

Keep existing history intact. The retirement migration rejects populated databases and must never be used to clear live data. The [old role tests](tests/identity.sql) run only against the historical schema in isolated tests.

## Verification before retirement

On Sozo-Dev, the initial dry run listed only identity_access. The hosted rollback rehearsal passed, followed by application and a second successful rollback suite. Four tables had RLS enabled. Auth users, profiles and audit events were empty after testing. CLI history matched the local version with no pending migration. The authenticated tests simulate database roles and JWT claims. They do not substitute for Google OAuth, real MFA enrollment, or session tests.
