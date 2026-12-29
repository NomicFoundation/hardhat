import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { stripVTControlCharacters } from "node:util";

import { useFixtureProject } from "@nomicfoundation/hardhat-test-utils";

import { createHardhatRuntimeEnvironment } from "../../../../src/internal/hre-initialization.js";
import hardhatConfig from "../../../fixture-projects/solidity-test-revert-reasons/hardhat.config.js";

describe("solidity-test/revert-reasons", () => {
  useFixtureProject("solidity-test-revert-reasons");

  it("reports the reason for each failing Solidity test", async () => {
    const hre = await createHardhatRuntimeEnvironment(hardhatConfig);

    // Request the same failure summary that the parent test task prints.
    const result = await hre.tasks
      .getTask(["test", "solidity"])
      .run({ testSummaryIndex: 1, testProfile: "default" });

    assert.equal(result.success, false);
    assert.equal(result.error.summary.failed, 5);

    // EDR can return the tests in any order. Pair each reason with its test.
    const output = stripVTControlCharacters(result.error.summary.failureOutput);
    const reasons = Object.fromEntries(
      Array.from(
        output.matchAll(/RevertReasonsTest#(\w+)\(\)\s+Error: (.+)/g),
        ([, name, reason]) => [name, reason],
      ),
    );

    assert.deepEqual(reasons, {
      testReasonString: "insufficient balance",
      testPanic: "reverted with panic code 0x1 (Assertion error)",
      testCustomError: "reverted with custom error 'InsufficientBalance(2, 5)'",
      testUnknownCustomError:
        "reverted with an unrecognized custom error (return data: 0x9c91ceee000000000000000000000000000000000000000000000000000000000000002a)",
      testUnknownSelector:
        "Function selector was not recognized and there's no fallback function",
    });
  });
});
