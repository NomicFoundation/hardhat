import type { SentryTransactionEvent } from "../../../../../src/internal/cli/telemetry/performance/types.js";

import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";

import { createTmpDir } from "@nomicfoundation/hardhat-test-utils";
import { readJsonFile } from "@nomicfoundation/hardhat-utils/fs";
import { spawnDetachedSubProcess } from "@nomicfoundation/hardhat-utils/subprocess";

import { SENTRY_DSN } from "../../../../../src/internal/cli/telemetry/sentry/reporter.js";
import { checkIfSubprocessWasExecuted } from "../helpers.js";

import { payload, TRACE_ID } from "./helpers.js";

const SUBPROCESS_FILE = path.join(
  process.cwd(),
  "src",
  "internal",
  "cli",
  "telemetry",
  "performance",
  "send-performance-subprocess.ts",
);

describe("send-performance-subprocess", () => {
  const tmp = createTmpDir("send-performance-subprocess", "test");

  it("writes the trace as a Sentry transaction envelope", async () => {
    const resultPath = path.join(tmp.path, "envelope.json");
    const hexValue = `0x${"ab".repeat(20)}`;
    const tracePayload = payload();
    tracePayload.trace.rootSpan.spans[0].spans[0].attributes["solidity.scope"] =
      hexValue;

    await spawnDetachedSubProcess(
      SUBPROCESS_FILE,
      [JSON.stringify(tracePayload)],
      { HARDHAT_TEST_PERFORMANCE_RESULT_PATH: resultPath },
    );

    await checkIfSubprocessWasExecuted(resultPath);

    const [header, [[itemHeader, event]]]: [
      Record<string, unknown>,
      Array<[Record<string, unknown>, SentryTransactionEvent]>,
    ] = await readJsonFile(resultPath);

    assert.equal(header.event_id, event.event_id);
    assert.deepEqual(header.trace, {
      trace_id: TRACE_ID,
      public_key: new URL(SENTRY_DSN).username,
      release: "hardhat@3.0.0",
      environment: "development",
      transaction: "build",
      sample_rate: "1",
      sampled: "true",
    });
    assert.equal(itemHeader.type, "transaction");

    assert.equal(event.transaction, "build");
    assert.equal(event.release, "hardhat@3.0.0");
    assert.equal(event.contexts.trace.trace_id, TRACE_ID);
    assert.deepEqual(
      event.spans.map((s) => [s.op, s.description]),
      [
        ["hardhat.task", "build"],
        ["solidity.build", "contracts"],
      ],
    );

    // String attributes are anonymized
    assert.deepEqual(event.spans[1].data, {
      "solidity.scope": "x".repeat(hexValue.length),
    });
  });
});
