const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { parseEnv } = require("node:util");
const { createAppClient } = require("../packages/api/client.ts");
const { createRequests } = require("../packages/api/requests.ts");

async function check() {
  let project;
  for (const role of ["customer", "driver", "admin"]) {
    const env = parseEnv(readFileSync("apps/" + role + "/.env.local", "utf8"));
    const url = env.EXPO_PUBLIC_SUPABASE_URL;
    const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const client = createAppClient(role, url, key);
    assert.ok(client, "Missing development configuration for " + role);
    const requests = createRequests(role, client);
    project ??= url;
    assert.equal(url, project);
    const res = await fetch(new URL("/auth/v1/settings", url), {
      headers: { apikey: key },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(res.status, 200, role + " Auth settings request");
    assert.ok((await res.json()).external);
    console.log(role + " connected to the shared development Auth API");
    for (const table of ["profiles", "role_memberships"]) {
      const result = await requests.read((db, signal) =>
        db.from(table).select("*").limit(0).abortSignal(signal),
      );
      assert.equal(result.code, "missing", role + " retired table " + table);
    }
    const probe = await client.rpc("has_sozo_role", {
      requested_role: "admin",
    });
    assert.equal(probe.status, 404, role + " retired role function");
    console.log(role + " retired endpoints absent");
  }
}

check().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
