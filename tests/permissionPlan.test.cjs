const { test } = require("node:test");
const assert = require("node:assert/strict");
const { permissionPlan } = require("../packages/api/permissionPlan.ts");

for (const signup of [true, false]) {
  for (const api of [32, 33, 35]) {
    test(`${signup ? "Signup" : "Returning user"} on API ${api} checks only missing permissions`, () => {
      for (const location of [false, true]) {
        for (const alerts of [false, true]) {
          const plan = permissionPlan(signup, api, location, alerts);
          assert.equal(plan.location, !location);
          assert.equal(plan.notifications, signup && api !== 32 && !alerts);
        }
      }
    });
  }
}
