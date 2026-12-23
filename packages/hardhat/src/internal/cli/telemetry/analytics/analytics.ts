import type {
  AnalyticsEvent,
  Payload,
  TelemetryConfigPayload,
} from "./types.js";

import os from "node:os";

import { createDebug } from "@nomicfoundation/hardhat-utils/debug";
import { spawnDetachedSubProcess } from "@nomicfoundation/hardhat-utils/subprocess";

import { getHardhatVersion } from "../../../utils/package.js";
import {
  isTelemetryAllowedInEnvironment,
  isTelemetryAllowed,
} from "../telemetry-permissions.js";

import { getAnalyticsClientId } from "./utils.js";

const log = createDebug("hardhat:core:cli:telemetry:analytics");

const SESSION_ID = Math.random().toString();
const ENGAGEMENT_TIME_MSEC = "10000";

/**
 * The `chainType` that the `network` analytics event reports when the user
 * requested none.
 */
export const UNREQUESTED_CHAIN_TYPE = "undefined";

// Return a boolean for testing purposes to verify that analytics are not sent in CI environments
export async function sendTelemetryConfigAnalytics(
  enabled: boolean,
): Promise<boolean> {
  // This is a special scenario where only the telemetry config is sent,
  // all the other analytics info (like node version, hardhat version, etc.) are stripped.

  if (!isTelemetryAllowedInEnvironment()) {
    return false;
  }

  const payload: TelemetryConfigPayload = {
    client_id: "hardhat_telemetry_config",
    user_id: "hardhat_telemetry_config",
    user_properties: {},
    events: [
      {
        name: "TelemetryConfig",
        params: {
          enabled,
        },
      },
    ],
  };

  await createSubprocessToSendAnalytics(payload);

  return true;
}

export async function sendTaskAnalytics(
  taskId: string[],
  command: "hardhat" | "hhu",
): Promise<boolean> {
  const taskAnalyticsEvent: AnalyticsEvent = {
    name: "task",
    params: {
      task: taskId.join(", "),
      command,
    },
  };

  return await sendAnalytics(taskAnalyticsEvent);
}

export async function sendProjectTypeAnalytics(
  template: string,
): Promise<boolean> {
  const initAnalyticsEvent: AnalyticsEvent = {
    name: "init",
    params: {
      hardhatVersion: "hardhat-3",
      template,
    },
  };

  return await sendAnalytics(initAnalyticsEvent);
}

export async function sendNetworkAnalytics(
  chainType: string,
): Promise<boolean> {
  const networkAnalyticsEvent: AnalyticsEvent = {
    name: "network",
    params: {
      chainType,
    },
  };

  return await sendAnalytics(networkAnalyticsEvent);
}

// Return a boolean for testing purposes to confirm whether analytics were sent based on the consent value and not in CI environments
async function sendAnalytics(analyticsEvent: AnalyticsEvent): Promise<boolean> {
  if (!(await isTelemetryAllowed())) {
    return false;
  }

  const payload = await buildPayload(analyticsEvent);

  await createSubprocessToSendAnalytics(payload);

  return true;
}

async function createSubprocessToSendAnalytics(
  payload: TelemetryConfigPayload | Payload,
): Promise<void> {
  log(
    `Sending analytics for '${payload.events[0].name}'. Payload: ${JSON.stringify(payload)}`,
  );

  // The HARDHAT_TEST_SUBPROCESS_RESULT_PATH env variable is used in the tests to instruct the subprocess to write the payload to a file
  // instead of sending it.
  // During testing, the subprocess file is a ts file, whereas in production, it is a js file (compiled code).
  // The following lines adjust the file extension based on whether the environment is for testing or production.
  const fileExt =
    process.env.HARDHAT_TEST_SUBPROCESS_RESULT_PATH !== undefined ? "ts" : "js";
  const subprocessFile = `${import.meta.dirname}/subprocess.${fileExt}`;

  const env: Record<string, string> = {};
  if (process.env.HARDHAT_TEST_SUBPROCESS_RESULT_PATH !== undefined) {
    // ATTENTION: only for testing
    env.HARDHAT_TEST_SUBPROCESS_RESULT_PATH =
      process.env.HARDHAT_TEST_SUBPROCESS_RESULT_PATH;
  }

  await spawnDetachedSubProcess(subprocessFile, [JSON.stringify(payload)], env);

  log("Payload sent to detached subprocess");
}

async function buildPayload(analyticsEvent: AnalyticsEvent): Promise<Payload> {
  const clientId = await getAnalyticsClientId();

  return {
    client_id: clientId,
    user_id: clientId,
    user_properties: {
      projectId: { value: "hardhat-project" },
      hardhatVersion: { value: await getHardhatVersion() },
      operatingSystem: { value: os.platform() },
      nodeVersion: { value: process.version },
    },
    events: [
      {
        name: analyticsEvent.name,
        params: {
          engagement_time_msec: ENGAGEMENT_TIME_MSEC,
          session_id: SESSION_ID,
          ...analyticsEvent.params,
        },
      },
    ],
  };
}
