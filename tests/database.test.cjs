const { PGlite } = require("@electric-sql/pglite");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const migrations = require("node:fs")
  .readdirSync("backend/migrations")
  .filter((file) => file.endsWith(".sql"))
  .sort()
  .map((file) => readFileSync("backend/migrations/" + file, "utf8"));
const checks = readFileSync("backend/tests/identity.sql", "utf8");

for (const seeded of [false, true]) {
  test(
    "Identity and permissions on " +
      (seeded ? "existing Auth users" : "empty database"),
    async () => {
      const db = new PGlite();
      try {
        await db.exec(`
        create role anon; create role authenticated; create role service_role;
        create schema auth;
        grant usage on schema auth to anon, authenticated;
        create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb,raw_app_meta_data jsonb,banned_until timestamptz,last_sign_in_at timestamptz);
        create table auth.sessions(id uuid primary key,user_id uuid,not_after timestamptz);
        create function auth.jwt() returns jsonb language sql stable as $$
          select nullif(current_setting('request.jwt.claims',true),'')::jsonb $$;
        create function auth.uid() returns uuid language sql stable as $$
          select (auth.jwt()->>'sub')::uuid $$;
      `);
        if (seeded)
          await db.exec("insert into auth.users(id) values(gen_random_uuid())");
        await db.exec(migrations[0]);
        await db.exec("begin;" + checks + "rollback;");
        for (const table of ["profiles", "role_memberships"]) {
          const result = await db.query(
            "select count(*)::int as n from public." + table,
          );
          assert.equal(result.rows[0].n, Number(seeded));
        }
        if (seeded) {
          await assert.rejects(db.exec(migrations[1]), /requires empty tables/);
          assert.equal(
            (await db.query("select id from public.profiles")).rows.length,
            1,
          );
        } else {
          await db.exec(migrations[1]);
          await db.exec(readFileSync("backend/tests/empty.sql", "utf8"));
          await db.exec("insert into auth.users(id) values(gen_random_uuid())");
          await db.exec(migrations[2]);
          await db.exec(
            "begin;" +
              readFileSync("backend/tests/mobile.sql", "utf8") +
              "rollback;",
          );
          for (const migration of migrations.slice(3)) {
            if (migration.includes("create table sozo_private.admin_users")) {
              await db.exec(`insert into auth.users(id,email_confirmed_at,raw_app_meta_data) values ('11111111-1111-4111-8111-111111111111',now(),'{"sozo_admin":true}');
 insert into auth.sessions values ('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111',null);`);
            }
            await db.exec(migration);
          }
          await db.exec(
            "begin;" +
              readFileSync("backend/tests/driver_review.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/driver_availability.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/driver_files.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/document_rules.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/mobile_center.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/access_switches.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/main_admin.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/directory_dates.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/admin_management.sql", "utf8") +
              "rollback;begin;" +
              readFileSync("backend/tests/admin.sql", "utf8") +
              "rollback;",
          );
          await db.exec(
            "begin;" +
              readFileSync("backend/tests/logins.sql", "utf8") +
              "rollback;",
          );
        }
      } finally {
        await db.close();
      }
    },
  );
}
