// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { Span } from "../types.js";

import { performance } from "node:perf_hooks";

import { tracingState } from "../state.js";

/**
 * Closes a span, recording when it ended and whether it succeeded.
 */
export function endSpan(endedSpan: Span, success: boolean): void {
  endedSpan.endOffsetMs = performance.now() - tracingState.anchorMono;
  endedSpan.success = success;
}
