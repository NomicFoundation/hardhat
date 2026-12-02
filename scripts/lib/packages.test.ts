import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";

import { isPackageReleasedToNpm } from "./packages.ts";

function mockStatus(t: TestContext, status: number) {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status }),
  );
}

describe("isPackageReleasedToNpm", () => {
  it("returns true on 200", async (t) => {
    mockStatus(t, 200);
    assert.equal(await isPackageReleasedToNpm("hardhat", "1.0.0"), true);
  });

  it("returns false on 404", async (t) => {
    mockStatus(t, 404);
    assert.equal(await isPackageReleasedToNpm("hardhat", "1.0.0"), false);
  });

  for (const status of [429, 500, 503]) {
    it(`throws on ${status}`, async (t) => {
      mockStatus(t, status);
      await assert.rejects(isPackageReleasedToNpm("hardhat", "1.0.0"));
    });
  }
});
