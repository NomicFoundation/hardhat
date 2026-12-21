import assert from "node:assert/strict";

describe("the NODE_OPTIONS", () => {
  it("should keep the ones that Hardhat was run with", () => {
    const expected = process.env.EXPECTED_NODE_OPTIONS;

    assert.ok(expected !== undefined, "EXPECTED_NODE_OPTIONS isn't set");
    assert.ok(
      process.env.NODE_OPTIONS?.includes(expected),
      process.env.NODE_OPTIONS,
    );
  });
});
