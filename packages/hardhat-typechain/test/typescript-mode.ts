import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { before, describe, it } from "node:test";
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

interface ChildProcessResult {
  exitCode: number | null;
  output: string;
}

/** Runs Hardhat's CLI with the given arguments in the current directory. */
async function runHardhat(
  args: string[],
  { preventTsx }: { preventTsx: boolean },
): Promise<ChildProcessResult> {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.NODE_OPTIONS;

  const child = spawn(
    process.execPath,
    [...(preventTsx ? ["--import", NO_TSX_HOOK_URL] : []), CLI_PATH, ...args],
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
  // The fixture projects have contracts, and a script that calls their
  // generated factories, which it imports in the style of its mode
  describe(`"node" mode`, () => {
    useFixtureProject("typescript-mode-node");

    describe(
      "on a Node.js version that supports it",
      { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
      () => {
        // So that `hardhat build` generates the types again, instead of
        // keeping the ones of an earlier run
        before(async () => {
          const { exitCode, output } = await runHardhat(["clean"], {
            preventTsx: true,
          });

          assert.equal(exitCode, 0, output);
        });

        it("should generate types that run without loading tsx", async () => {
          const build = await runHardhat(["build"], { preventTsx: true });

          assert.equal(build.exitCode, 0, build.output);

          const { exitCode, output } = await runHardhat(
            ["run", "--no-compile", "scripts/use-types.ts"],
            { preventTsx: true },
          );

          assert.equal(exitCode, 0, output);
          assert.match(output, /functions: getMessage totalSupply/);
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

          const { exitCode, output } = await runHardhat(["build"], {
            preventTsx: false,
          });

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE36/);
          assert.ok(output.includes(NODE_TYPESCRIPT_MODE_MIN_VERSION), output);
        });
      },
    );
  });

  describe(`"tsx" mode`, () => {
    useFixtureProject("typescript-mode-tsx");

    // So that `hardhat build` generates the types again, instead of keeping
    // the ones of an earlier run
    before(async () => {
      const { exitCode, output } = await runHardhat(["clean"], {
        preventTsx: false,
      });

      assert.equal(exitCode, 0, output);
    });

    it("should generate types that run with tsx", async () => {
      const build = await runHardhat(["build"], { preventTsx: false });

      assert.equal(build.exitCode, 0, build.output);

      const { exitCode, output } = await runHardhat(
        ["run", "--no-compile", "scripts/use-types.ts"],
        { preventTsx: false },
      );

      assert.equal(exitCode, 0, output);
      assert.match(output, /functions: getMessage totalSupply/);
    });
  });
});
