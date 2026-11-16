import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { anonymizeTransactionAttributes } from "../../../../../../src/internal/cli/telemetry/performance/utils/anonymize-transaction-attributes.js";
import { traceToSentryTransaction } from "../../../../../../src/internal/cli/telemetry/performance/utils/trace-to-sentry-transaction.js";
import { EVENT_ID, payload } from "../helpers.js";

describe("anonymizeTransactionAttributes", () => {
  it("anonymizes every string attribute, on the root and on the spans", () => {
    const event = traceToSentryTransaction(payload(), EVENT_ID);

    anonymizeTransactionAttributes(event, (value) => `<${value}>`);

    assert.deepEqual(event.contexts.trace.data, {
      "hardhat.task": "<build>",
      "hardhat.exit_code": 0,
    });
    assert.deepEqual(event.spans[1].data, { "solidity.scope": "<contracts>" });
  });
});
