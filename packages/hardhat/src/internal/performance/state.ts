// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { TracingState } from "./types.js";

/**
 * The tracing state of this process, a singleton accessed through the
 * supporting functions of the performance tracing system.
 */
export const tracingState: TracingState = createInitialTracingState();

/**
 * Returns the tracing state of a process that hasn't set up tracing.
 */
export function createInitialTracingState(): TracingState {
  return {
    store: undefined,
    anchorEpochMs: 0,
    anchorMono: 0,
    traceId: undefined,
    environment: "production",
    sampleRate: 0,
    forced: false,
    rootSpan: undefined,
  };
}
