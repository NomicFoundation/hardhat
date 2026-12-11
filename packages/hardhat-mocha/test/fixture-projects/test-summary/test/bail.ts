import assert from "node:assert/strict";

import { it } from "mocha";

it("passes before the failure", () => {});

it("fails", () => {
  assert.fail("intentional failure");
});

it("would pass after the failure", () => {});
