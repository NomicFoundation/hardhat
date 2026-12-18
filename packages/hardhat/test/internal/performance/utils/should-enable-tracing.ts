import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { createTestEnvManager } from "@nomicfoundation/hardhat-test-utils";

import {
  MIN_TRACING_NODE_MAJOR,
  PRODUCTION_SAMPLE_RATE,
} from "../../../../src/internal/performance/constants.js";
import { shouldEnableTracing } from "../../../../src/internal/performance/utils/should-enable-tracing.js";

const NODE_24 = { runtime: "node", version: "24.0.0" } as const;

// A run that would be traced if nothing else ruled it out
const TRACED = {
  runtime: NODE_24,
  insideMonorepo: false,
  random: 0,
} as const;

// A run that would not be traced unless something forced it
const NOT_TRACED = {
  runtime: NODE_24,
  insideMonorepo: false,
  random: 0.99,
} as const;

describe("shouldEnableTracing", () => {
  const { setEnvVar, unsetEnvVar } = createTestEnvManager();

  beforeEach(() => {
    unsetEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING");
    // Allow telemetry in this environment unless a test says otherwise
    setEnvVar("HARDHAT_TEST_INTERACTIVE_ENV", "true");
  });

  function disallowTelemetryInEnvironment() {
    unsetEnvVar("HARDHAT_TEST_INTERACTIVE_ENV");
    setEnvVar("CI", "true");
  }

  describe("the runtime", () => {
    it("traces on Node.js 24 and later", () => {
      assert.equal(shouldEnableTracing(TRACED), true);
      assert.equal(
        shouldEnableTracing({
          ...TRACED,
          runtime: { runtime: "node", version: "25.1.0" },
        }),
        true,
      );
    });

    it("never traces on Node.js 22, even when forced", () => {
      assert.equal(
        shouldEnableTracing({
          ...TRACED,
          runtime: { runtime: "node", version: "22.23.5" },
          forced: true,
        }),
        false,
      );
    });

    it("never traces on Bun or Deno, whatever their version", () => {
      for (const runtime of ["bun", "deno"] as const) {
        assert.equal(
          shouldEnableTracing({
            ...TRACED,
            runtime: { runtime, version: "24.0.0" },
            forced: true,
          }),
          false,
        );
      }
    });

    it("never traces when the runtime is unknown", () => {
      assert.equal(
        shouldEnableTracing({ ...TRACED, runtime: undefined, forced: true }),
        false,
      );
    });

    it(
      "traces on the Node.js running these tests, if it's recent enough",
      {
        skip:
          parseInt(process.versions.node.split(".")[0], 10) <
          MIN_TRACING_NODE_MAJOR,
      },
      () => {
        // The runtime is read from the process, as the CLI does
        assert.equal(shouldEnableTracing({ forced: true }), true);
      },
    );
  });

  describe("forcing", () => {
    it("traces when forced on, even if nothing else would", () => {
      disallowTelemetryInEnvironment();

      assert.equal(shouldEnableTracing({ ...NOT_TRACED, forced: true }), true);
    });

    it("doesn't trace when forced off, even inside the monorepo", () => {
      assert.equal(
        shouldEnableTracing({ ...TRACED, insideMonorepo: true, forced: false }),
        false,
      );
    });

    it("reads HARDHAT_TEST_PERFORMANCE_TRACING when not given", () => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
      assert.equal(shouldEnableTracing(NOT_TRACED), true);

      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "off");
      assert.equal(shouldEnableTracing(TRACED), false);
    });

    it("ignores any other value of HARDHAT_TEST_PERFORMANCE_TRACING", () => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "yes");

      assert.equal(shouldEnableTracing(NOT_TRACED), false);
      assert.equal(shouldEnableTracing(TRACED), true);
    });
  });

  describe("the environment", () => {
    it("doesn't trace where telemetry isn't allowed, even inside the monorepo", () => {
      disallowTelemetryInEnvironment();

      assert.equal(
        shouldEnableTracing({ ...TRACED, insideMonorepo: true }),
        false,
      );
    });
  });

  describe("sampling", () => {
    it("always traces inside the monorepo", () => {
      assert.equal(
        shouldEnableTracing({ ...NOT_TRACED, insideMonorepo: true }),
        true,
      );
    });

    it("traces runs sampled below the production rate", () => {
      assert.equal(shouldEnableTracing({ ...NOT_TRACED, random: 0 }), true);
      assert.equal(
        shouldEnableTracing({
          ...NOT_TRACED,
          random: PRODUCTION_SAMPLE_RATE / 2,
        }),
        true,
      );
    });

    it("doesn't trace runs at or above the production rate", () => {
      assert.equal(
        shouldEnableTracing({ ...NOT_TRACED, random: PRODUCTION_SAMPLE_RATE }),
        false,
      );
      assert.equal(shouldEnableTracing({ ...NOT_TRACED, random: 0.5 }), false);
    });
  });
});
