import type { GasStatsJson } from "../../../../src/internal/builtin-plugins/gas-analytics/types.js";
import type { HardhatRuntimeEnvironment } from "../../../../src/types/hre.js";
import type { SuiteResult, TestResult } from "@nomicfoundation/edr";

import assert from "node:assert/strict";
import path from "node:path";
import { after, before, describe, it, mock } from "node:test";
import { stripVTControlCharacters } from "node:util";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  createEnvChanges,
  createTestEnvManager,
  createTmpDir,
  useFixtureProject,
} from "@nomicfoundation/hardhat-test-utils";
import { readJsonFile } from "@nomicfoundation/hardhat-utils/fs";

import { overrideTask } from "../../../../src/config.js";
import { createHardhatRuntimeEnvironment } from "../../../../src/internal/hre-initialization.js";
import hardhatConfig from "../../../fixture-projects/solidity-test/hardhat.config.js";

/**
 * The fixture project for this test has two folders:
 *   - all: runs all tests — verifies that all test files are executed
 *   - partial: runs selected tests — verifies that only specific files are executed
 *   - failing: test that fails — used to verify that tests actually run
 *
 * The `partial` folder includes a test that fails if run, ensuring the task-action runs only the intended files.
 * If it fails, unintended files were executed.
 */

// Covers all test subdirectories so a single build produces artifacts
// for every test file in the fixture project.
const hardhatConfigAllTestDirs = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts" } },
};

const hardhatConfigAllTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/all" } },
};

const hardhatConfigPartialTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/partial" } },
};

const hardhatConfigFailingTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/failing" } },
};

const hardhatConfigInvalidInlineConfigTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/invalid-inline-config" } },
};

const hardhatConfigOpTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/op" } },
};

const hardhatConfigHardforkTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/hardfork" } },
};

const hardhatConfigAbstractAndInterfaceTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/abstract-and-interface" } },
};

const hardhatConfigGrepTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/grep" } },
};

const hardhatConfigProfileTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/profiles" } },
  test: {
    solidity: {
      profiles: {
        default: { fuzz: { runs: 3 } },
        ci: { fuzz: { runs: 7 } },
      },
    },
  },
};

const hardhatConfigTracesTests = {
  ...hardhatConfig,
  paths: { tests: { solidity: "test/contracts/traces" } },
};

const TX_GAS_CAP_TEST_PATH = {
  tests: { solidity: "test/contracts/transaction-gas-cap" },
};

const hardhatConfigGasCapDisabled = {
  ...hardhatConfig,
  paths: TX_GAS_CAP_TEST_PATH,
  test: { solidity: { transactionGasCap: false as const } },
};

const hardhatConfigGasCapHigh = {
  ...hardhatConfig,
  paths: TX_GAS_CAP_TEST_PATH,
  test: { solidity: { transactionGasCap: 30_000_000 } },
};

const hardhatConfigGasCapLow = {
  ...hardhatConfig,
  paths: TX_GAS_CAP_TEST_PATH,
  test: { solidity: { transactionGasCap: 500_000 } },
};

const BLOCK_GAS_LIMIT_TEST_PATH = {
  tests: { solidity: "test/contracts/block-gas-limit" },
};

const hardhatConfigBlockGasLimitDisabled = {
  ...hardhatConfig,
  paths: BLOCK_GAS_LIMIT_TEST_PATH,
  test: { solidity: { blockGasLimit: false as const } },
};

const hardhatConfigBlockGasLimitHigh = {
  ...hardhatConfig,
  paths: BLOCK_GAS_LIMIT_TEST_PATH,
  test: { solidity: { blockGasLimit: 30_000_000 } },
};

const hardhatConfigBlockGasLimitLow = {
  ...hardhatConfig,
  paths: BLOCK_GAS_LIMIT_TEST_PATH,
  test: { solidity: { blockGasLimit: 500_000 } },
};

describe("solidity-test/task-action", function () {
  let hre: HardhatRuntimeEnvironment;

  // Every run in this file reads `HARDHAT_TEST_PROFILE`, and the configs below
  // only declare `default`, so an ambient value fails all of them. The shield
  // has to last the whole file, so it's restored in `after` rather than after
  // each test.
  const envChanges = createEnvChanges();

  useFixtureProject("solidity-test");

  before(async function () {
    envChanges.unsetEnvVar("HARDHAT_TEST_PROFILE");

    // Build with a config that covers all test subdirectories so that
    // noCompile: true tests find pre-compiled artifacts on disk.
    const buildHre = await createHardhatRuntimeEnvironment(
      hardhatConfigAllTestDirs,
    );
    await buildHre.tasks.getTask(["build"]).run({});

    hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);
  });

  after(function () {
    envChanges.restoreEnvVars();
  });

  describe("when the solidity task test runner is specified", () => {
    it("should run all the solidity tests", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      await hre.tasks.getTask(["test", "solidity"]).run({ noCompile: true });
    });

    it("should run only the specified test files", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);

      await hre.tasks.getTask(["test", "solidity"]).run({
        noCompile: true,
        testFiles: ["./test/contracts/partial/Counter-1.sol"],
      });
    });

    it("should throw if a file is provided but is not considered a test", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await assertRejectsWithHardhatError(
        () =>
          hre.tasks.getTask(["test", "solidity"]).run({
            noCompile: true,
            testFiles: ["./test/not-in-test-path.t.sol"],
          }),
        HardhatError.ERRORS.CORE.SOLIDITY_TESTS
          .SELECTED_FILES_ARE_NOT_SOLIDITY_TESTS,
        { files: "- ./test/not-in-test-path.t.sol" },
      );
    });
  });

  describe("gas stats", () => {
    const tmp = createTmpDir("solidity-gas-stats", "test");

    it("should sort Solidity struct overloads in the JSON gas report", async () => {
      const gasStatsJson = path.join(tmp.path, "gas-stats.json");
      const hreWithGasStats = await createHardhatRuntimeEnvironment(
        {
          ...hardhatConfig,
          paths: { tests: { solidity: "test/contracts/gas-stats" } },
        },
        { gasStatsJson },
      );

      const result = await hreWithGasStats.tasks
        .getTask(["test"])
        .run({ noCompile: true });
      assert.equal(result.success, true);

      const report = await readJsonFile<GasStatsJson>(gasStatsJson);
      const functions =
        report.contracts[
          "test/contracts/gas-stats/TupleOverloads.t.sol:TupleOverloads"
        ]?.functions;
      assert.ok(
        functions !== undefined && functions !== null,
        "expected function gas stats for TupleOverloads",
      );
      assert.deepEqual(Object.keys(functions), [
        "foo((uint256))",
        "foo((uint256),address)",
      ]);
    });
  });

  describe("when the solidity task test runner is not specified", () => {
    it("should run all the solidity tests", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      await hre.tasks.getTask(["test"]).run({ noCompile: true });
    });

    it("should run only the specified test file", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await hre.tasks.getTask(["test"]).run({
        noCompile: true,
        testFiles: ["./test/contracts/partial/Counter-1.sol"],
      });
    });

    it("should throw if a file is provided but is not considered a test", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await assertRejectsWithHardhatError(
        () =>
          hre.tasks.getTask(["test"]).run({
            noCompile: true,
            testFiles: ["./test/not-in-test-path.t.sol"],
          }),
        HardhatError.ERRORS.CORE.SOLIDITY_TESTS
          .SELECTED_FILES_ARE_NOT_SOLIDITY_TESTS,
        { files: "- ./test/not-in-test-path.t.sol" },
      );
    });

    it("should throw because the file ends in .sol and is not in the test path", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await assertRejectsWithHardhatError(
        hre.tasks.getTask(["test"]).run({
          noCompile: true,
          testFiles: ["./test/not-in-test-path.sol"],
        }),
        HardhatError.ERRORS.CORE.TEST_PLUGIN.CANNOT_DETERMINE_TEST_RUNNER,
        {
          files: "./test/not-in-test-path.sol",
        },
      );
    });

    it("should throw because the file cannot be assigned to a test runner", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await assertRejectsWithHardhatError(
        hre.tasks.getTask(["test"]).run({
          noCompile: true,
          testFiles: ["./test/not-in-test-path.ts"],
        }),
        HardhatError.ERRORS.CORE.TEST_PLUGIN.CANNOT_DETERMINE_TEST_RUNNER,
        {
          files: "./test/not-in-test-path.ts",
        },
      );
    });
  });

  describe("running the tests", () => {
    const { setEnvVar, unsetEnvVar } = createTestEnvManager();

    it("should set the NODE_ENV variable if undefined and HH_TEST always", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      unsetEnvVar("NODE_ENV");
      // The task sets this one, so track it to have it restored too.
      unsetEnvVar("HH_TEST");

      await hre.tasks.getTask(["test", "solidity"]).run({ noCompile: true });

      assert.equal(process.env.NODE_ENV, "test");
      assert.equal(process.env.HH_TEST, "true");
    });

    it("should not set the NODE_ENV variable if defined before", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      setEnvVar("NODE_ENV", "HELLO");
      // The task sets this one, so track it to have it restored too.
      unsetEnvVar("HH_TEST");

      await hre.tasks.getTask(["test", "solidity"]).run({ noCompile: true });

      assert.equal(process.env.NODE_ENV, "HELLO");
      assert.equal(process.env.HH_TEST, "true");
    });

    it("should return an error result when any test fails", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigFailingTests);

      const result = await hre.tasks
        .getTask(["test", "solidity"])
        .run({ noCompile: true });
      assert.equal(result.success, false);
      assert.deepEqual(result.error.summary, {
        failed: 0,
        passed: 0,
        skipped: 0,
        todo: 0,
        failureOutput: "",
      });
      assert.ok(
        Array.isArray(result.error.suiteResults),
        "suiteResults should be an array",
      );
    });

    it("should return a success result when all tests pass", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      const result = await hre.tasks
        .getTask(["test", "solidity"])
        .run({ noCompile: true });
      assert.equal(result.success, true);
      assert.deepEqual(result.value.summary, {
        failed: 0,
        passed: 0,
        skipped: 0,
        todo: 0,
        failureOutput: "",
      });
      assert.ok(
        Array.isArray(result.value.suiteResults),
        "suiteResults should be an array",
      );
    });

    it("should print runner errors the same way the CLI prints errors", async () => {
      // The invalid inline config directive makes the runner fail.
      hre = await createHardhatRuntimeEnvironment(
        hardhatConfigInvalidInlineConfigTests,
      );

      const printed: unknown[] = [];
      const originalConsoleError = console.error;
      console.error = (...args: unknown[]) => {
        printed.push(...args);
      };

      let result;
      try {
        result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });
      } finally {
        console.error = originalConsoleError;
      }

      assert.equal(result.success, false);

      const output = stripVTControlCharacters(printed.join("\n"));
      const errorCode = `HHE${HardhatError.ERRORS.CORE.SOLIDITY_TESTS.INVALID_INLINE_CONFIG.number}`;
      assert.ok(
        output.startsWith(`Error ${errorCode}:`),
        "The error should be printed with the CLI's formatting",
      );
      assert.doesNotMatch(
        output,
        /HardhatError:|\n\s+at /,
        "The raw error and its stack trace shouldn't be printed",
      );
    });

    describe("includeTraces", () => {
      // Returns, for each test name, whether EDR collected call traces for it.
      function tracesByTest(
        suiteResults: SuiteResult[],
      ): Record<string, boolean> {
        const byTest: Record<string, boolean> = {};
        for (const suiteResult of suiteResults) {
          for (const testResult of suiteResult.testResults) {
            byTest[testResult.name] = testResult.callTraces().length > 0;
          }
        }
        return byTest;
      }

      async function runCapturingOutput(
        run: () => Promise<{
          success: boolean;
          value?: { suiteResults: SuiteResult[] };
          error?: { suiteResults: SuiteResult[] };
        }>,
      ): Promise<{ suiteResults: SuiteResult[]; output: string }> {
        // Spy on what is printed without replacing it: `node --test` reads the
        // child process's stdout.
        const write = mock.method(process.stdout, "write");

        let result;
        try {
          result = await run();
        } finally {
          write.mock.restore();
        }

        const suiteResults = result.success
          ? result.value?.suiteResults
          : result.error?.suiteResults;
        assert.ok(suiteResults !== undefined, "suiteResults should be set");

        return {
          suiteResults,
          output: stripVTControlCharacters(
            write.mock.calls.map((call) => String(call.arguments[0])).join(""),
          ),
        };
      }

      it("collects every test's traces with `all` without printing them", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigTracesTests);

        const { suiteResults, output } = await runCapturingOutput(() =>
          hre.tasks
            .getTask(["test", "solidity"])
            .run({ noCompile: true, includeTraces: "all" }),
        );

        assert.deepEqual(tracesByTest(suiteResults), {
          "test_Fails()": true,
          "test_Passes()": true,
        });
        assert.doesNotMatch(output, /Call Traces:/);
      });

      it("collects only the failing tests' traces with `failing`", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigTracesTests);

        const { suiteResults, output } = await runCapturingOutput(() =>
          hre.tasks
            .getTask(["test", "solidity"])
            .run({ noCompile: true, includeTraces: "failing" }),
        );

        assert.deepEqual(tracesByTest(suiteResults), {
          "test_Fails()": true,
          "test_Passes()": false,
        });
        assert.doesNotMatch(output, /Call Traces:/);
      });

      it("doesn't reduce what -vvvv collects and prints with `failing`", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigTracesTests, {
          verbosity: 4,
        });

        const { suiteResults, output } = await runCapturingOutput(() =>
          hre.tasks
            .getTask(["test", "solidity"])
            .run({ noCompile: true, includeTraces: "failing" }),
        );

        assert.deepEqual(tracesByTest(suiteResults), {
          "test_Fails()": true,
          "test_Passes()": true,
        });
        assert.equal(output.match(/Call Traces:/g)?.length, 2);
      });

      it("keeps collecting by verbosity when unset", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigTracesTests);

        const { suiteResults } = await runCapturingOutput(() =>
          hre.tasks.getTask(["test", "solidity"]).run({ noCompile: true }),
        );

        assert.deepEqual(tracesByTest(suiteResults), {
          "test_Fails()": false,
          "test_Passes()": false,
        });
      });

      it("throws on any other value", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigTracesTests);

        await assertRejectsWithHardhatError(
          hre.tasks
            .getTask(["test", "solidity"])
            .run({ noCompile: true, includeTraces: "some" }),
          HardhatError.ERRORS.CORE.ARGUMENTS.INVALID_VALUE_FOR_TYPE,
          {
            value: "some",
            type: '"failing" | "all"',
            name: "includeTraces",
          },
        );
      });

      it("can be set by a plugin through runSuper", async () => {
        hre = await createHardhatRuntimeEnvironment({
          ...hardhatConfigTracesTests,
          tasks: [
            overrideTask(["test", "solidity"])
              .setAction(async () => ({
                default: (args, _hre, runSuper) =>
                  runSuper({ ...args, includeTraces: "all" }),
              }))
              .build(),
          ],
        });

        const { suiteResults } = await runCapturingOutput(() =>
          hre.tasks.getTask(["test", "solidity"]).run({ noCompile: true }),
        );

        assert.deepEqual(tracesByTest(suiteResults), {
          "test_Fails()": true,
          "test_Passes()": true,
        });
      });
    });

    describe("when the contracts are in the optimism chain type", () => {
      it("should run all the solidity tests when the optimism chain type is specified", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigOpTests);

        await hre.tasks.getTask(["test", "solidity"]).run({
          noCompile: true,
          chainType: "op",
        });
      });

      it("should return an error result because the test is not compatible with the l1 chain type", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigOpTests);

        // default chain type is l1
        const result = await hre.tasks.getTask(["test", "solidity"]).run({
          noCompile: true,
        });
        assert.equal(result.success, false);
      });
    });

    describe("when transactionGasCap is configured", () => {
      it("should pass when transactionGasCap is disabled", async () => {
        hre = await createHardhatRuntimeEnvironment(
          hardhatConfigGasCapDisabled,
        );

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, true);
        assert.ok(
          Array.isArray(result.value.suiteResults),
          "suiteResults should be an array",
        );
      });

      it("should pass when transactionGasCap is high enough to allow execution", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigGasCapHigh);

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, true);
        assert.ok(
          Array.isArray(result.value.suiteResults),
          "suiteResults should be an array",
        );
      });

      it("should fail when transactionGasCap is set below required gas", async () => {
        hre = await createHardhatRuntimeEnvironment(hardhatConfigGasCapLow);

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, false);

        const suite = result.error.suiteResults.find(
          (s: SuiteResult) => s.id.name === "TransactionGasCapTest",
        );
        assert.ok(
          suite !== undefined,
          "expected a TransactionGasCapTest suite",
        );

        const testResult = suite.testResults.find(
          (t: TestResult) => t.name === "testGasBand()",
        );
        assert.ok(testResult !== undefined, "expected a testGasBand() result");
        assert.equal(testResult.status, "Failure");
        assert.equal(testResult.reason, "EvmError: OutOfGas");
      });
    });

    describe("when blockGasLimit is configured", () => {
      it("should pass when blockGasLimit is disabled", async () => {
        hre = await createHardhatRuntimeEnvironment(
          hardhatConfigBlockGasLimitDisabled,
        );

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, true);
        assert.ok(
          Array.isArray(result.value.suiteResults),
          "suiteResults should be an array",
        );
      });

      it("should pass when blockGasLimit is high enough to allow execution", async () => {
        hre = await createHardhatRuntimeEnvironment(
          hardhatConfigBlockGasLimitHigh,
        );

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, true);
        assert.ok(
          Array.isArray(result.value.suiteResults),
          "suiteResults should be an array",
        );
      });

      it("should fail when blockGasLimit is set below required gas", async () => {
        hre = await createHardhatRuntimeEnvironment(
          hardhatConfigBlockGasLimitLow,
        );

        const result = await hre.tasks
          .getTask(["test", "solidity"])
          .run({ noCompile: true });

        assert.equal(result.success, false);

        const suite = result.error.suiteResults.find(
          (s: SuiteResult) => s.id.name === "BlockGasLimitTest",
        );
        assert.ok(suite !== undefined, "expected a BlockGasLimitTest suite");

        const testResult = suite.testResults.find(
          (t: TestResult) => t.name === "testGasBand()",
        );
        assert.ok(testResult !== undefined, "expected a testGasBand() result");
        assert.equal(testResult.status, "Failure");
        assert.equal(testResult.reason, "EvmError: OutOfGas");
      });
    });

    describe("building contracts and tests", () => {
      /**
       * Returns an HRE that accumulates the args to `build` in the array it
       * returns.
       */
      async function getHreWithOverriddenBuild(
        splitTestsCompilation: boolean,
      ): Promise<[hre: HardhatRuntimeEnvironment, buildArgs: any[]]> {
        const buildArgs: any[] = [];
        const overriddenHre = await createHardhatRuntimeEnvironment({
          ...hardhatConfigAllTests,
          ...(splitTestsCompilation
            ? { solidity: { version: "0.8.28", splitTestsCompilation: true } }
            : {}),
          tasks: [
            overrideTask("build")
              .setAction(async () => {
                return {
                  default: (args, _hre, runSuper) => {
                    buildArgs.push(args);

                    return runSuper(args);
                  },
                };
              })
              .build(),
          ],
        });

        return [overriddenHre, buildArgs];
      }

      describe("when splitTestsCompilation is true", () => {
        describe("When noCompile is provided", () => {
          it("Should compile the test files, but not the contracts", async () => {
            const [overriddenHre, buildArgs] =
              await getHreWithOverriddenBuild(true);

            await overriddenHre.tasks.getTask(["test", "solidity"]).run({
              noCompile: true,
            });

            // We only call build once
            assert.equal(buildArgs.length, 1);

            const lastArgs = buildArgs[0];
            assert.equal(lastArgs.noContracts, true);
            assert.equal(lastArgs.noTests, false);
            assert.deepEqual(lastArgs.files, []);
          });

          it("Should compile only the provided test files, and not the contracts", async () => {
            const [overriddenHre, buildArgs] =
              await getHreWithOverriddenBuild(true);

            const testFiles = ["test/contracts/all/Counter-1.t.sol"];
            await overriddenHre.tasks.getTask(["test", "solidity"]).run({
              noCompile: true,
              testFiles,
            });

            // We only call build once
            assert.equal(buildArgs.length, 1);

            const lastArgs = buildArgs[0];
            assert.equal(lastArgs.noContracts, true);
            assert.equal(lastArgs.noTests, false);
            assert.deepEqual(lastArgs.files, testFiles);
          });
        });

        describe("When noCompile is not provided", () => {
          it("Should compile the contracts and then the test files", async () => {
            const [overriddenHre, buildArgs] =
              await getHreWithOverriddenBuild(true);

            await overriddenHre.tasks.getTask(["test", "solidity"]).run({});

            assert.equal(buildArgs.length, 2);

            const firstArgs = buildArgs[0];
            assert.equal(firstArgs.noContracts, false);
            assert.equal(firstArgs.noTests, true);
            assert.deepEqual(firstArgs.files, []);

            const lastArgs = buildArgs[1];
            assert.equal(lastArgs.noContracts, true);
            assert.equal(lastArgs.noTests, false);
            assert.deepEqual(lastArgs.files, []);
          });

          it("Should compile the contracts and then the provided test files", async () => {
            const [overriddenHre, buildArgs] =
              await getHreWithOverriddenBuild(true);

            const testFiles = ["test/contracts/all/Counter-1.t.sol"];
            await overriddenHre.tasks
              .getTask(["test", "solidity"])
              .run({ testFiles });

            assert.equal(buildArgs.length, 2);

            const firstArgs = buildArgs[0];
            assert.equal(firstArgs.noContracts, false);
            assert.equal(firstArgs.noTests, true);
            assert.deepEqual(firstArgs.files, []);

            const lastArgs = buildArgs[1];
            assert.equal(lastArgs.noContracts, true);
            assert.equal(lastArgs.noTests, false);
            assert.deepEqual(lastArgs.files, testFiles);
          });
        });
      });

      describe("when splitTestsCompilation is false", () => {
        it("should perform one build when noCompile is not provided", async () => {
          const [overriddenHre, buildArgs] =
            await getHreWithOverriddenBuild(false);

          await overriddenHre.tasks.getTask(["test", "solidity"]).run({});

          assert.equal(buildArgs.length, 1);

          const args = buildArgs[0];
          assert.equal(args.noTests, false);
          assert.equal(args.noContracts, false);
        });

        it("should perform one build with selected test files", async () => {
          const [overriddenHre, buildArgs] =
            await getHreWithOverriddenBuild(false);

          const testFiles = ["test/contracts/all/Counter-1.t.sol"];
          await overriddenHre.tasks
            .getTask(["test", "solidity"])
            .run({ testFiles });

          assert.equal(buildArgs.length, 1);

          const args = buildArgs[0];
          assert.equal(args.noTests, false);
          assert.equal(args.noContracts, false);
        });

        it("should not call build when noCompile is provided", async () => {
          const [overriddenHre, buildArgs] =
            await getHreWithOverriddenBuild(false);

          await overriddenHre.tasks.getTask(["test", "solidity"]).run({
            noCompile: true,
          });

          assert.equal(buildArgs.length, 0);
        });
      });
    });
  });

  describe("when splitTestsCompilation is false", () => {
    it("should execute only the selected test files", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);

      const result = await hre.tasks.getTask(["test", "solidity"]).run({
        testFiles: ["./test/contracts/partial/Counter-1.sol"],
      });
      assert.equal(result.success, true);
    });

    it("should read artifacts from a single directory", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigAllTests);

      const result = await hre.tasks.getTask(["test", "solidity"]).run({});
      assert.equal(result.success, true);
    });

    it("should only emit deprecated-test warnings for selected tests", async () => {
      const deprecatedConfig = {
        ...hardhatConfig,
        paths: { tests: { solidity: "test/contracts/deprecated" } },
      };
      const deprecatedHre =
        await createHardhatRuntimeEnvironment(deprecatedConfig);

      const warnings: string[] = [];
      const originalWarn = console.warn;
      console.warn = (...args: unknown[]) => {
        warnings.push(args.map(String).join(" "));
      };
      try {
        await deprecatedHre.tasks.getTask(["test", "solidity"]).run({
          testFiles: ["./test/contracts/deprecated/NormalTest.t.sol"],
        });
      } finally {
        console.warn = originalWarn;
      }

      assert.equal(
        warnings.filter((w) => w.includes("testFail")).length,
        0,
        "No testFail deprecation warning should be emitted for non-selected tests",
      );
    });

    it("should throw when a selected test file exists but has not been compiled", async () => {
      const notBuildConfig = {
        ...hardhatConfig,
        paths: { tests: { solidity: "test" } },
      };
      const notBuiltHre = await createHardhatRuntimeEnvironment(notBuildConfig);

      try {
        await notBuiltHre.tasks.getTask(["test", "solidity"]).run({
          noCompile: true,
          testFiles: ["./test/not-in-test-path.t.sol"],
        });
        assert.fail("Expected HardhatError to be thrown");
      } catch (error) {
        assert.ok(
          HardhatError.isHardhatError(error),
          "Expected a HardhatError",
        );
        assert.equal(
          error.number,
          HardhatError.ERRORS.CORE.SOLIDITY_TESTS
            .SELECTED_TEST_FILES_NOT_COMPILED.number,
        );
      }
    });

    it("should not throw when noCompile is true and no testFiles are provided, even if the tests path covers uncompiled files", async () => {
      // tests path "test" includes `not-in-test-path.t.sol`, which the
      // before-hook build (scoped to `test/contracts`) never compiled. Without
      // user-provided testFiles, the task must skip the "compiled artifacts"
      // validation and just run whichever compiled tests it finds.
      const notBuildConfig = {
        ...hardhatConfig,
        paths: { tests: { solidity: "test" } },
      };
      const notBuiltHre = await createHardhatRuntimeEnvironment(notBuildConfig);

      const result = await notBuiltHre.tasks
        .getTask(["test", "solidity"])
        .run({ noCompile: true });

      assert.equal(result.success, true);
    });

    it("should throw when a selected test file does not exist on disk", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigPartialTests);
      await assertRejectsWithHardhatError(
        hre.tasks.getTask(["test", "solidity"]).run({
          noCompile: true,
          testFiles: ["./test/contracts/partial/DoesNotExist.t.sol"],
        }),
        HardhatError.ERRORS.CORE.SOLIDITY_TESTS
          .SELECTED_TEST_FILES_DO_NOT_EXIST,
        { files: "- ./test/contracts/partial/DoesNotExist.t.sol" },
      );
    });
  });

  it("should support EIP-7212 precompile at address 0x100", async () => {
    hre = await createHardhatRuntimeEnvironment(hardhatConfigHardforkTests);

    await hre.tasks.getTask(["test", "solidity"]).run({
      noCompile: false,
    });

    // The test should not throw, which means the precompile exists
    // and works as expected
  });

  describe("abstract contracts and interfaces", () => {
    // Earlier tests in this file run `build` against narrower test-path
    // configs, which overwrites the unified `artifacts/` directory. Rebuild
    // here so the abstract-and-interface fixture artifacts exist on disk.
    before(async () => {
      const rebuildHre = await createHardhatRuntimeEnvironment(
        hardhatConfigAllTestDirs,
      );

      await rebuildHre.tasks.getTask(["build"]).run({});
    });

    it("should not report abstract contracts as test suites", async () => {
      hre = await createHardhatRuntimeEnvironment(
        hardhatConfigAbstractAndInterfaceTests,
      );

      const result = await hre.tasks
        .getTask(["test", "solidity"])
        .run({ noCompile: true });

      const discoveredSuiteNames = getDiscoveredSuiteNames(result);

      assert.ok(
        !discoveredSuiteNames.includes("AbstractTest"),
        `AbstractTest should be filtered out, got suites: ${discoveredSuiteNames.join(", ")}`,
      );
      assert.ok(
        discoveredSuiteNames.includes("ConcreteFromAbstract"),
        `ConcreteFromAbstract should be discovered, got suites: ${discoveredSuiteNames.join(", ")}`,
      );
    });

    it("should not report interfaces as test suites", async () => {
      hre = await createHardhatRuntimeEnvironment(
        hardhatConfigAbstractAndInterfaceTests,
      );

      const result = await hre.tasks
        .getTask(["test", "solidity"])
        .run({ noCompile: true });

      const discoveredSuiteNames = getDiscoveredSuiteNames(result);

      assert.ok(
        !discoveredSuiteNames.includes("ITestInterface"),
        `ITestInterface should be filtered out, got suites: ${discoveredSuiteNames.join(", ")}`,
      );
      assert.ok(
        discoveredSuiteNames.includes("InterfaceImpl"),
        `InterfaceImpl should be discovered, got suites: ${discoveredSuiteNames.join(", ")}`,
      );
    });
  });

  describe("when filtering by --grep and --grep-exclude", () => {
    before(async () => {
      const buildHre = await createHardhatRuntimeEnvironment(
        hardhatConfigGrepTests,
      );

      await buildHre.tasks.getTask(["build"]).run({});
    });

    it("excludes a test matching both --grep and --grep-exclude (exclude takes precedence)", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigGrepTests);

      const result = await hre.tasks.getTask(["test", "solidity"]).run({
        grep: "testAlpha|testBeta",
        grepExclude: "Beta",
        noCompile: true,
      });

      assert.equal(result.success, true);
      const suite = result.value.suiteResults.find(
        (s: SuiteResult) => s.id.name === "GrepTest",
      );
      assert.ok(suite !== undefined, "expected a GrepTest suite");
      assert.deepEqual(
        suite.testResults.map((t: TestResult) => t.name).sort(),
        ["testAlpha()"],
      );
    });

    it("treats an empty grepExclude as no filter, not as excluding the whole suite", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigGrepTests);

      const result = await hre.tasks.getTask(["test", "solidity"]).run({
        grepExclude: "",
        noCompile: true,
      });

      assert.equal(result.success, true);
      const suite = result.value.suiteResults.find(
        (s: SuiteResult) => s.id.name === "GrepTest",
      );
      assert.ok(suite !== undefined, "expected a GrepTest suite");
      assert.deepEqual(
        suite.testResults.map((t: TestResult) => t.name).sort(),
        ["testAlpha()", "testBeta()", "testGamma()"],
      );
    });
  });

  describe("when selecting a test profile", () => {
    const { setEnvVar } = createTestEnvManager();

    before(async () => {
      const buildHre = await createHardhatRuntimeEnvironment(
        hardhatConfigProfileTests,
      );

      await buildHre.tasks.getTask(["build"]).run({});
    });

    /**
     * Runs the fixture's single fuzz test and returns the number of fuzz runs
     * it performed, which is what the selected profile controls.
     */
    async function runsWith(args: {
      testProfile?: string;
    }): Promise<bigint | undefined> {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigProfileTests);

      const result = await hre.tasks
        .getTask(["test", "solidity"])
        .run({ ...args, noCompile: true });

      assert.equal(result.success, true);
      const testResult = result.value.suiteResults
        .flatMap((s: SuiteResult) => s.testResults)
        .find((t: TestResult) => t.name === "testFuzzProfileRuns(uint256)");
      assert.ok(testResult !== undefined, "expected the fuzz test to run");

      return "runs" in testResult.kind ? testResult.kind.runs : undefined;
    }

    it("uses the default profile when none is selected", async () => {
      assert.equal(await runsWith({}), 3n);
    });

    it("uses the selected profile", async () => {
      assert.equal(await runsWith({ testProfile: "ci" }), 7n);
    });

    it("falls back to the HARDHAT_TEST_PROFILE environment variable", async () => {
      setEnvVar("HARDHAT_TEST_PROFILE", "ci");

      assert.equal(await runsWith({}), 7n);
    });

    it("prefers the option over the environment variable", async () => {
      setEnvVar("HARDHAT_TEST_PROFILE", "ci");

      assert.equal(await runsWith({ testProfile: "default" }), 3n);
    });

    it("throws when the selected profile is not declared", async () => {
      hre = await createHardhatRuntimeEnvironment(hardhatConfigProfileTests);

      await assertRejectsWithHardhatError(
        hre.tasks
          .getTask(["test", "solidity"])
          .run({ testProfile: "nope", noCompile: true }),
        HardhatError.ERRORS.CORE.SOLIDITY_TESTS.TEST_PROFILE_NOT_FOUND,
        {
          testProfile: "nope",
          declaredProfiles: '"ci", "default"',
        },
      );
    });
  });
});

function getDiscoveredSuiteNames(
  result:
    | {
        success: true;
        value: { suiteResults: Array<{ id: { name: string } }> };
      }
    | {
        success: false;
        error: { suiteResults: Array<{ id: { name: string } }> };
      },
): string[] {
  const suiteResults = result.success
    ? result.value.suiteResults
    : result.error.suiteResults;

  return suiteResults.map((s) => s.id.name);
}
