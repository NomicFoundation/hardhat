// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { SpanAttributes, SpanAttributeValue, SpanOp } from "./types.js";

import { tracingState } from "./state.js";
import { endSpan } from "./utils/end-span.js";
import { startSpan } from "./utils/start-span.js";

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
  const store = tracingState.store;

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
 * Sets an attribute on the current span, for values only known part-way
 * through it. A no-op when tracing is off, or outside of any span.
 */
export function setSpanAttribute(key: string, value: SpanAttributeValue): void {
  const current = tracingState.store?.getStore();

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
  if (tracingState.rootSpan === undefined) {
    return;
  }

  tracingState.rootSpan.attributes[key] = value;
}
