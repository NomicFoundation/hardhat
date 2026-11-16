import type { PerformanceTracePayload } from "./types.js";
import type { Trace } from "../../../performance/types.js";

import path from "node:path";

import { createDebug } from "@nomicfoundation/hardhat-utils/debug";
import { spawnDetachedSubProcess } from "@nomicfoundation/hardhat-utils/subprocess";

import { getHardhatVersion } from "../../../utils/package.js";
import {
  isTelemetryAllowed,
  isTelemetryConsented,
} from "../telemetry-permissions.js";

import { serializeTracePayloadForCommandLine } from "./utils/serialize-trace-payload-for-command-line.js";

const log = createDebug(
  "hardhat:core:cli:telemetry:performance:report-performance-trace-via-subprocess",
);

/**
 * Hands a trace to a detached subprocess that reports it to Sentry, if
 * telemetry is allowed.
 *
 * The trace goes to the subprocess as a command-line argument, as the other
 * telemetry subprocesses' data does, cut down to fit the command-line length
 * limits.
 *
 * @param trace The trace recorded in this process, once its root span has
 * ended.
 * @param spawnSubprocess Spawns the detached subprocess. Only replaced in
 * tests.
 */
export async function reportPerformanceTraceViaSubprocess(
  trace: Trace,
  spawnSubprocess: typeof spawnDetachedSubProcess = spawnDetachedSubProcess,
): Promise<void> {
  // Forcing tracing on skips the environment check, but never the user's
  // consent.
  const allowed = trace.forced
    ? await isTelemetryConsented()
    : await isTelemetryAllowed();

  if (!allowed) {
    log("Not reporting the performance trace: telemetry is not allowed");
    return;
  }

  const payload: PerformanceTracePayload = {
    trace,
    release: `hardhat@${await getHardhatVersion()}`,
    runtime: { name: "node", version: process.versions.node },
  };

  const subprocessFile = path.join(
    import.meta.dirname,
    import.meta.url.endsWith(".ts")
      ? "send-performance-subprocess.ts"
      : "send-performance-subprocess.js",
  );

  const env: Record<string, string> = {};

  // ATTENTION: only for testing. The subprocess writes what it would have sent
  // to this file, instead of sending it.
  if (process.env.HARDHAT_TEST_PERFORMANCE_RESULT_PATH !== undefined) {
    env.HARDHAT_TEST_PERFORMANCE_RESULT_PATH =
      process.env.HARDHAT_TEST_PERFORMANCE_RESULT_PATH;
  }

  await spawnSubprocess(
    subprocessFile,
    [serializeTracePayloadForCommandLine(payload)],
    env,
  );

  log(`Performance trace ${trace.traceId} handed to the detached subprocess`);
}
