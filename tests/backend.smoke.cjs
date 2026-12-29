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
    assert.equal((await client.rpc("mobile_session")).status, 404);
    const session = await client.rpc("mobile_access", { app_name: "customer" });
    assert.ok(
      [401, 403].includes(session.status),
      role + " anonymous session rejected: " + session.status,
    );
    console.log(role + " private profile access blocked without Firebase");
    if (role === "admin") {
      for (const [rpc, args] of [
        ["admin_access_state", {}],
        ["admin_directory", { section: "admins" }],
        [
          "manage_admin_access",
          {
            operation: "invalid",
            target: "",
            title: "",
            selected: [],
            expected: {},
          },
        ],
      ]) {
        const { status } = await client.rpc(rpc, args);
        assert.ok(
          [401, 403].includes(status),
          rpc + " denied to anonymous callers: " + status,
        );
      }
      const response = await fetch(
        new URL("/functions/v1/create-dashboard-user", url),
        {
          method: "POST",
          headers: { apikey: key, "Content-Type": "application/json" },
          body: "{}",
          redirect: "error",
          signal: AbortSignal.timeout(15000),
        },
      );
      assert.ok(
        [401, 403].includes(response.status),
        "Anonymous provisioning rejected: " + response.status,
      );
      console.log(
        "Anonymous dashboard reads, writes and provisioning rejected",
      );
    }
  }
}

check().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
