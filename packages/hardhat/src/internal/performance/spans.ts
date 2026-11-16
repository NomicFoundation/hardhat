// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import { AsyncLocalStorage } from "node:async_hooks";
import { performance } from "node:perf_hooks";

import { shouldEnableTracing } from "./support.js";

/**
 * The kinds of span. Sentry groups and aggregates spans by their op, so this
 * is a fixed set, and adding to it is a deliberate change.
 */
export type SpanOp =
  /** The whole CLI run. Only the root span. */
  | "hardhat.cli"
  /** A step of loading the CLI, the config, the plugins and the HRE. */
  | "hardhat.boot"
  /** Running the task the user asked for. */
  | "hardhat.run"
  /** A task's action, wherever it's called from. */
  | "hardhat.task"
  /** A run of the Solidity build system. */
  | "solidity.build";

/**
 * A value that can be attached to a span. Only primitives, so that every
 * value maps onto a typed Sentry span attribute.
 */
export type SpanAttributeValue = string | number | boolean;

export type SpanAttributes = Record<string, SpanAttributeValue>;

export interface Span {
  /** 16 hex chars. */
  id: string;
  op: SpanOp;
  description: string;
  /**
   * Milliseconds since the trace's clock anchor. Monotonic, never wall-clock,
   * so it can't be read as a timestamp without `anchorEpochMs`.
   */
  startOffsetMs: number;
  /** Undefined while the span is still open. */
  endOffsetMs?: number;
  success?: boolean;
  attributes: SpanAttributes;
  spans: Span[];
}

/**
 * Everything needed to interpret a trace: the offsets in the tree are only
 * meaningful next to the anchor, and the root span only next to the trace id.
 */
export interface Trace {
  traceId: string;
  anchorEpochMs: number;
  rootSpan: Span;
}

export const ROOT_SPAN_DESCRIPTION = "hardhat";

// `undefined` means tracing is off, and every helper falls through to `fn`.
let spansAsyncLocalStorage: AsyncLocalStorage<Span> | undefined;

// The single wall-clock reference point for the whole trace. The two reads are
// deliberately adjacent: the gap between them is the error of the whole trace.
let anchorEpochMs = 0;
let anchorMono = 0;

let traceId: string | undefined;
let rootSpan: Span | undefined;

/**
 * Sets up tracing for this process. It runs the support check, which is
 * synchronous and does no I/O, and if it passes, creates the store and opens
 * the root span.
 *
 * Importing this module never enables tracing on its own: only the CLI's entry
 * point calls this, once.
 *
 * @param getRootAttributes Returns the attributes of the root span. Only
 * called if tracing is enabled.
 */
export function initPerformanceTracing(
  getRootAttributes: () => SpanAttributes = () => ({}),
): void {
  // Generated even when tracing is off, so that other telemetry from this run
  // can point at it.
  traceId = generateRandomHex(16);

  if (!shouldEnableTracing()) {
    return;
  }

  anchorEpochMs = Date.now();
  anchorMono = performance.now();

  spansAsyncLocalStorage = new AsyncLocalStorage();
  rootSpan = startSpan(
    "hardhat.cli",
    ROOT_SPAN_DESCRIPTION,
    getRootAttributes(),
  );
}

/**
 * Runs `fn` with the root span as the current span, ending the root span when
 * `fn` returns or throws.
 */
export async function runInRootSpan<ReturnT>(
  fn: () => Promise<ReturnT>,
): Promise<ReturnT> {
  const store = spansAsyncLocalStorage;
  const root = rootSpan;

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
 * Runs an async function as a span, measuring the time it takes to run, and
 * setting it as a child of the current span.
 */
export async function span<ReturnT>(
  op: SpanOp,
  description: string,
  fn: () => Promise<ReturnT>,
  attributes?: SpanAttributes,
): Promise<ReturnT> {
  const store = spansAsyncLocalStorage;

  if (store === undefined) {
    return await fn();
  }

  const newSpan = startSpan(op, description, attributes);

  return await store.run(newSpan, async () => {
    try {
      const result = await fn();
      endSpan(newSpan, true);
      return result;
    } catch (error) {
      endSpan(newSpan, false);
      throw error;
    }
  });
}

/**
 * Synchronous version of `span`.
 */
export function spanSync<ReturnT>(
  op: SpanOp,
  description: string,
  fn: () => ReturnT,
  attributes?: SpanAttributes,
): ReturnT {
  const store = spansAsyncLocalStorage;

  if (store === undefined) {
    return fn();
  }

  const newSpan = startSpan(op, description, attributes);

  return store.run(newSpan, () => {
    try {
      const result = fn();
      endSpan(newSpan, true);
      return result;
    } catch (error) {
      endSpan(newSpan, false);
      throw error;
    }
  });
}

/**
 * Sets an attribute on the current span, for values only known part-way
 * through it. A no-op when tracing is off, or outside of any span.
 */
export function setSpanAttribute(key: string, value: SpanAttributeValue): void {
  const current = spansAsyncLocalStorage?.getStore();

  if (current === undefined) {
    return;
  }

  current.attributes[key] = value;
}

/**
 * Sets an attribute on the root span, wherever it's called from. For values
 * that describe the whole run, like the task being run.
 */
export function setRootSpanAttribute(
  key: string,
  value: SpanAttributeValue,
): void {
  if (rootSpan === undefined) {
    return;
  }

  rootSpan.attributes[key] = value;
}

/**
 * Returns the trace recorded so far, or `undefined` if tracing is off.
 */
export function getTrace(): Trace | undefined {
  if (traceId === undefined || rootSpan === undefined) {
    return undefined;
  }

  return { traceId, anchorEpochMs, rootSpan };
}

/**
 * Returns this run's trace id. It exists even when tracing is off, but it's
 * `undefined` if tracing was never initialized, as when Hardhat isn't run
 * through its CLI.
 */
export function getTraceId(): string | undefined {
  return traceId;
}

/**
 * Returns the id of the current span, or `undefined` if tracing is off, or
 * outside of any span.
 */
export function getCurrentSpanId(): string | undefined {
  return spansAsyncLocalStorage?.getStore()?.id;
}

function startSpan(
  op: SpanOp,
  description: string,
  attributes: SpanAttributes = {},
): Span {
  const newSpan: Span = {
    id: generateRandomHex(8),
    op,
    description,
    startOffsetMs: offsetNow(),
    attributes: { ...attributes },
    spans: [],
  };

  spansAsyncLocalStorage?.getStore()?.spans.push(newSpan);

  return newSpan;
}

function endSpan(endedSpan: Span, success: boolean): void {
  endedSpan.endOffsetMs = offsetNow();
  endedSpan.success = success;
}

/** Milliseconds since the clock anchor. */
function offsetNow(): number {
  return performance.now() - anchorMono;
}

function generateRandomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  // The global `crypto`, rather than an import of `node:crypto`, keeps this
  // module's imports to a minimum.
  crypto.getRandomValues(buffer);

  let result = "";
  for (const byte of buffer) {
    result += byte.toString(16).padStart(2, "0");
  }

  return result;
}

/**
 * Resets the module state.
 *
 * ATTENTION: only for testing.
 */
export function resetPerformanceTracingForTesting(): void {
  spansAsyncLocalStorage = undefined;
  anchorEpochMs = 0;
  anchorMono = 0;
  traceId = undefined;
  rootSpan = undefined;
}
