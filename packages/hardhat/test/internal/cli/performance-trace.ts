import type { SentryTransactionEvent } from "../../../src/internal/cli/telemetry/performance/types.js";

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";

import { createTmpDir } from "@nomicfoundation/hardhat-test-utils";
import {
  mkdir,
  readJsonFile,
  symlink,
  writeJsonFile,
  writeUtf8File,
} from "@nomicfoundation/hardhat-utils/fs";

import { MIN_TRACING_NODE_MAJOR } from "../../../src/internal/performance/constants.js";

import { checkIfSubprocessWasExecuted } from "./telemetry/helpers.js";

const PACKAGE_PATH = path.join(import.meta.dirname, "../../..");

// Whether this runtime can trace at all, read from the Node.js version
const tracingIsSupported =
  parseInt(process.versions.node.split(".")[0], 10) >= MIN_TRACING_NODE_MAJOR;

describe("CLI performance trace", { skip: !tracingIsSupported }, () => {
  const tmp = createTmpDir("cli-performance-trace", "test");

  it("reports a run's boot, its task and its failure", async () => {
    await createProject(tmp.path);
    const resultPath = path.join(tmp.path, "envelope.json");

    const exitCode = await runCli(
      tmp.path,
      ["run", "--no-compile", "scripts/throws.js"],
      {
        ...process.env,
        HARDHAT_TEST_PERFORMANCE_TRACING: "on",
        HARDHAT_TEST_TELEMETRY_ENABLED: "true",
        HARDHAT_TEST_PERFORMANCE_RESULT_PATH: resultPath,
        HARDHAT_DISABLE_TELEMETRY: undefined,
        HARDHAT_TEST_INTERACTIVE_ENV: undefined,
        NODE_OPTIONS: undefined,
      },
    );

    assert.equal(exitCode, 1);
    await checkIfSubprocessWasExecuted(resultPath);

    const [, [[, event]]]: [unknown, Array<[unknown, SentryTransactionEvent]>] =
      await readJsonFile(resultPath);

    assert.equal(event.transaction, "run");
    assert.equal(event.contexts.trace.op, "hardhat.cli");
    assert.equal(event.contexts.trace.status, "internal_error");
    assert.equal(event.contexts.trace.data?.["hardhat.task"], "run");
    assert.equal(event.contexts.trace.data?.["hardhat.exit_code"], 1);

    const rootSpanId = event.contexts.trace.span_id;
    assert.deepEqual(
      event.spans.map((s) => [s.op, s.description, s.status, s.parent_span_id]),
      [
        ["hardhat.boot", "load-cli", "ok", rootSpanId],
        ["hardhat.boot", "import-config", "ok", rootSpanId],
        ["hardhat.boot", "resolve-plugins", "ok", rootSpanId],
        ["hardhat.boot", "create-hre", "ok", rootSpanId],
        ["hardhat.run", "run", "internal_error", rootSpanId],
      ],
    );
  });
});

/**
 * Runs the CLI in a subprocess and resolves to its exit code.
 */
async function runCli(
  projectPath: string,
  args: string[],
  env: NodeJS.ProcessEnv,
): Promise<number | null> {
  const cliPath = path.join(
    projectPath,
    "node_modules",
    "hardhat",
    "dist",
    "src",
    "cli.js",
  );

  return await new Promise((resolve) => {
    execFile(
      process.execPath,
      [cliPath, ...args],
      { cwd: projectPath, env },
      () => {},
    ).on("close", resolve);
  });
}

/**
 * Creates a project with Hardhat installed, an empty config, and a script
 * that throws.
 */
async function createProject(projectPath: string): Promise<void> {
  await writeJsonFile(path.join(projectPath, "package.json"), {
    type: "module",
  });
  await writeUtf8File(
    path.join(projectPath, "hardhat.config.js"),
    "export default {};\n",
  );
  await mkdir(path.join(projectPath, "scripts"));
  await writeUtf8File(
    path.join(projectPath, "scripts", "throws.js"),
    'throw new Error("broken script");\n',
  );
  await mkdir(path.join(projectPath, "node_modules"));
  await symlink(
    PACKAGE_PATH,
    path.join(projectPath, "node_modules", "hardhat"),
  );
}
