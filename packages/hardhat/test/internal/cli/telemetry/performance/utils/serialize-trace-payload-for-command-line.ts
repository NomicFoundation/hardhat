import type { PerformanceTracePayload } from "../../../../../../src/internal/cli/telemetry/performance/types.js";
import type { Span } from "../../../../../../src/internal/performance/types.js";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DROPPED_SPANS_ATTRIBUTE } from "../../../../../../src/internal/cli/telemetry/performance/constants.js";
import { serializeTracePayloadForCommandLine } from "../../../../../../src/internal/cli/telemetry/performance/utils/serialize-trace-payload-for-command-line.js";
import { payload } from "../helpers.js";

describe("serializeTracePayloadForCommandLine", () => {
  it("serializes a payload within the limits whole", () => {
    const original = largePayload(2, 2);

    const serialized = serializeTracePayloadForCommandLine(
      original,
      6,
      1_000_000,
    );

    assert.deepEqual(parse(serialized), original);
  });

  it("keeps at most the maximum number of spans, the first in depth-first order", () => {
    const original = largePayload(3, 3);
    const allIds = depthFirstIds(original.trace.rootSpan);

    const { rootSpan } = parse(
      serializeTracePayloadForCommandLine(original, 5, 1_000_000),
    ).trace;

    // Depth-first, every span comes after its parent, so a prefix of that
    // order never keeps a span without its parent
    assert.deepEqual(depthFirstIds(rootSpan), allIds.slice(0, 5));
    assert.equal(
      rootSpan.attributes[DROPPED_SPANS_ATTRIBUTE],
      allIds.length - 5,
    );
  });

  it("drops more spans to fit within the maximum length", () => {
    const original = largePayload(3, 3);
    const allIds = depthFirstIds(original.trace.rootSpan);
    const maxLength = JSON.stringify(original).length / 2;

    const serialized = serializeTracePayloadForCommandLine(
      original,
      1000,
      maxLength,
    );

    assert.ok(serialized.length < maxLength, "it should fit");
    const keptIds = depthFirstIds(parse(serialized).trace.rootSpan);
    assert.ok(keptIds.length < allIds.length, "spans should be dropped");
    assert.deepEqual(keptIds, allIds.slice(0, keptIds.length));
  });

  it("counts the escaping that quoting it as an argument adds", () => {
    // Every quote in the JSON gets a backslash when quoted as an argument
    const original = largePayload(2, 2, '"'.repeat(100));
    const unquotedLength = JSON.stringify(original).length;

    const serialized = serializeTracePayloadForCommandLine(
      original,
      1000,
      unquotedLength + 10,
    );

    assert.ok(
      DROPPED_SPANS_ATTRIBUTE in parse(serialized).trace.rootSpan.attributes,
      "spans should be dropped, although the JSON alone would fit",
    );
  });
});

// A trace whose root has `tasks` task spans, each with `builds` build spans
function largePayload(
  tasks: number,
  builds: number,
  description: string = "",
): PerformanceTracePayload {
  const leaf = (id: string, op: Span["op"], spans: Span[]): Span => ({
    id,
    op,
    description: `${id}${description}`,
    startOffsetMs: 1,
    endOffsetMs: 2,
    success: true,
    attributes: {},
    spans,
  });

  return payload({
    spans: Array.from({ length: tasks }, (_, t) =>
      leaf(
        `task-${t}`,
        "hardhat.task",
        Array.from({ length: builds }, (__, b) =>
          leaf(`build-${t}-${b}`, "solidity.build", []),
        ),
      ),
    ),
  });
}

function depthFirstIds(root: Span): string[] {
  return root.spans.flatMap((child) => [child.id, ...depthFirstIds(child)]);
}

function parse(serialized: string): PerformanceTracePayload {
  return JSON.parse(serialized);
}
