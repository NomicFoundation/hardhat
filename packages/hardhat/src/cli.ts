#!/usr/bin/env node

import type { SpanAttributes } from "./internal/performance/types.js";

import { detectAgentEnvironment } from "@nomicfoundation/hardhat-utils/environment";

import { exitIfNodeVersionNotSupported } from "./internal/cli/node-version.js";
import { setRootSpanAttribute, span } from "./internal/performance/spans.js";
import {
  getTrace,
  initPerformanceTracing,
  runInRootSpan,
} from "./internal/performance/tracing.js";

// We enable the sourcemaps before loading main, so that everything it loads
// has them. This file and the modules it imports statically, above, are loaded
// before this line runs, and so without them.
process.setSourceMapsEnabled(true);

// We check the Node.js version before loading main, so that if there is some
// unsupported js syntax or Node API elsewhere, we get to exit with a clear
// error before crashing.
exitIfNodeVersionNotSupported();

// We set up performance tracing before loading main, so that loading it can be
// measured. This, and the modules imported above, are loaded without
// sourcemaps, but they have no dependencies.
initPerformanceTracing(getAgentSpanAttributes);

function isTsxRequired(): boolean {
  const tsNativeRuntimes = ["Deno"];
  // environments that support typescript natively don't need tsx
  if (tsNativeRuntimes.some((env) => env in globalThis)) {
    return false;
  }
  return true;
}

try {
  // eslint-disable-next-line no-restricted-syntax -- We do want TLA here
  await runInRootSpan(async () => {
    const { main } = await span(
      "hardhat.boot",
      "load-cli",
      async () => await import("./internal/cli/main.js"),
    );

    await main(process.argv.slice(2), {
      registerTsx: isTsxRequired(),
      warnAboutUnusedPlugins: true,
    });

    // `main` handles its errors by setting the exit code, so this is what
    // tells whether the run failed.
    setRootSpanAttribute("hardhat.exit_code", Number(process.exitCode ?? 0));
  });
} finally {
  // The trace can only be reported once the root span has ended, which is
  // here, after everything else.
  // eslint-disable-next-line no-restricted-syntax -- We do want TLA here
  await reportPerformanceTraceIfRecorded();
}

/**
 * Hands the trace to a detached subprocess if one was recorded. Its module is
 * only loaded then. It never throws, as reporting must not affect the run.
 */
async function reportPerformanceTraceIfRecorded(): Promise<void> {
  const trace = getTrace();

  if (trace === undefined) {
    return;
  }

  try {
    const { reportPerformanceTraceViaSubprocess } =
      await import("./internal/cli/telemetry/performance/report-performance-trace-via-subprocess.js");

    await reportPerformanceTraceViaSubprocess(trace);
  } catch {
    // Reporting must never affect the run
  }
}

function getAgentSpanAttributes(): SpanAttributes {
  const { isAgent, agents } = detectAgentEnvironment();

  return {
    "agent.detected": isAgent,
    ...(agents.length > 0 ? { "agent.names": agents.join(",") } : {}),
  };
}
