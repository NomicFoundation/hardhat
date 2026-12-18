import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { UNFINISHED_SPAN_ATTRIBUTE } from "../../../../../../src/internal/cli/telemetry/performance/constants.js";
import { traceToSentryTransaction } from "../../../../../../src/internal/cli/telemetry/performance/utils/trace-to-sentry-transaction.js";
import { EVENT_ID, TRACE_ID, payload } from "../helpers.js";

describe("traceToSentryTransaction", () => {
  it("makes the root span the transaction, named after the task", () => {
    const event = traceToSentryTransaction(payload(), EVENT_ID);

    assert.equal(event.type, "transaction");
    assert.equal(event.event_id, EVENT_ID);
    assert.equal(event.transaction, "build");
    assert.equal(event.start_timestamp, 1000);
    assert.equal(event.timestamp, 1000.5);
    assert.equal(event.release, "hardhat@3.0.0");
    assert.equal(event.environment, "development");
    assert.deepEqual(event.contexts.trace, {
      trace_id: TRACE_ID,
      span_id: "aaaaaaaaaaaaaaaa",
      op: "hardhat.cli",
      description: "build",
      status: "ok",
      data: { "hardhat.task": "build", "hardhat.exit_code": 0 },
    });
  });

  it("names the transaction hardhat when no task ran", () => {
    const event = traceToSentryTransaction(
      payload({ attributes: { "hardhat.exit_code": 0 } }),
      EVENT_ID,
    );

    assert.equal(event.transaction, "hardhat");
  });

  it("flattens the tree into spans linked by parent id", () => {
    const event = traceToSentryTransaction(payload(), EVENT_ID);

    assert.deepEqual(
      event.spans.map((s) => [
        s.span_id,
        s.parent_span_id,
        s.op,
        s.description,
        s.status,
      ]),
      [
        ["bbbbbbbbbbbbbbbb", "aaaaaaaaaaaaaaaa", "hardhat.task", "build", "ok"],
        [
          "cccccccccccccccc",
          "bbbbbbbbbbbbbbbb",
          "solidity.build",
          "contracts",
          "internal_error",
        ],
      ],
    );
    assert.equal(event.spans[1].trace_id, TRACE_ID);
    assert.equal(event.spans[1].start_timestamp, 1000.15);
    assert.equal(event.spans[1].timestamp, 1000.35);
    assert.deepEqual(event.spans[1].data, { "solidity.scope": "contracts" });
  });

  it("fails the root when the run exited with an error", () => {
    const event = traceToSentryTransaction(
      payload({
        attributes: { "hardhat.task": "build", "hardhat.exit_code": 1 },
      }),
      EVENT_ID,
    );

    assert.equal(event.contexts.trace.status, "internal_error");
  });

  it("closes unfinished spans at the root's end and marks them", () => {
    const event = traceToSentryTransaction(
      payload({
        spans: [
          {
            id: "dddddddddddddddd",
            op: "hardhat.task",
            description: "dangling",
            startOffsetMs: 100,
            attributes: {},
            spans: [],
          },
        ],
      }),
      EVENT_ID,
    );

    assert.equal(event.spans[0].timestamp, 1000.5);
    assert.equal(event.spans[0].status, "cancelled");
    assert.equal(event.spans[0].data[UNFINISHED_SPAN_ATTRIBUTE], true);
  });

  it("stops Sentry from inferring the user's location", () => {
    const event = traceToSentryTransaction(payload(), EVENT_ID);

    assert.deepEqual(event.user, { ip_address: null, geo: {} });
  });
});
