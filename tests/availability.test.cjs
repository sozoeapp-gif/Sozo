const { test } = require("node:test");
const assert = require("node:assert/strict");
const { availabilityLease } = require("../apps/availabilityLease.ts");

const mine = { online: true, mine: true };
const other = { online: true, mine: false };
const offline = { online: false, mine: false };

function fixture() {
  const calls = [];
  const lease = availabilityLease({
    confirm: () => calls.push("confirm"),
    stop: () => calls.push("stop"),
  });
  return { calls, lease };
}

test("Only the device with the confirmed lease can run background renewals", () => {
  const { calls, lease } = fixture();
  assert.equal(lease.next(), "status");
  for (const status of [offline, other]) {
    assert.equal(lease.accept(status, false), false);
    assert.equal(lease.nativeTick(), false);
  }
  assert.equal(lease.accept(mine, true), true);
  assert.equal(lease.nativeTick(), true);
  assert.equal(lease.next(), "heartbeat");
  lease.accept(mine, false);
  lease.accept(other, false);
  assert.equal(lease.nativeTick(), false);
  assert.deepEqual(calls, ["confirm", "confirm", "stop"]);
});

test("An offline swipe stops renewals even if the response is lost", () => {
  const { calls, lease } = fixture();
  lease.accept(mine, false);
  lease.stop();
  assert.equal(lease.next(), "status");
  assert.equal(lease.accept(mine, false), false);
  assert.equal(lease.nativeTick(), false);
  assert.equal(lease.accept(mine, true), true);
  lease.accept(offline, false);
  assert.equal(lease.nativeTick(), false);
  assert.deepEqual(calls, ["confirm", "stop", "confirm", "stop"]);
});

test("Sign-out or access loss cancels the service and ignores queued ticks", () => {
  const { lease, calls } = fixture();
  lease.accept(mine, false);
  lease.clear();
  lease.clear();
  assert.equal(lease.nativeTick(), false);
  assert.equal(lease.next(), "status");
  assert.deepEqual(calls, ["confirm", "stop"]);
});

test("Missing native module or rejected start keeps foreground renewals", () => {
  for (const service of [null, { confirm: assert.fail }]) {
    const lease = availabilityLease(service);
    assert.equal(lease.accept(mine, true), false);
    assert.equal(lease.next(), "heartbeat");
    assert.equal(lease.nativeTick(), false);
  }
});
