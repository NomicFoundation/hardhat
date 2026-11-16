import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  assertRejects,
  createTestEnvManager,
} from "@nomicfoundation/hardhat-test-utils";

import {
  getCurrentSpanId,
  getTrace,
  getTraceId,
  initPerformanceTracing,
  resetPerformanceTracingForTesting,
  runInRootSpan,
  setRootSpanAttribute,
  setSpanAttribute,
  span,
  spanSync,
} from "../../../src/internal/performance/spans.js";
import { isNodeWithCheapAsyncLocalStorage } from "../../../src/internal/performance/support.js";

// The formats Sentry requires of a trace id and a span id
const TRACE_ID_FORMAT = /^[0-9a-f]{32}$/;
const SPAN_ID_FORMAT = /^[0-9a-f]{16}$/;

const tracingIsSupported = isNodeWithCheapAsyncLocalStorage({
  runtime: process.versions.bun !== undefined ? "bun" : "node",
  version: process.versions.node,
});

describe("performance spans", () => {
  const { setEnvVar } = createTestEnvManager();

  beforeEach(() => {
    resetPerformanceTracingForTesting();
  });

  afterEach(() => {
    resetPerformanceTracingForTesting();
  });

  describe("before tracing is initialized", () => {
    it("has no trace id", () => {
      assert.equal(getTraceId(), undefined);
    });
  });

  describe("when tracing is off", () => {
    beforeEach(() => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "off");
      initPerformanceTracing(() => {
        assert.fail("The root attributes shouldn't be computed");
      });
    });

    it("runs the functions and returns their results, recording nothing", async () => {
      const result = await runInRootSpan(
        async () => await span("hardhat.task", "a", async () => 1),
      );

      assert.equal(result, 1);
      assert.equal(
        spanSync("hardhat.task", "b", () => 2),
        2,
      );
      assert.equal(getTrace(), undefined);
    });

    it("ignores attributes", () => {
      setSpanAttribute("key", "value");
      setRootSpanAttribute("key", "value");

      assert.equal(getTrace(), undefined);
    });

    it("still has a trace id, but no current span", async () => {
      assert.match(getTraceId() ?? "", TRACE_ID_FORMAT);

      await runInRootSpan(async () => {
        assert.equal(getCurrentSpanId(), undefined);
      });
    });
  });

  describe("when tracing is on", { skip: !tracingIsSupported }, () => {
    beforeEach(() => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
      initPerformanceTracing(() => ({ root: true }));
    });

    it("opens the root span with its attributes", () => {
      const trace = getTrace();

      assert.ok(trace !== undefined, "The trace should exist");
      assert.equal(trace.traceId, getTraceId());
      assert.match(trace.traceId, TRACE_ID_FORMAT);
      assert.equal(trace.rootSpan.op, "hardhat.cli");
      assert.match(trace.rootSpan.id, SPAN_ID_FORMAT);
      assert.deepEqual(trace.rootSpan.attributes, { root: true });
    });

    it("nests spans across await boundaries", async () => {
      await runInRootSpan(async () => {
        await span("hardhat.task", "outer", async () => {
          await new Promise((resolve) => setTimeout(resolve, 1));
          await span("solidity.build", "inner", async () => {});
        });
      });

      const root = getTrace()?.rootSpan;
      assert.equal(root?.success, true);

      const outer = root?.spans[0];
      assert.equal(outer?.op, "hardhat.task");
      assert.match(outer.id, SPAN_ID_FORMAT);
      assert.equal(outer?.description, "outer");
      assert.equal(outer?.success, true);
      assert.equal(outer?.spans[0].description, "inner");
      assert.ok(
        outer.endOffsetMs !== undefined &&
          outer.endOffsetMs >= outer.startOffsetMs,
        "The span should end after it starts",
      );
    });

    it("keeps concurrent spans as siblings", async () => {
      await runInRootSpan(async () => {
        await Promise.all([
          span("hardhat.task", "a", async () => {
            await new Promise((resolve) => setTimeout(resolve, 2));
            await span("hardhat.task", "a-child", async () => {});
          }),
          span("hardhat.task", "b", async () => {
            await span("hardhat.task", "b-child", async () => {});
          }),
        ]);
      });

      assert.deepEqual(
        getTrace()?.rootSpan.spans.map((s) => [
          s.description,
          s.spans.map((c) => c.description),
        ]),
        [
          ["a", ["a-child"]],
          ["b", ["b-child"]],
        ],
      );
    });

    it("nests synchronous spans", async () => {
      await runInRootSpan(async () => {
        spanSync("hardhat.task", "sync", () => {
          spanSync("hardhat.task", "sync-child", () => {});
        });
      });

      const sync = getTrace()?.rootSpan.spans[0];
      assert.equal(sync?.description, "sync");
      assert.equal(sync?.spans[0].description, "sync-child");
    });

    it("ends a throwing span as failed and rethrows", async () => {
      await assertRejects(
        runInRootSpan(async () => {
          await span("hardhat.task", "failing", async () => {
            throw new Error("boom");
          });
        }),
        (error) => error.message === "boom",
      );

      const root = getTrace()?.rootSpan;
      assert.equal(root?.success, false);
      assert.equal(root?.spans[0].success, false);
      assert.ok(
        root.spans[0].endOffsetMs !== undefined,
        "The failed span should be ended",
      );
    });

    it("sets attributes on the innermost span, and on the root from anywhere", async () => {
      await runInRootSpan(async () => {
        await span(
          "hardhat.task",
          "outer",
          async () => {
            await span("hardhat.task", "inner", async () => {
              setSpanAttribute("inner.key", 1);
              setRootSpanAttribute("root.key", "x");
            });
          },
          { "outer.key": true },
        );
      });

      const root = getTrace()?.rootSpan;
      assert.deepEqual(root?.attributes, { root: true, "root.key": "x" });
      assert.deepEqual(root.spans[0].attributes, { "outer.key": true });
      assert.deepEqual(root.spans[0].spans[0].attributes, { "inner.key": 1 });
    });

    it("returns the id of the current span", async () => {
      await runInRootSpan(async () => {
        assert.equal(getCurrentSpanId(), getTrace()?.rootSpan.id);

        await span("hardhat.task", "inner", async () => {
          assert.equal(getCurrentSpanId(), getTrace()?.rootSpan.spans[0].id);
        });
      });
    });

    it("leaves a span that outlives its parent open", async () => {
      let release: () => void = () => {};
      const pending = new Promise<void>((resolve) => {
        release = resolve;
      });

      await runInRootSpan(async () => {
        void span("hardhat.task", "fire-and-forget", async () => await pending);
      });

      assert.equal(getTrace()?.rootSpan.spans[0].endOffsetMs, undefined);

      release();
      await pending;
    });
  });
});
