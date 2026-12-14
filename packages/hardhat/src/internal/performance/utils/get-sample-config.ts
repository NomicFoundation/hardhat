// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

import type { Trace } from "../types.js";

import { PRODUCTION_SAMPLE_RATE } from "../constants.js";

/**
 * Returns how a traced run is reported: its environment, and the probability
 * it had of being traced, which Sentry uses to extrapolate.
 *
 * A run that was forced on, or that runs from the monorepo, was always going
 * to be traced, so its sample rate is 1. It's a test or a development run,
 * so it's kept out of `production`.
 */
export function getSampleConfig(
  forced: boolean,
  insideMonorepo: boolean,
): Pick<Trace, "environment" | "sampleRate"> {
  return {
    environment: forced || insideMonorepo ? "development" : "production",
    sampleRate: forced || insideMonorepo ? 1 : PRODUCTION_SAMPLE_RATE,
  };
}
