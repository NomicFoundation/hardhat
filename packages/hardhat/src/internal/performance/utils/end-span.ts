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
