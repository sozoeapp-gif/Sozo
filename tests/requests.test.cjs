const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createRequests } = require("../packages/api/requests.ts");
const { createAppClient } = require("../packages/api/client.ts");
const ok = { data: 0, error: null };
const failed = (status, code) => ({
  data: null,
  status,
  error: { message: "private-token", code },
});

for (const role of ["customer", "driver", "admin"]) {
  test(
    role + " handles Supabase responses without leaking private details",
    async () => {
      const reports = [];
      const client = {};
      const api = createRequests(role, client, {
        report: (event) => reports.push(event),
      });
      for (const [status, code, expected] of [
        [400, null, "invalid"],
        [401, null, "session"],
        [401, "invalid_credentials", "invalid"],
        [403, null, "denied"],
        [404, null, "missing"],
        [409, null, "conflict"],
        [422, null, "invalid"],
        [429, null, "limited"],
        [418, null, "unknown"],
        [undefined, "42501", "denied"],
        [undefined, "23505", "conflict"],
        [undefined, "refresh_token_not_found", "session"],
        [undefined, "PGRST301", "session"],
        [undefined, "session_expired", "session"],
      ]) {
        let calls = 0;
        const result = await api.read(async (db) => {
          calls++;
          assert.equal(db, client);
          return failed(status, code);
        });
        assert.equal(result.code, expected);
        assert.equal(calls, 1);
        assert.deepEqual(reports.at(-1), {
          role,
          code: expected,
          operation: "read",
        });
        assert.doesNotMatch(JSON.stringify(result), /private-token/);
      }
      for (const data of [null, 0, false, "", []]) {
        assert.deepEqual(await api.read(async () => ({ error: null, data })), {
          ok: true,
          data,
        });
      }
    },
  );
  test(
    role +
      " blocks simultaneous writes and keeps unrelated actions independent",
    async () => {
      const api = createRequests(role, {});
      const gate = Promise.withResolvers();
      let calls = 0;
      const submit = () =>
        api.write("draft:1", () => {
          calls++;
          return gate.promise;
        });
      const first = submit();
      api.confirmNotSaved("draft:1");
      assert.equal((await submit()).code, "pending");
      assert.equal(calls, 1);
      assert.equal((await api.write("draft:2", async () => ok)).ok, true);
      gate.resolve(failed(422));
      assert.equal((await first).code, "invalid");
      assert.equal((await api.write("draft:1", async () => ok)).ok, true);
    },
  );
}

test("offline work is never queued and reconnect permits a fresh request", async () => {
  Object.defineProperty(navigator, "onLine", {
    value: false,
    configurable: true,
  });
  let calls = 0;
  const op = async () => {
    calls++;
    return ok;
  };
  const api = createRequests("admin", {});
  try {
    assert.equal((await api.read(op)).code, "offline");
    assert.equal((await api.write("a", op)).code, "offline");
    assert.equal(calls, 0);
  } finally {
    delete navigator.onLine;
  }
  assert.equal((await api.write("a", op)).ok, true);
  assert.equal(calls, 1);
});

test("missing connection, invalid key, malformed replies and cancellation", async () => {
  const op = async () => {
    throw Error("must not be called");
  };
  assert.equal(
    (await createRequests("driver", null).read(op)).code,
    "unavailable",
  );
  const api = createRequests(
    "driver",
    {},
    {
      report() {
        throw Error("report failure");
      },
    },
  );
  assert.equal((await api.write(" ", op)).code, "invalid");
  assert.equal((await api.write(undefined, op)).code, "invalid");
  assert.equal((await api.write(null, op)).code, "invalid");
  assert.equal((await api.read(async () => ({}))).code, "unknown");
  assert.equal(
    (
      await api.read(() => {
        throw null;
      })
    ).code,
    "unknown",
  );
  assert.equal(
    (
      await api.read(async () => {
        throw { name: "AbortError" };
      })
    ).code,
    "cancelled",
  );
  assert.equal(
    (
      await api.read(async () => {
        throw { status: 403 };
      })
    ).code,
    "denied",
  );
});

test("transient reads recover or stop after two attempts", async () => {
  await Promise.all(
    [
      [() => failed(0), "network"],
      [() => failed(503), "server"],
      [() => failed(504), "timeout"],
      [() => failed(408), "timeout"],
      [
        () => {
          throw new TypeError("Network request failed");
        },
        "network",
      ],
    ].map(async ([fail, code]) => {
      const api = createRequests("customer", {});
      let calls = 0;
      const result = await api.read(async () => {
        calls++;
        return fail();
      });
      assert.equal(result.code, code);
      assert.equal(calls, 2);
      let first = true;
      assert.deepEqual(
        await api.read(async () => {
          if (first) {
            first = false;
            return fail();
          }
          return ok;
        }),
        { ok: true, data: 0 },
      );
    }),
  );
});

test("timeout aborts hanging reads even when the transport ignores cancellation", async () => {
  const api = createRequests("customer", {}, { timeoutMs: 10 });
  const signals = [];
  const result = await api.read((_, signal) => {
    signals.push(signal);
    return new Promise(() => {});
  });
  assert.equal(result.code, "timeout");
  assert.equal(signals.length, 2);
  assert.ok(signals.every((s) => s.aborted));
});

test("a timed out write stays blocked through a late response until reconciled", async () => {
  const reports = [];
  const api = createRequests(
    "driver",
    {},
    { timeoutMs: 10, report: (event) => reports.push(event) },
  );
  const gate = Promise.withResolvers();
  const result = await api.write("private-id", () => gate.promise);
  assert.equal(result.code, "uncertain");
  gate.resolve(ok);
  assert.deepEqual(reports, [
    { role: "driver", code: "timeout", operation: "write" },
  ]);
  assert.equal(
    (await api.write("private-id", async () => ok)).code,
    "uncertain",
  );
  api.confirmNotSaved("private-id");
  assert.equal((await api.write("private-id", async () => ok)).ok, true);
});

test("ambiguous write failures cannot be replayed automatically", async () => {
  for (const fail of [
    () => failed(0),
    () => failed(500),
    () => failed(408),
    () => {
      throw { name: "AbortError" };
    },
    () => {
      throw Error("token");
    },
  ]) {
    const api = createRequests("admin", {});
    let calls = 0;
    for (let i = 0; i < 2; i++) {
      const result = await api.write("save", async () => {
        calls++;
        return fail();
      });
      assert.equal(result.code, "uncertain");
    }
    assert.equal(calls, 1);
  }
});

test("real Supabase client respects the retry budget and cancellation", async (t) => {
  const fake = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("{}", { status: 503 }),
  );
  const client = createAppClient(
    "customer",
    "https://example.supabase.co",
    "sb_publishable_fake",
  );
  const api = createRequests("customer", client);
  const query = (db, signal) => db.from("sample").select().abortSignal(signal);
  assert.equal((await api.read(query)).code, "server");
  assert.equal(fake.mock.callCount(), 2);
  fake.mock.mockImplementation(async () => {
    throw new DOMException("Stopped", "AbortError");
  });
  assert.equal((await api.read(query)).code, "cancelled");
  assert.equal(fake.mock.callCount(), 3);
  fake.mock.mockImplementation(async () => {
    throw new TypeError("Failed to fetch");
  });
  const save = (db, signal) => db.from("sample").insert({}).abortSignal(signal);
  assert.equal((await api.write("save", save)).code, "uncertain");
  assert.equal((await api.write(" save ", save)).code, "uncertain");
  assert.equal(fake.mock.callCount(), 4);
});

test("going offline during a read prevents the second attempt", async () => {
  let count = 0;
  try {
    const result = await createRequests("admin", {}).read(async () => {
      count++;
      Object.defineProperty(navigator, "onLine", {
        value: false,
        configurable: true,
      });
      return failed(0);
    });
    assert.equal(result.code, "offline");
    assert.equal(count, 1);
  } finally {
    delete navigator.onLine;
  }
});
