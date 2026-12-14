/**
 * The probability that a run of an installed Hardhat is traced.
 */
export const PRODUCTION_SAMPLE_RATE = 0.05;

/**
 * The first Node.js major version whose `AsyncLocalStorage` is cheap enough to
 * use. Below it, `node:async_hooks` slows down async-heavy code noticeably.
 */
export const MIN_TRACING_NODE_MAJOR = 24;

/**
 * The op of every trace's root span.
 */
export const ROOT_SPAN_OP = "hardhat.cli";

/**
 * The description of every trace's root span.
 */
export const ROOT_SPAN_DESCRIPTION = "hardhat";

/**
 * The size of a trace id in bytes. Sentry expects 32 hex characters.
 */
export const TRACE_ID_BYTES = 16;

/**
 * The size of a span id in bytes. Sentry expects 16 hex characters.
 */
export const SPAN_ID_BYTES = 8;
