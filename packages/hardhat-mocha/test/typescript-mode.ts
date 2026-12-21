import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  IS_NODE_TYPESCRIPT_MODE_SUPPORTED,
  NO_TSX_HOOK_URL,
  NODE_TYPESCRIPT_MODE_MIN_VERSION,
  useFixtureProject,
} from "@nomicfoundation/hardhat-test-utils";

/**
 * These tests run Hardhat's CLI in a child process, as the test process itself
 * has tsx preloaded. The fixture projects resolve `hardhat` through this
 * package's `node_modules`, so this is the CLI that they would run.
 */
const CLI_PATH = fileURLToPath(
  new URL("./cli.js", import.meta.resolve("hardhat")),
);

/**
 * The `NODE_OPTIONS` that make a process fail if it loads tsx. They're used
 * instead of a CLI flag, so that Mocha's parallel workers inherit them.
 */
const NO_TSX_NODE_OPTIONS = `--import "${NO_TSX_HOOK_URL}"`;

/**
 * `NODE_OPTIONS` set by the user, which the parallel workers must keep. Any
 * harmless option works.
 */
const USER_NODE_OPTIONS = "--max-old-space-size=4096";

interface ChildProcessResult {
  exitCode: number | null;
  output: string;
}

/**
 * Runs `hardhat test mocha` with the given test files in the current working
 * directory.
 *
 * It sets `NODE_OPTIONS`, and passes them as `EXPECTED_NODE_OPTIONS`, so that
 * the fixtures' `test/node-options.ts` can check that the tests keep them.
 */
async function runMochaTests(
  testFiles: string[],
  { parallel, preventTsx }: { parallel: boolean; preventTsx: boolean },
): Promise<ChildProcessResult> {
  const nodeOptions = preventTsx
    ? `${NO_TSX_NODE_OPTIONS} ${USER_NODE_OPTIONS}`
    : USER_NODE_OPTIONS;

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    HH_MOCHA_PARALLEL: String(parallel),
    NODE_OPTIONS: nodeOptions,
    EXPECTED_NODE_OPTIONS: nodeOptions,
  };

  const child = spawn(
    process.execPath,
    [CLI_PATH, "test", "mocha", "--no-compile", ...testFiles],
    { env, stdio: ["ignore", "pipe", "pipe"] },
  );

  let output = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk: string) => {
    output += chunk;
  });

  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.once("error", reject);
    child.once("close", resolve);
  });

  return { exitCode, output };
}

describe("TypeScript mode", () => {
  // The fixture projects run Mocha in parallel when `HH_MOCHA_PARALLEL` is
  // `"true"`. Their test files import a TypeScript file in the style of their
  // mode, and the "node" one also has a test file with a `.js` import.
  describe(`"node" mode`, () => {
    useFixtureProject("typescript-mode-node");

    describe(
      "on a Node.js version that supports it",
      { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
      () => {
        for (const parallel of [false, true]) {
          it(`should run the tests ${parallel ? "in parallel" : "serially"} without loading tsx, keeping the NODE_OPTIONS`, async () => {
            const { exitCode, output } = await runMochaTests(
              ["test/ts-extension.ts", "test/node-options.ts"],
              { parallel, preventTsx: true },
            );

            assert.equal(exitCode, 0, output);
            assert.match(output, /2 passing/);
          });
        }

        it("should suggest the .ts extension for a .js import in a test file", async () => {
          const { exitCode, output } = await runMochaTests(
            ["test/js-extension.ts"],
            { parallel: false, preventTsx: true },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE35/);
          assert.ok(
            output.includes(path.join(process.cwd(), "test", "helper.ts")),
            output,
          );
        });
      },
    );

    describe(
      "on a Node.js version that doesn't support it",
      { skip: NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined },
      () => {
        it("should ask to upgrade Node.js", async () => {
          assert.ok(
            NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined,
            "Unreachable",
          );

          const { exitCode, output } = await runMochaTests(
            ["test/ts-extension.ts"],
            { parallel: false, preventTsx: false },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE36/);
          assert.ok(output.includes(NODE_TYPESCRIPT_MODE_MIN_VERSION), output);
        });
      },
    );
  });

  describe(`"tsx" mode`, () => {
    useFixtureProject("typescript-mode-tsx");

    for (const parallel of [false, true]) {
      it(`should run the tests ${parallel ? "in parallel" : "serially"}, keeping the NODE_OPTIONS`, async () => {
        const { exitCode, output } = await runMochaTests(
          ["test/js-extension.ts", "test/node-options.ts"],
          { parallel, preventTsx: false },
        );

        assert.equal(exitCode, 0, output);
        assert.match(output, /2 passing/);
      });
    }
  });
});
