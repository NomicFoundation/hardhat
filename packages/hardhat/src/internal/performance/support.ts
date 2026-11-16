// NOTE: This module runs on every CLI start, before the CLI's main module is
// imported, so every check here must be synchronous and free of I/O, and it
// must only import modules with no transitive dependencies.

import type { RuntimeInfo } from "@nomicfoundation/hardhat-utils/runtime";

import { isCi } from "@nomicfoundation/hardhat-utils/ci";
import { getRuntimeInfo } from "@nomicfoundation/hardhat-utils/runtime";

import { isRunningInsideHardhatMonorepo } from "../utils/is-running-inside-hardhat-monorepo.js";

/**
 * The probability that a run of an installed Hardhat is traced.
 */
export const PRODUCTION_SAMPLE_RATE = 0.05;

/**
 * The first Node.js major version whose `AsyncLocalStorage` is cheap enough to
 * use. Below it, `node:async_hooks` slows down async-heavy code noticeably.
 */
export const MIN_TRACING_NODE_MAJOR = 24;

/**
 * Whether performance traces should be recorded in this process.
 *
 * The user's telemetry consent isn't checked here, as it requires reading a
 * file. It's checked before reporting instead.
 */
export function shouldEnableTracing(): boolean {
  if (!isNodeWithCheapAsyncLocalStorage(getRuntimeInfo())) {
    return false;
  }

  const forced = isForceTracingEnabled();
  if (forced !== undefined) {
    return forced;
  }

  if (!isTelemetryAllowedInEnvironment()) {
    return false;
  }

  return isRunningInsideHardhatMonorepo() || isSampled(Math.random());
}

/**
 * Whether the runtime is Node.js, with a version whose `AsyncLocalStorage`
 * is cheap enough.
 *
 * Bun and Deno both provide a `process.versions.node`, so they have to be
 * ruled out explicitly, which `getRuntimeInfo` does.
 */
export function isNodeWithCheapAsyncLocalStorage(
  runtime: RuntimeInfo | undefined,
): boolean {
  if (runtime?.runtime !== "node") {
    return false;
  }

  const major = parseInt(runtime.version.split(".")[0], 10);

  return major >= MIN_TRACING_NODE_MAJOR;
}

/**
 * Whether a run with the given random number is sampled in production.
 */
export function isSampled(random: number): boolean {
  return random < PRODUCTION_SAMPLE_RATE;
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
