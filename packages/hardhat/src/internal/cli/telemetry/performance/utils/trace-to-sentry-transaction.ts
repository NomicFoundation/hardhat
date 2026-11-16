import type { Span } from "../../../../performance/types.js";
import type {
  PerformanceTracePayload,
  SentrySpan,
  SentrySpanStatus,
  SentryTransactionEvent,
} from "../types.js";

import { UNFINISHED_SPAN_ATTRIBUTE } from "../constants.js";

/**
 * Converts a recorded trace into a single Sentry transaction event: the root
 * span becomes the transaction, and every descendant a span in its flat
 * `spans` list, linked by `parent_span_id`.
 */
export function traceToSentryTransaction(
  payload: PerformanceTracePayload,
  eventId: string,
): SentryTransactionEvent {
  const { trace } = payload;
  const root = trace.rootSpan;

  const rootEndOffsetMs = root.endOffsetMs ?? latestEndOffset(root);

  const toTimestamp = (offsetMs: number) =>
    (trace.anchorEpochMs + offsetMs) / 1000;

  const spans: SentrySpan[] = [];

  const visit = (parent: Span) => {
    for (const child of parent.spans) {
      const unfinished = child.endOffsetMs === undefined;

      spans.push({
        trace_id: trace.traceId,
        span_id: child.id,
        parent_span_id: parent.id,
        op: child.op,
        description: child.description,
        start_timestamp: toTimestamp(child.startOffsetMs),
        timestamp: toTimestamp(child.endOffsetMs ?? rootEndOffsetMs),
        status: unfinished ? "cancelled" : toStatus(child.success),
        data: unfinished
          ? { ...child.attributes, [UNFINISHED_SPAN_ATTRIBUTE]: true }
          : { ...child.attributes },
      });

      visit(child);
    }
  };

  visit(root);

  const task = root.attributes["hardhat.task"];
  const transaction = typeof task === "string" ? task : "hardhat";

  // The CLI handles errors by setting the exit code rather than throwing, so
  // the root span's own success can't tell a failed run.
  const exitCode = root.attributes["hardhat.exit_code"];
  const rootFailed =
    root.success === false || (exitCode !== undefined && exitCode !== 0);

  return {
    type: "transaction",
    event_id: eventId,
    transaction,
    transaction_info: { source: "custom" },
    start_timestamp: toTimestamp(root.startOffsetMs),
    timestamp: toTimestamp(rootEndOffsetMs),
    platform: "node",
    release: payload.release,
    environment: payload.trace.environment,
    contexts: {
      trace: {
        trace_id: trace.traceId,
        span_id: root.id,
        op: root.op,
        description: transaction,
        status: rootFailed ? "internal_error" : "ok",
        data: { ...root.attributes },
      },
      runtime: payload.runtime,
    },
    spans,
    user: { ip_address: null, geo: {} },
  };
}

function toStatus(success: boolean | undefined): SentrySpanStatus {
  return success === false ? "internal_error" : "ok";
}

function latestEndOffset(span: Span): number {
  let latest = span.endOffsetMs ?? span.startOffsetMs;

  for (const child of span.spans) {
    latest = Math.max(latest, latestEndOffset(child));
  }

  return latest;
}
