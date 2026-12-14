import type { SuiteResult } from "@nomicfoundation/edr";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useFixtureProject } from "@nomicfoundation/hardhat-test-utils";

import { createHardhatRuntimeEnvironment } from "../../../../src/internal/hre-initialization.js";
import hardhatConfig from "../../../fixture-projects/solidity-test-legacy-solc/hardhat.config.js";

/**
 * EDR skips a test source it cannot parse and warns on the suites that source
 * backs, so a pre-0.8 suite costs only itself. This needs the EDR release that
 * skips such sources; older ones reject the whole run instead.
 */
describe("solidity-test/legacy-solc", () => {
  useFixtureProject("solidity-test-legacy-solc");

  it("keeps collection for the 0.8 suites when a pre-0.8 suite is selected", async () => {
    const hre = await createHardhatRuntimeEnvironment(hardhatConfig);

    const result = await hre.tasks.getTask(["test", "solidity"]).run({});

    assert.equal(result.success, true);

    const suiteResults: SuiteResult[] = result.value.suiteResults;
    const suiteOf = (name: string): SuiteResult => {
      const suiteResult = suiteResults.find(({ id }) => id.name === name);
      assert.ok(suiteResult !== undefined, `${name} didn't run`);
      return suiteResult;
    };

    const [fuzzTest] = suiteOf("ModernSolcTest").testResults;
    assert.ok(fuzzTest !== undefined, "The 0.8 suite reported no test");
    assert.ok("runs" in fuzzTest.kind, "Expected a fuzz test result kind");
    assert.equal(
      fuzzTest.kind.runs,
      7n,
      "The 0.8 suite should still apply its inline config directive",
    );

    const legacyWarnings = suiteOf("LegacySolcTest").warnings;
    assert.equal(legacyWarnings.length, 1, legacyWarnings.join("\n"));
    assert.match(
      legacyWarnings.join(""),
      /0\.7\.6/,
      "The pre-0.8 suite should carry EDR's deprecation warning",
    );
  });
});
