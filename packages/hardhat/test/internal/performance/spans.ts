import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  assertRejects,
  createTestEnvManager,
} from "@nomicfoundation/hardhat-test-utils";

import { MIN_TRACING_NODE_MAJOR } from "../../../src/internal/performance/constants.js";
import {
  setRootSpanAttribute,
  setSpanAttribute,
  span,
} from "../../../src/internal/performance/spans.js";
import {
  getCurrentSpanId,
  getTrace,
  getTraceId,
  initPerformanceTracing,
  runInRootSpan,
} from "../../../src/internal/performance/tracing.js";
import { resetPerformanceTracing } from "../../test-helpers/reset-performance-tracing.js";

// The formats Sentry requires of a trace id and a span id
const TRACE_ID_FORMAT = /^[0-9a-f]{32}$/;
const SPAN_ID_FORMAT = /^[0-9a-f]{16}$/;

// Whether this runtime can trace at all. It's read from the Node.js version,
// rather than from `shouldEnableTracing`, so that a regression there fails
// these tests instead of skipping them.
const tracingIsSupported =
  parseInt(process.versions.node.split(".")[0], 10) >= MIN_TRACING_NODE_MAJOR;

describe("performance spans", () => {
  const { setEnvVar } = createTestEnvManager();

  beforeEach(() => {
    resetPerformanceTracing();
  });

  afterEach(() => {
    resetPerformanceTracing();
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

  describe(
    "when the root attributes can't be computed",
    { skip: !tracingIsSupported },
    () => {
      beforeEach(() => {
        setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
      });

      it("turns tracing off instead of throwing", async () => {
        initPerformanceTracing(() => {
          throw new Error("Can't compute the root attributes");
        });

        assert.equal(getTrace(), undefined);
        assert.match(getTraceId() ?? "", TRACE_ID_FORMAT);
        assert.equal(
          await runInRootSpan(
            async () => await span("hardhat.task", "a", async () => 1),
          ),
          1,
        );
        assert.equal(getTrace(), undefined);
      });
    },
  );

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

    it("records how the run came to be traced", () => {
      const trace = getTrace();

      assert.ok(trace !== undefined, "The trace should exist");
      // These tests run from the monorepo's source tree, with tracing forced
      assert.equal(trace.environment, "development");
      assert.equal(trace.sampleRate, 1);
      assert.equal(trace.forced, true);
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
