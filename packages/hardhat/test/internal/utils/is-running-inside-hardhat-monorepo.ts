import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isRunningInsideHardhatMonorepo } from "../../../src/internal/utils/is-running-inside-hardhat-monorepo.js";

describe("isRunningInsideHardhatMonorepo", () => {
  it("is true in the monorepo's source tree", () => {
    assert.equal(
      isRunningInsideHardhatMonorepo(
        "file:///home/dev/hardhat/packages/hardhat/dist/src/cli.js",
      ),
      true,
    );
  });

  it("is false for an installed Hardhat", () => {
    for (const url of [
      "file:///home/dev/app/node_modules/hardhat/dist/src/cli.js",
      "file:///home/dev/app/node_modules/.pnpm/hardhat@3.0.0/node_modules/hardhat/dist/src/cli.js",
    ]) {
      assert.equal(isRunningInsideHardhatMonorepo(url), false, url);
    }
  });

  it("is false for a Hardhat installed under a packages/hardhat folder", () => {
    for (const url of [
      "file:///home/dev/repo/packages/hardhat/node_modules/hardhat/dist/src/cli.js",
      "file:///home/dev/repo/packages/hardhat/node_modules/.pnpm/hardhat@3.0.0/node_modules/hardhat/dist/src/cli.js",
    ]) {
      assert.equal(isRunningInsideHardhatMonorepo(url), false, url);
    }
  });

  it("is true for this test run", () => {
    assert.equal(isRunningInsideHardhatMonorepo(), true);
  });
});
