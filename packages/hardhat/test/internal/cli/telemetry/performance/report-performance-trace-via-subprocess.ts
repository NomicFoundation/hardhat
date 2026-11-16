import type { Trace } from "../../../../../src/internal/performance/types.js";

import assert from "node:assert/strict";
import path from "node:path";
import { beforeEach, describe, it } from "node:test";

import { createTestEnvManager } from "@nomicfoundation/hardhat-test-utils";
import { exists } from "@nomicfoundation/hardhat-utils/fs";

import { reportPerformanceTraceViaSubprocess } from "../../../../../src/internal/cli/telemetry/performance/report-performance-trace-via-subprocess.js";

describe("reportPerformanceTraceViaSubprocess", () => {
  const { setEnvVar, unsetEnvVar } = createTestEnvManager();

  beforeEach(() => {
    unsetEnvVar("HARDHAT_DISABLE_TELEMETRY");
    unsetEnvVar("HARDHAT_TEST_INTERACTIVE_ENV");
    unsetEnvVar("HARDHAT_TEST_PERFORMANCE_RESULT_PATH");
  });

  it("hands the trace to the subprocess as its argument", async () => {
    setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "true");
    const forcedTrace = trace({ forced: true });
    const { calls, spawn } = fakeSpawn();

    await reportPerformanceTraceViaSubprocess(forcedTrace, spawn);

    assert.equal(calls.length, 1, "the subprocess should be spawned once");
    const [{ file, args, env }] = calls;
    assert.match(path.basename(file), /^send-performance-subprocess\.(ts|js)$/);
    assert.ok(await exists(file), "the subprocess file should exist");
    assert.equal(args.length, 1);

    const payload = JSON.parse(args[0]);
    assert.deepEqual(payload.trace, forcedTrace);
    assert.match(payload.release, /^hardhat@/);
    assert.deepEqual(payload.runtime, {
      name: "node",
      version: process.versions.node,
    });
    assert.deepEqual(env, {});
  });

  it("doesn't hand the trace over without telemetry consent, even when forced", async () => {
    setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "false");
    const { calls, spawn } = fakeSpawn();

    await reportPerformanceTraceViaSubprocess(trace({ forced: true }), spawn);

    assert.equal(calls.length, 0, "the subprocess should not be spawned");
  });

  describe("a trace that wasn't forced", () => {
    it("is handed over with telemetry consent in an interactive environment", async () => {
      setEnvVar("HARDHAT_TEST_INTERACTIVE_ENV", "true");
      setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "true");
      const { calls, spawn } = fakeSpawn();

      await reportPerformanceTraceViaSubprocess(
        trace({ forced: false }),
        spawn,
      );

      assert.equal(calls.length, 1, "the subprocess should be spawned once");
    });

    it("isn't handed over without telemetry consent", async () => {
      setEnvVar("HARDHAT_TEST_INTERACTIVE_ENV", "true");
      setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "false");
      const { calls, spawn } = fakeSpawn();

      await reportPerformanceTraceViaSubprocess(
        trace({ forced: false }),
        spawn,
      );

      assert.equal(calls.length, 0, "the subprocess should not be spawned");
    });

    it("isn't handed over outside an interactive environment, even with consent", async () => {
      setEnvVar("CI", "true");
      setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "true");
      const { calls, spawn } = fakeSpawn();

      await reportPerformanceTraceViaSubprocess(
        trace({ forced: false }),
        spawn,
      );

      assert.equal(calls.length, 0, "the subprocess should not be spawned");
    });
  });
});

function trace({ forced }: { forced: boolean }): Trace {
  return {
    traceId: "0123456789abcdef0123456789abcdef",
    anchorEpochMs: 1_000_000,
    environment: "production",
    sampleRate: 1,
    forced,
    rootSpan: {
      id: "0123456789abcdef",
      op: "hardhat.cli",
      description: "hardhat",
      startOffsetMs: 0,
      endOffsetMs: 1,
      success: true,
      attributes: {},
      spans: [],
    },
  };
}

interface SpawnCall {
  file: string;
  args: string[];
  env: Record<string, string>;
}

function fakeSpawn(): {
  calls: SpawnCall[];
  spawn: (
    file: string,
    args?: string[],
    env?: Record<string, string>,
  ) => Promise<void>;
} {
  const calls: SpawnCall[] = [];

  return {
    calls,
    spawn: async (file, args = [], env = {}) => {
      calls.push({ file, args, env });
    },
  };
}
