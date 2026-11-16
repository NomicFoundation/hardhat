/* eslint-disable @typescript-eslint/naming-convention -- Sentry's event
payload uses snake_case */

import type {
  SpanAttributes,
  SpanOp,
  Trace,
} from "../../../performance/types.js";

/**
 * What the main process hands to the reporting subprocess, as a command-line
 * argument. Both sides always come from the same Hardhat installation, so this
 * format never has to be compatible across versions.
 */
export interface PerformanceTracePayload {
  trace: Trace;
  release: string;
  runtime: { name: string; version: string };
}

/**
 * The subset of a Sentry transaction event that we produce.
 *
 * See https://develop.sentry.dev/sdk/data-model/event-payloads/transaction/
 */
export interface SentryTransactionEvent {
  type: "transaction";
  event_id: string;
  transaction: string;
  transaction_info: { source: "custom" };
  start_timestamp: number;
  timestamp: number;
  platform: "node";
  release: string;
  environment: string;
  contexts: {
    trace: SentryTraceContext;
    runtime: { name: string; version: string };
  };
  spans: SentrySpan[];
  /**
   * Without an explicit, empty `geo`, Sentry infers the user's location from
   * the IP address the event is sent from, and stores it on every span. A
   * `null` IP address alone doesn't prevent it.
   */
  user: { ip_address: null; geo: Record<string, never> };
}

// A type rather than an interface, so that it's assignable to Sentry's
// `TraceContext`, which has an index signature.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- See above
export type SentryTraceContext = {
  trace_id: string;
  span_id: string;
  op: SpanOp;
  description: string;
  status: SentrySpanStatus;
  data: SpanAttributes;
};

export interface SentrySpan {
  trace_id: string;
  span_id: string;
  parent_span_id: string;
  op: SpanOp;
  description: string;
  start_timestamp: number;
  timestamp: number;
  status: SentrySpanStatus;
  data: SpanAttributes;
}

export type SentrySpanStatus = "ok" | "internal_error" | "cancelled";
