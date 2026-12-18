import assert from "node:assert/strict";

import { greet } from "./helper.ts";

describe("a .ts import", () => {
  it("should import the TypeScript file", () => {
    assert.equal(greet("the test"), "hello from the test");
  });
});
