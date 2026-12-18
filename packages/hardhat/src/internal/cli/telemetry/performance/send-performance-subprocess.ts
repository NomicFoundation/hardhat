/* eslint-disable no-restricted-syntax -- Allow top-level await */
import type { PerformanceTracePayload } from "./types.js";
import type { Envelope } from "@sentry/core";

import { randomUUID } from "node:crypto";

import { createDebug } from "@nomicfoundation/hardhat-utils/debug";
import { writeJsonFile } from "@nomicfoundation/hardhat-utils/fs";
import { createEventEnvelope, makeDsn } from "@sentry/core";

import { Anonymizer } from "../sentry/anonymizer.js";
import { SENTRY_DSN } from "../sentry/reporter.js";
import { sendEnvelopeToSentryBackend } from "../sentry/transport.js";

import { anonymizeTransactionAttributes } from "./utils/anonymize-transaction-attributes.js";
import { traceToSentryTransaction } from "./utils/trace-to-sentry-transaction.js";

const log = createDebug(
  "hardhat:core:cli:telemetry:performance:send-performance-subprocess",
);

try {
  await sendPerformanceTrace(process.argv[2]);
} catch (error) {
  // There's nowhere to report this to, as the subprocess's output is ignored
  log("Failed to report the performance trace", error);
}

async function sendPerformanceTrace(serializedPayload: string): Promise<void> {
  const payload: PerformanceTracePayload = JSON.parse(serializedPayload);

  const event = traceToSentryTransaction(
    payload,
    randomUUID().replaceAll("-", ""),
  );

  const anonymizer = new Anonymizer();
  anonymizeTransactionAttributes(event, (value) =>
    anonymizer.anonymizeErrorMessage(value),
  );

  const dsn = makeDsn(SENTRY_DSN);

  if (dsn === undefined) {
    log("Not sending the performance trace: the Sentry DSN is invalid");
    return;
  }

  const envelope: Envelope = createEventEnvelope(
    {
      ...event,
      sdkProcessingMetadata: {
        // Lets Sentry extrapolate counts from the sample.
        dynamicSamplingContext: {
          trace_id: event.contexts.trace.trace_id,
          public_key: dsn.publicKey,
          release: event.release,
          environment: event.environment,
          transaction: event.transaction,
          sample_rate: String(payload.trace.sampleRate),
          sampled: "true",
        },
      },
    },
    dsn,
  );

  const resultPath = process.env.HARDHAT_TEST_PERFORMANCE_RESULT_PATH;

  if (resultPath !== undefined) {
    await writeJsonFile(resultPath, envelope);

    return;
  }

  await sendEnvelopeToSentryBackend(SENTRY_DSN, envelope);
  log("Performance trace sent");
}
