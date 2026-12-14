import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { runHardhatTest } from "./helpers/run-hardhat.js";

describe("Mocha test summary", () => {
  const cwd = fileURLToPath(
    new URL("./fixture-projects/test-summary", import.meta.url),
  );

  function runSummary(args: string[], envOverrides: NodeJS.ProcessEnv = {}) {
    return runHardhatTest(
      cwd,
      {
        FORCE_COLOR: "0",
        HH_MOCHA_BAIL: "false",
        HH_MOCHA_PARALLEL: "false",
        ...envOverrides,
      },
      args,
      ["test"],
    );
  }

  for (const mode of ["sequential", "parallel"]) {
    it(`counts passed and skipped tests in ${mode} mode`, async () => {
      const { exitCode, stdout, stderr } = await runSummary(
        ["test/pass.ts", "test/skips.ts"],
        { HH_MOCHA_PARALLEL: String(mode === "parallel") },
      );

      assert.equal(exitCode, 0, stdout + stderr);
      assert.match(stdout, /^1 passing \(1 mocha\)$/m);
      assert.match(stdout, /^3 skipped \(3 mocha\)$/m);
    });
  }

  it("counts only completed results when bailing", async () => {
    const { exitCode, stdout, stderr } = await runSummary(["test/bail.ts"], {
      HH_MOCHA_BAIL: "true",
    });

    assert.equal(exitCode, 1, stdout + stderr);
    assert.match(stdout, /^1 passing \(1 mocha\)$/m);
    assert.match(stdout, /^1 failing \(1 mocha\)$/m);
    assert.doesNotMatch(stdout, /^\d+ skipped \(\d+ mocha\)$/m);
  });

  it("reports a failure when failZero is enabled and no tests match", async () => {
    const { exitCode, stdout, stderr } = await runSummary([
      "--grep",
      "no matching tests",
      "test/pass.ts",
    ]);

    assert.equal(exitCode, 1, stdout + stderr);
    assert.match(stdout, /^1 failing \(1 mocha\)$/m);
  });
});
