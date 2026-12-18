import {
  createInitialTracingState,
  tracingState,
} from "../../src/internal/performance/state.js";

/**
 * Returns performance tracing to the state of a process that hasn't set it
 * up, so that each test starts from scratch.
 */
export function resetPerformanceTracing(): void {
  Object.assign(tracingState, createInitialTracingState());
}
