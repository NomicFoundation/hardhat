// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { SpanAttributes, Trace } from "./types.js";

import { AsyncLocalStorage } from "node:async_hooks";
import { performance } from "node:perf_hooks";

import { isRunningInsideHardhatMonorepo } from "../utils/is-running-inside-hardhat-monorepo.js";

import {
  ROOT_SPAN_DESCRIPTION,
  ROOT_SPAN_OP,
  TRACE_ID_BYTES,
} from "./constants.js";
import { tracingState } from "./state.js";
import { endSpan } from "./utils/end-span.js";
import { generateRandomHex } from "./utils/generate-random-hex.js";
import { getSampleConfig } from "./utils/get-sample-config.js";
import {
  shouldEnableTracing,
  isForceTracingEnabled,
} from "./utils/should-enable-tracing.js";
import { startSpan } from "./utils/start-span.js";

/**
 * Sets up tracing for this process. It decides whether this run is traced,
 * and if it is, creates the store and opens the root span.
 *
 * Importing this module never enables tracing on its own: only the CLI's entry
 * point calls this, once.
 *
 * @param getRootAttributes Returns the attributes of the root span. Only
 * called if tracing is enabled. If it throws, tracing is turned off.
 */
export function initPerformanceTracing(
  getRootAttributes: () => SpanAttributes = () => ({}),
): void {
  // Generated even when tracing is off, so that other telemetry from this run
  // can point at it.
  tracingState.traceId = generateRandomHex(TRACE_ID_BYTES);

  // Read once, so that the decision and what the trace records of it agree
  const forced = isForceTracingEnabled();
  const insideMonorepo = isRunningInsideHardhatMonorepo();

  if (!shouldEnableTracing({ forced, insideMonorepo })) {
    return;
  }

  // Computed before any state is set, so that if it throws, tracing stays off
  // and the run goes on untouched.
  let rootAttributes: SpanAttributes;
  try {
    rootAttributes = getRootAttributes();
  } catch {
    return;
  }

  const { environment, sampleRate } = getSampleConfig(
    forced === true,
    insideMonorepo,
  );
  tracingState.environment = environment;
  tracingState.sampleRate = sampleRate;
  tracingState.forced = forced === true;

  tracingState.anchorEpochMs = Date.now();
  tracingState.anchorMono = performance.now();

  tracingState.store = new AsyncLocalStorage();
  tracingState.rootSpan = startSpan(
    ROOT_SPAN_OP,
    ROOT_SPAN_DESCRIPTION,
    rootAttributes,
  );
}

/**
 * Runs `fn` with the root span as the current span, ending the root span when
 * `fn` returns or throws.
 */
export async function runInRootSpan<ReturnT>(
  fn: () => Promise<ReturnT>,
): Promise<ReturnT> {
  const store = tracingState.store;
  const root = tracingState.rootSpan;

  if (store === undefined || root === undefined) {
    return await fn();
  }

  return await store.run(root, async () => {
    try {
      const result = await fn();
      endSpan(root, true);
      return result;
    } catch (error) {
      endSpan(root, false);
      throw error;
    }
  });
}

/**
 * Returns the trace recorded so far, or `undefined` if tracing is off.
 */
export function getTrace(): Trace | undefined {
  const { traceId, anchorEpochMs, environment, sampleRate, forced, rootSpan } =
    tracingState;

  if (traceId === undefined || rootSpan === undefined) {
    return undefined;
  }

  return {
    traceId,
    anchorEpochMs,
    environment,
    sampleRate,
    forced,
    rootSpan,
  };
}

/**
 * Returns this run's trace id. It exists even when tracing is off, but it's
 * `undefined` if tracing was never initialized, as when Hardhat isn't run
 * through its CLI.
 */
export function getTraceId(): string | undefined {
  return tracingState.traceId;
}

/**
 * Returns the id of the current span, or `undefined` if tracing is off, or
 * outside of any span.
 */
export function getCurrentSpanId(): string | undefined {
  return tracingState.store?.getStore()?.id;
}
