import type { Span } from "../../../../performance/types.js";
import type { PerformanceTracePayload } from "../types.js";

import {
  DROPPED_SPANS_ATTRIBUTE,
  MAX_TRACE_ARGUMENT_LENGTH,
  MAX_TRACE_SPANS,
} from "../constants.js";

/**
 * Serializes the payload as JSON to pass to the reporting subprocess on its
 * command line, dropping spans until it fits: at most `maxSpans` spans besides
 * the root, and at most `maxLength` characters once quoted as an argument.
 *
 * Spans are dropped from the end of the trace's depth-first order, in which
 * every span comes after its parent, so no span is kept without its parent.
 * How many were dropped is recorded on the root span.
 */
export function serializeTracePayloadForCommandLine(
  payload: PerformanceTracePayload,
  maxSpans: number = MAX_TRACE_SPANS,
  maxLength: number = MAX_TRACE_ARGUMENT_LENGTH,
): string {
  const spans = depthFirstSpans(payload.trace.rootSpan);

  let keptCount = Math.min(spans.length, maxSpans);
  let serialized = serializeKeeping(payload, spans, keptCount);

  while (keptCount > 0 && quotedArgumentLength(serialized) > maxLength) {
    keptCount--;
    serialized = serializeKeeping(payload, spans, keptCount);
  }

  return serialized;
}

function serializeKeeping(
  payload: PerformanceTracePayload,
  spans: Span[],
  keptCount: number,
): string {
  if (keptCount === spans.length) {
    return JSON.stringify(payload);
  }

  const kept = new Set(spans.slice(0, keptCount));
  const { rootSpan } = payload.trace;

  return JSON.stringify({
    ...payload,
    trace: {
      ...payload.trace,
      rootSpan: {
        ...withKeptChildren(rootSpan, kept),
        attributes: {
          ...rootSpan.attributes,
          [DROPPED_SPANS_ATTRIBUTE]: spans.length - keptCount,
        },
      },
    },
  });
}

function withKeptChildren(span: Span, kept: Set<Span>): Span {
  return {
    ...span,
    spans: span.spans
      .filter((child) => kept.has(child))
      .map((child) => withKeptChildren(child, kept)),
  };
}

function depthFirstSpans(root: Span): Span[] {
  const spans: Span[] = [];

  const visit = (parent: Span) => {
    for (const child of parent.spans) {
      spans.push(child);
      visit(child);
    }
  };

  visit(root);

  return spans;
}

/**
 * An upper bound on the length of the argument once Node.js has quoted it for
 * a Windows command line: the surrounding quotes, and a backslash before every
 * quote and backslash in it.
 */
function quotedArgumentLength(argument: string): number {
  let escaped = 0;

  for (const char of argument) {
    if (char === '"' || char === "\\") {
      escaped++;
    }
  }

  return argument.length + escaped + 2;
}
