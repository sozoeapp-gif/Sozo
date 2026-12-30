const { test } = require("node:test");
const assert = require("node:assert/strict");
const { accountProfile } = require("../packages/api/profile.ts");
const { selectGoogleAccount } = require("../packages/api/accountSelection.ts");
const { createAuthFlow } = require("../packages/api/authFlow.ts");

test("S04 checks immediately and shows the gallery transition once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const flow = createAuthFlow(
    async (checking) => {
      checking();
      checking();
    },
    assert.fail,
    signInMessage,
  );
  const events = [];
  const unsubscribe = flow.subscribe(() =>
    events.push(flow.snapshot().pending),
  );
  const attempt = flow.run("select");
  await Promise.resolve();
  t.mock.timers.tick(849);
  assert.equal(flow.snapshot().pending, "checking");
  t.mock.timers.tick(1);
  await attempt;
  unsubscribe();
  t.mock.timers.tick(12000);
  assert.deepEqual(events, ["select", "checking", null]);
  assert.equal(flow.snapshot().slow, false);
});

test("S04 keeps one slow exchange across a screen remount and retry", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let reject,
    lateCheck,
    calls = 0;
  const flow = createAuthFlow(
    (checking) => {
      calls++;
      if (calls > 1) return Promise.resolve();
      lateCheck = checking;
      checking();
      return new Promise((_, fail) => {
        reject = fail;
      });
    },
    assert.fail,
    signInMessage,
  );
  const unsubscribe = flow.subscribe(() => {});
  const attempt = flow.run("select");
  unsubscribe();
  t.mock.timers.tick(12000);
  assert.equal(flow.snapshot().slow, true);
  flow.dismiss();
  await flow.run("select");
  await flow.run("signOut");
  assert.equal(calls, 1);
  reject({ code: "auth/network-request-failed", message: "private" });
  await attempt;
  assert.equal(flow.snapshot().failure, "Check your connection and try again.");
  assert.equal(flow.snapshot().slow, false);
  const retry = flow.run("select");
  lateCheck();
  await retry;
  assert.equal(flow.snapshot().failure, "");
  assert.equal(flow.snapshot().pending, null);
  assert.equal(calls, 2);
});

test("S04 cancellation stays on S02 and sign-out failures remain separate", async () => {
  const flow = createAuthFlow(
    async () => {
      throw { code: "SIGN_IN_CANCELLED" };
    },
    async () => {
      throw new Error("private");
    },
    signInMessage,
  );
  await flow.run("select");
  assert.equal(flow.snapshot().failure, "");
  await flow.run("signOut");
  assert.equal(flow.snapshot().failure, "");
  assert.match(flow.snapshot().signOutError, /Could not sign out/);
});

test("S04 Back dismisses a provider error without replaying credentials", async () => {
  let attempts = 0;
  const flow = createAuthFlow(
    async () => {
      attempts++;
      throw { code: "missing-token" };
    },
    assert.fail,
    signInMessage,
  );
  await flow.run("select");
  assert.match(flow.snapshot().failure, /failed/);
  flow.dismiss();
  assert.equal(flow.snapshot().failure, "");
  assert.equal(attempts, 1);
});

function picker(result, previous = true) {
  const events = [];
  return {
    events,
    hasPreviousSignIn: () => previous,
    signOut: async () => events.push("clear choice"),
    signIn: async () => {
      events.push("choose");
      return result;
    },
  };
}
test("S03 cancellation leaves the Firebase session alone", async () => {
  for (const previous of [true, false]) {
    const google = picker({ type: "cancelled" }, previous);
    await selectGoogleAccount(google, () => assert.fail("Unexpected exchange"));
    assert.deepEqual(
      google.events,
      previous ? ["clear choice", "choose"] : ["choose"],
    );
  }
});
test("S03 exchanges only the newly selected credential, once", async () => {
  const google = picker({
    type: "success",
    data: { idToken: "second-account" },
  });
  await selectGoogleAccount(google, async (token) => google.events.push(token));
  assert.deepEqual(google.events, ["clear choice", "choose", "second-account"]);
});
test("S03 missing credentials and failed exchanges allow a retry", async () => {
  const missing = picker({ type: "success", data: { idToken: null } });
  await assert.rejects(
    selectGoogleAccount(missing, () => assert.fail("Unexpected exchange")),
    { code: "missing-token" },
  );
  const google = picker({ type: "success", data: { idToken: "selected" } });
  await assert.rejects(
    selectGoogleAccount(google, async () => {
      throw new Error("offline");
    }),
    /offline/,
  );
  await selectGoogleAccount(google, async (token) => google.events.push(token));
  assert.deepEqual(google.events, [
    "clear choice",
    "choose",
    "clear choice",
    "choose",
    "selected",
  ]);
});
test("S02 shows the Firebase identity without forwarding tokens", () => {
  assert.equal(accountProfile(null), null);
  const user = {
    displayName: "  Test   Person ",
    email: "test@example.com",
    photoURL: "https://example.com/image",
    providerData: [],
    accessToken: "private",
  };
  assert.deepEqual(accountProfile(user), {
    name: "Test   Person",
    email: user.email,
    photo: user.photoURL,
    initials: "TP",
  });
});
test("S02 falls back to Google profile data and initials", () => {
  const provider = {
    providerId: "google.com",
    displayName: "Demo User",
    email: "demo@example.com",
    photoURL: "https://example.com/photo",
  };
  assert.deepEqual(
    accountProfile({
      providerData: [{ providerId: "other" }, provider],
      photoURL: "http://example.com/insecure",
    }),
    {
      name: "Demo User",
      email: provider.email,
      photo: provider.photoURL,
      initials: "DU",
    },
  );
  assert.deepEqual(
    accountProfile({
      providerData: [],
      email: "abc@example.com",
      photoURL: "file:///private",
    }),
    { name: "", email: "abc@example.com", photo: null, initials: "A" },
  );
  assert.equal(accountProfile({ providerData: [] }).initials, "?");
});
const { signInMessage } = require("../packages/api/signInErrors.ts");
test("S02 cancellations return to idle without errors", () => {
  for (const code of [
    "auth/popup-closed-by-user",
    "auth/cancelled-popup-request",
    "SIGN_IN_CANCELLED",
    12501,
  ])
    assert.equal(signInMessage({ code }), "");
});
test("S02 reports safe, actionable provider errors", () => {
  for (const [code, expected] of [
    ["auth/popup-blocked", /pop-ups/],
    ["auth/user-disabled", /disabled/],
    ["auth/too-many-requests", /later/],
    ["auth/network-request-failed", /connection/],
    ["auth/account-exists-with-different-credential", /original/],
    ["PLAY_SERVICES_NOT_AVAILABLE", /Play services/],
    ["native-build", /Android/],
    ["config", /unavailable/],
    [10, /unavailable/],
    ["auth/unauthorized-domain", /unavailable/],
    ["auth/invalid-api-key", /unavailable/],
    ["auth/operation-not-allowed", /unavailable/],
    ["missing-token", /failed/],
    ["unknown", /failed/],
  ]) {
    const message = signInMessage({
      code,
      message: "private@example.com token",
    });
    assert.match(message, expected);
    assert.doesNotMatch(message, /private|token/);
  }
  for (const e of [null, undefined, 42, "secret"])
    assert.match(signInMessage(e), /failed/);
});

const {
  profileName,
  confirmationKey,
  isConfirmed,
  confirmName,
} = require("../packages/api/profile.ts");
test("S05 accepts international names and normalizes spaces", () => {
  assert.equal(profileName("  Zoë   O’Neil  "), "Zoë O’Neil");
  assert.equal(profileName("مبشر"), "مبشر");
  for (const invalid of ["", "   ", "123", "🙂!", "a".repeat(61)])
    assert.equal(profileName(invalid), "");
  assert.equal(profileName("a".repeat(60)).length, 60);
});
test("S05 confirmation belongs to one account and matching display name", () => {
  assert.notEqual(confirmationKey("first"), confirmationKey("second"));
  assert.equal(isConfirmed("Sam", null), false);
  assert.equal(isConfirmed("Sam", "Pat"), false);
  assert.equal(isConfirmed("", ""), false);
  assert.equal(isConfirmed("Sam", "Sam"), true);
});
test("S05 remembers only successful Firebase updates for the current account", async () => {
  const writes = [];
  const remember = async (name) => writes.push(name);
  const current = () => true;
  await assert.rejects(confirmName("123", current, assert.fail, remember));
  await assert.rejects(confirmName("Sam", () => false, assert.fail, remember));
  await assert.rejects(
    confirmName(
      "Sam",
      current,
      async () => {
        throw Error("offline");
      },
      remember,
    ),
    /offline/,
  );
  let active = true;
  await assert.rejects(
    confirmName(
      "Sam",
      () => active,
      async () => {
        active = false;
      },
      remember,
    ),
  );
  assert.deepEqual(writes, []);
  await confirmName(
    "  Sam  ",
    current,
    async (name) => writes.push("remote " + name),
    remember,
  );
  assert.deepEqual(writes, ["remote Sam", "Sam"]);
});
const { destination } = require("../packages/api/destination.ts");
test("Mobile session gives restrictions and missing profiles priority and rejects unknown results", () => {
  for (const role of ["customer", "driver"]) {
    assert.equal(destination(role, "restricted"), "S10");
    assert.equal(destination(role, "incomplete"), "S05");
    for (const malformed of [
      null,
      undefined,
      "admin",
      "",
      true,
      { status: "approved" },
    ])
      assert.throws(() => destination(role, malformed));
  }
});
test("Only approved drivers reach Work and customer access is independent", () => {
  for (const [status, page] of Object.entries({
    new: "D01",
    draft: "D01",
    pending: "D08",
    rejected: "D10",
    approved: "D11",
  })) {
    assert.equal(destination("driver", status), page);
    assert.equal(destination("customer", status), "C01");
  }
});

const { helpDestination } = require("../packages/ui/helpNavigation.ts");
test("S06 offers Google selection, guidance and guest support without exposing account state", () => {
  assert.equal(helpDestination("S06", "back"), "S02");
  assert.equal(helpDestination("S06", "retry"), "S03");
  assert.equal(helpDestination("S06", "recover"), "S07");
  assert.equal(helpDestination("S06", "support"), "S21");
  assert.equal(helpDestination("S07", "support"), "S21");
  for (const page of ["S07", "S21"]) {
    assert.equal(helpDestination(page, "back"), "S06");
    assert.equal(helpDestination(page, "login"), "S02");
  }
});
test("S06 retry after a failure ignores double taps and recovers from cancellation", async () => {
  let calls = 0;
  let finish;
  const flow = createAuthFlow(
    async () => {
      calls++;
      if (calls === 1) throw { code: "NETWORK_ERROR" };
      await new Promise((resolve) => {
        finish = resolve;
      });
      throw { code: "SIGN_IN_CANCELLED" };
    },
    assert.fail,
    signInMessage,
  );
  await flow.run("select");
  assert.ok(flow.snapshot().failure);
  flow.dismiss();
  assert.equal(flow.snapshot().failure, "");
  const selection = flow.run("select");
  await flow.run("select");
  assert.equal(calls, 2);
  assert.equal(flow.snapshot().pending, "select");
  finish();
  await selection;
  assert.equal(flow.snapshot().failure, "");
  assert.equal(flow.snapshot().pending, null);
});

const { createRecoveryLauncher } = require("../packages/ui/helpNavigation.ts");
test("S07 hands Google only a fixed HTTPS address and suppresses overlapping and rapid taps", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 5000 });
  const urls = [];
  let resolve;
  const launch = createRecoveryLauncher((url) => {
    urls.push(url);
    return new Promise((done) => {
      resolve = done;
    });
  });
  const opening = launch();
  assert.equal(await launch(), "busy");
  resolve();
  assert.equal(await opening, "opened");
  assert.equal(await launch(), "busy");
  assert.deepEqual(urls, ["https://accounts.google.com/signin/recovery"]);
  t.mock.timers.tick(1000);
  const retry = launch();
  resolve();
  assert.equal(await retry, "opened");
  assert.equal(urls.length, 2);
});
test("S07 missing handler or rejected intent allows immediate retry without leaking errors", async () => {
  let calls = 0;
  const launch = createRecoveryLauncher(async () => {
    if (++calls === 1) throw new Error("No handler");
  });
  assert.equal(await launch(), "unavailable");
  assert.equal(await launch(), "opened");
});

test("S07 returning to sign-in clears a previous failure without starting a new sign-in", async () => {
  let calls = 0;
  const flow = createAuthFlow(
    async () => {
      calls++;
      throw { code: "NETWORK_ERROR" };
    },
    assert.fail,
    signInMessage,
  );
  await flow.run("select");
  assert.ok(flow.snapshot().failure);
  flow.dismiss();
  assert.equal(flow.snapshot().failure, "");
  assert.equal(flow.snapshot().pending, null);
  assert.equal(calls, 1);
});
