// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { RuntimeInfo } from "@nomicfoundation/hardhat-utils/runtime";

import { isCi } from "@nomicfoundation/hardhat-utils/ci";
import { getRuntimeInfo } from "@nomicfoundation/hardhat-utils/runtime";

import { isRunningInsideHardhatMonorepo } from "../../utils/is-running-inside-hardhat-monorepo.js";
import {
  MIN_TRACING_NODE_MAJOR,
  PRODUCTION_SAMPLE_RATE,
} from "../constants.js";

/**
 * What the decision to trace depends on. An input that's absent is read from
 * the process, which is how the CLI calls it; tests give them to reach every
 * branch. For `runtime` and `forced`, where `undefined` means an unknown
 * runtime or tracing that isn't forced, an input that's present is used as
 * given even if it's `undefined`.
 */
export interface TracingDecisionInputs {
  /** The runtime, as `getRuntimeInfo` reports it. */
  runtime?: RuntimeInfo;
  /** Whether tracing is forced on or off, as `isForceTracingEnabled` reports it. */
  forced?: boolean;
  /** Whether this run is from the Hardhat monorepo's source tree. */
  insideMonorepo?: boolean;
  /** A random number in [0, 1), for the production sample. */
  random?: number;
}

/**
 * Whether performance traces should be recorded in this process.
 *
 * It runs on every CLI start, so every check here must be synchronous and
 * free of I/O. The user's telemetry consent isn't checked here, as it
 * requires reading a file. It's checked before reporting instead.
 */
export function shouldEnableTracing(
  inputs: TracingDecisionInputs = {},
): boolean {
  const runtime = "runtime" in inputs ? inputs.runtime : getRuntimeInfo();
  if (!isNodeWithCheapAsyncLocalStorage(runtime)) {
    return false;
  }

  const forced = "forced" in inputs ? inputs.forced : isForceTracingEnabled();
  if (forced !== undefined) {
    return forced;
  }

  if (!isTelemetryAllowedInEnvironment()) {
    return false;
  }

  const insideMonorepo =
    inputs.insideMonorepo ?? isRunningInsideHardhatMonorepo();
  const random = inputs.random ?? Math.random();

  return insideMonorepo || random < PRODUCTION_SAMPLE_RATE;
}

/**
 * Whether the runtime is Node.js, with a version whose `AsyncLocalStorage`
 * is cheap enough.
 *
 * Bun and Deno both provide a `process.versions.node`, so they have to be
 * ruled out explicitly, which `getRuntimeInfo` does.
 */
function isNodeWithCheapAsyncLocalStorage(
  runtime: RuntimeInfo | undefined,
): boolean {
  if (runtime?.runtime !== "node") {
    return false;
  }

  const major = parseInt(runtime.version.split(".")[0], 10);

  return major >= MIN_TRACING_NODE_MAJOR;
}

// A copy of `isTelemetryAllowedInEnvironment`, whose module imports the
// analytics module and the file system helpers, and so can't be on the boot
// path.
function isTelemetryAllowedInEnvironment(): boolean {
  return (
    (!isCi() &&
      process.stdout.isTTY === true &&
      process.env.HARDHAT_DISABLE_TELEMETRY !== "true") ||
    // ATTENTION: used in tests to force telemetry execution
    process.env.HARDHAT_TEST_INTERACTIVE_ENV === "true"
  );
}

/**
 * Returns `true` or `false` if tracing is forced on or off through
 * `HARDHAT_TEST_PERFORMANCE_TRACING`, or `undefined` otherwise.
 *
 * Forcing it on skips the environment check and the sampling, but not the
 * user's consent, which is still checked before reporting.
 *
 * ATTENTION: only for testing.
 */
export function isForceTracingEnabled(): boolean | undefined {
  const value = process.env.HARDHAT_TEST_PERFORMANCE_TRACING;

  if (value === "on") {
    return true;
  }

  if (value === "off") {
    return false;
  }

  return undefined;
}
