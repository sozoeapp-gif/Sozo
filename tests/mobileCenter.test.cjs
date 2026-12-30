const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
function load(name, imports) {
  const exports = {};
  const src = readFileSync("packages/api/" + name + ".ts", "utf8");
  vm.runInNewContext(
    ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    { exports, require: (key) => imports[key] },
  );
  return exports;
}
for (const role of ["customer", "driver"]) {
  test(
    role + " preferences use a private fallback until the first confirmed save",
    async () => {
      const key = "sozo:updates:v1:" + role + ":one";
      const old = { booking: true, payments: false, news: false };
      const next = { booking: false, payments: true, news: true };
      const memory = new Map([[key, JSON.stringify(old)]]);
      let prefs = null,
        fail = true;
      const { notificationPreferences } = load("preferences", {
        "@react-native-async-storage/async-storage": {
          __esModule: true,
          default: {
            getItem: async (k) => memory.get(k) ?? null,
            removeItem: async (k) => memory.delete(k),
          },
        },
      });
      const call = async (op, payload) => {
        assert.equal(op, "preferences");
        if (payload) {
          if (fail) throw Error("offline");
          prefs = payload.preferences;
        }
        return { preferences: prefs };
      };
      const store = notificationPreferences(role, "one", call);
      assert.equal((await store.read()).payments, false);
      assert.equal(
        (await notificationPreferences(role, "two", call).read()).payments,
        true,
      );
      await assert.rejects(store.save(next), /offline/);
      assert.ok(memory.has(key));
      fail = false;
      await store.save(next);
      assert.equal(memory.has(key), false);
      assert.deepEqual(await store.read(), next);
    },
  );
  test(
    role +
      " center routes only this app and does not retry an unconfirmed submission",
    async () => {
      const { mobileCenter } = load("mobileCenter", {
        "./requests": require("../packages/api/requests.ts"),
      });
      let requests = 0;
      const call = mobileCenter(role, {
        rpc(name, args) {
          assert.equal(name, "mobile_center");
          assert.equal(args.app_name, role);
          requests++;
          return {
            abortSignal: async () =>
              args.operation === "inbox"
                ? { error: null, data: { notices: [] } }
                : { error: { code: "unknown" }, status: 500, data: null },
          };
        },
      });
      assert.deepEqual(await call("inbox"), { notices: [] });
      await assert.rejects(
        call("submit", { topic: "Other", body: "Test" }),
        /confirm/,
      );
      assert.equal(requests, 2);
    },
  );
}
