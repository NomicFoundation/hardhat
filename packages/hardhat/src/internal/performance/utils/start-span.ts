// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { Span, SpanAttributes, SpanOp } from "../types.js";

import { performance } from "node:perf_hooks";

import { SPAN_ID_BYTES } from "../constants.js";
import { tracingState } from "../state.js";

import { generateRandomHex } from "./generate-random-hex.js";

/**
 * Opens a span, as a child of the current span if there is one.
 *
 * It doesn't make the new span the current one, and the span must be closed
 * with `endSpan` on every path. Instrumented code uses `span` instead, which
 * does both.
 */
export function startSpan(
  op: SpanOp,
  description: string,
  attributes: SpanAttributes = {},
): Span {
  const newSpan: Span = {
    id: generateRandomHex(SPAN_ID_BYTES),
    op,
    description,
    startOffsetMs: performance.now() - tracingState.anchorMono,
    attributes: { ...attributes },
    spans: [],
  };

  tracingState.store?.getStore()?.spans.push(newSpan);

  return newSpan;
}
