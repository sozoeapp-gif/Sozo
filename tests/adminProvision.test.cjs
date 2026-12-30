const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const ts = require("typescript");
const { readFileSync } = require("node:fs");
const source = ts.transpileModule(
  readFileSync("backend/functions/create-dashboard-user/index.ts", "utf8"),
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } },
).outputText;
function handler(owner = true) {
  let serve;
  const requests = [];
  vm.runInNewContext(source, {
    Response,
    TextEncoder,
    Deno: {
      env: { get: (name) => name },
      serve: (fn) => {
        serve = fn;
      },
    },
    fetch: async (url, options) => {
      requests.push({ url, ...options });
      if (url.endsWith("/user")) return Response.json({ id: "caller" });
      if (url.endsWith("/admin_access_state"))
        return Response.json({
          owner,
          allowed: ["admins.view"],
          roles: [{ key: "support" }],
        });
      return Response.json({ id: "created" });
    },
  });
  return {
    requests,
    send: (input, token = "Bearer caller") =>
      serve(
        new Request("https://example.test", {
          method: "POST",
          headers: { authorization: token },
          body: JSON.stringify(input),
        }),
      ),
  };
}
const payload = {
  email: "staff@example.test",
  password: "unit test only",
  roles: ["support"],
};
test("Provisioning rejects anonymous and non-admin callers before the Auth admin request", async () => {
  const h = handler(false);
  assert.equal((await h.send(payload, "")).status, 401);
  assert.equal((await h.send(payload)).status, 403);
  assert.equal(h.requests.length, 2);
});
test("Provisioning rejects bad email, bad password, duplicate and unknown roles", async () => {
  for (const input of [
    { email: "invalid" },
    { password: "short" },
    { roles: [] },
    { roles: ["support", "support"] },
    { roles: ["unknown"] },
  ]) {
    const h = handler();
    assert.equal((await h.send({ ...payload, ...input })).status, 400);
    assert.equal(h.requests.length, 2);
  }
});
test("Provisioning derives actor from the caller and keeps privileged credentials server-side", async () => {
  const h = handler();
  const response = await h.send({ ...payload, actor: "forged" });
  assert.equal(response.status, 201);
  assert.equal(h.requests.length, 3);
  const creation = h.requests[2];
  assert.equal(creation.headers.apikey, "SUPABASE_SERVICE_ROLE_KEY");
  assert.equal(
    JSON.parse(creation.body).app_metadata.sozo_provision.actor,
    "caller",
  );
  assert.equal((await response.text()).includes(payload.password), false);
});
