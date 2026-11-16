import type { AsyncLocalStorage } from "node:async_hooks";

/**
 * The state of performance tracing for the current process.
 */
export interface TracingState {
  /** `undefined` means tracing is off */
  store: AsyncLocalStorage<Span> | undefined;
  /**
   * The single wall-clock reference point for the whole trace. The two reads
   * are deliberately adjacent: the gap between them is the error of the whole
   * trace.
   */
  anchorEpochMs: number;
  /**
   * `performance.now()` at the anchor. Span offsets are measured from it, so
   * they're unaffected by changes to the system clock.
   */
  anchorMono: number;
  traceId: string | undefined;
  /** How this run came to be traced, recorded when tracing is set up. */
  environment: Trace["environment"];
  sampleRate: number;
  forced: boolean;
  rootSpan: Span | undefined;
}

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
  | "solidity.build"
  /** The step of a build that runs its compilation jobs, in parallel. */
  | "solidity.compile"
  /** A compilation job, which runs a single solc version. */
  | "solc.compile";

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
  /**
   * `development` for a run from the Hardhat monorepo's source tree, or with
   * tracing forced on, and `production` otherwise.
   */
  environment: "development" | "production";
  /** The probability that this run was traced. */
  sampleRate: number;
  /** Whether tracing was forced on through `HARDHAT_TEST_PERFORMANCE_TRACING`. */
  forced: boolean;
  rootSpan: Span;
}
