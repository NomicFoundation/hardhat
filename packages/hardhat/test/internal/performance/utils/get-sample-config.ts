import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PRODUCTION_SAMPLE_RATE } from "../../../../src/internal/performance/constants.js";
import { getSampleConfig } from "../../../../src/internal/performance/utils/get-sample-config.js";

describe("getSampleConfig", () => {
  it("reports a sampled run of an installed Hardhat to production, at the production rate", () => {
    assert.deepEqual(getSampleConfig(false, false), {
      environment: "production",
      sampleRate: PRODUCTION_SAMPLE_RATE,
    });
  });

  it("reports a forced run of an installed Hardhat to development, at a rate of 1", () => {
    assert.deepEqual(getSampleConfig(true, false), {
      environment: "development",
      sampleRate: 1,
    });
  });

  it("reports a run from the monorepo to development, at a rate of 1", () => {
    assert.deepEqual(getSampleConfig(false, true), {
      environment: "development",
      sampleRate: 1,
    });
    assert.deepEqual(getSampleConfig(true, true), {
      environment: "development",
      sampleRate: 1,
    });
  });
});
