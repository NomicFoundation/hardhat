import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { createTestEnvManager } from "@nomicfoundation/hardhat-test-utils";
import { getTraceContextFromScope, Scope } from "@sentry/core";

import { linkScopeToPerformanceTrace } from "../../../../../src/internal/cli/telemetry/sentry/reporter.js";
import { MIN_TRACING_NODE_MAJOR } from "../../../../../src/internal/performance/constants.js";
import { span } from "../../../../../src/internal/performance/spans.js";
import {
  getTrace,
  getTraceId,
  initPerformanceTracing,
  runInRootSpan,
} from "../../../../../src/internal/performance/tracing.js";
import { resetPerformanceTracing } from "../../../../test-helpers/reset-performance-tracing.js";

// Whether this runtime can trace at all. It's read from the Node.js version,
// rather than from `shouldEnableTracing`, so that a regression there fails
// these tests instead of skipping them.
const tracingIsSupported =
  parseInt(process.versions.node.split(".")[0], 10) >= MIN_TRACING_NODE_MAJOR;

describe("linkScopeToPerformanceTrace", () => {
  const { setEnvVar } = createTestEnvManager();

  beforeEach(() => {
    resetPerformanceTracing();
  });

  afterEach(() => {
    resetPerformanceTracing();
  });

  it("leaves the scope alone when tracing was never initialized", () => {
    const scope = new Scope();
    const before = scope.getPropagationContext();

    linkScopeToPerformanceTrace(scope);

    assert.deepEqual(scope.getPropagationContext(), before);
  });

  it("uses the run's trace id when the run isn't traced", () => {
    setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "off");
    initPerformanceTracing();

    const scope = new Scope();
    linkScopeToPerformanceTrace(scope);

    assert.equal(getTraceContextFromScope(scope).trace_id, getTraceId());
  });

  it(
    "points at the trace and the current span when the run is traced",
    { skip: !tracingIsSupported },
    async () => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
      initPerformanceTracing();

      const scope = new Scope();

      await runInRootSpan(async () => {
        await span("hardhat.task", "failing", async () => {
          linkScopeToPerformanceTrace(scope);
        });
      });

      const traceContext = getTraceContextFromScope(scope);
      assert.equal(traceContext.trace_id, getTraceId());
      assert.equal(traceContext.span_id, getTrace()?.rootSpan.spans[0].id);
    },
  );
});
