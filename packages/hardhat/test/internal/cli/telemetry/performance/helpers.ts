import type { PerformanceTracePayload } from "../../../../../src/internal/cli/telemetry/performance/types.js";
import type { Span } from "../../../../../src/internal/performance/types.js";

export const TRACE_ID: string = "0123456789abcdef0123456789abcdef";
export const EVENT_ID: string = "e".repeat(32);

export function payload(
  rootOverrides: Partial<Span> = {},
): PerformanceTracePayload {
  return {
    release: "hardhat@3.0.0",
    runtime: { name: "node", version: "24.0.0" },
    trace: {
      traceId: TRACE_ID,
      anchorEpochMs: 1_000_000,
      environment: "development",
      sampleRate: 1,
      forced: false,
      rootSpan: {
        id: "aaaaaaaaaaaaaaaa",
        op: "hardhat.cli",
        description: "hardhat",
        startOffsetMs: 0,
        endOffsetMs: 500,
        success: true,
        attributes: { "hardhat.task": "build", "hardhat.exit_code": 0 },
        spans: [
          {
            id: "bbbbbbbbbbbbbbbb",
            op: "hardhat.task",
            description: "build",
            startOffsetMs: 100,
            endOffsetMs: 400,
            success: true,
            attributes: {},
            spans: [
              {
                id: "cccccccccccccccc",
                op: "solidity.build",
                description: "contracts",
                startOffsetMs: 150,
                endOffsetMs: 350,
                success: false,
                attributes: { "solidity.scope": "contracts" },
                spans: [],
              },
            ],
          },
        ],
        ...rootOverrides,
      },
    },
  };
}
