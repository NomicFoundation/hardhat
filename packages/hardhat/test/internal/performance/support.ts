import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createTestEnvManager } from "@nomicfoundation/hardhat-test-utils";

import {
  isForceTracingEnabled,
  isNodeWithCheapAsyncLocalStorage,
  isSampled,
  PRODUCTION_SAMPLE_RATE,
} from "../../../src/internal/performance/support.js";

describe("performance tracing support", () => {
  describe("isNodeWithCheapAsyncLocalStorage", () => {
    it("is true on Node.js 24 and later", () => {
      assert.equal(
        isNodeWithCheapAsyncLocalStorage({
          runtime: "node",
          version: "24.0.0",
        }),
        true,
      );
      assert.equal(
        isNodeWithCheapAsyncLocalStorage({
          runtime: "node",
          version: "25.1.0",
        }),
        true,
      );
    });

    it("is false on Node.js 22", () => {
      assert.equal(
        isNodeWithCheapAsyncLocalStorage({
          runtime: "node",
          version: "22.23.5",
        }),
        false,
      );
    });

    it("is false on Bun and Deno, whatever their version", () => {
      assert.equal(
        isNodeWithCheapAsyncLocalStorage({ runtime: "bun", version: "24.0.0" }),
        false,
      );
      assert.equal(
        isNodeWithCheapAsyncLocalStorage({
          runtime: "deno",
          version: "24.0.0",
        }),
        false,
      );
    });

    it("is false when the runtime is unknown", () => {
      assert.equal(isNodeWithCheapAsyncLocalStorage(undefined), false);
    });
  });

  describe("isSampled", () => {
    it("samples below the production rate", () => {
      assert.equal(isSampled(0), true);
      assert.equal(isSampled(PRODUCTION_SAMPLE_RATE / 2), true);
    });

    it("doesn't sample at or above the production rate", () => {
      assert.equal(isSampled(PRODUCTION_SAMPLE_RATE), false);
      assert.equal(isSampled(0.5), false);
    });
  });

  describe("isForceTracingEnabled", () => {
    const { setEnvVar, unsetEnvVar } = createTestEnvManager();

    it("is undefined when the variable isn't set", () => {
      unsetEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING");
      assert.equal(isForceTracingEnabled(), undefined);
    });

    it("reads on and off", () => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
      assert.equal(isForceTracingEnabled(), true);

      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "off");
      assert.equal(isForceTracingEnabled(), false);
    });

    it("ignores any other value", () => {
      setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "yes");
      assert.equal(isForceTracingEnabled(), undefined);
    });
  });
});
