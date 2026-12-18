import type { Span } from "../../../../../../src/internal/performance/types.js";

import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { createTestEnvManager } from "@nomicfoundation/hardhat-test-utils";

import { createHardhatRuntimeEnvironment } from "../../../../../../src/internal/hre-initialization.js";
import { MIN_TRACING_NODE_MAJOR } from "../../../../../../src/internal/performance/constants.js";
import {
  getTrace,
  initPerformanceTracing,
  runInRootSpan,
} from "../../../../../../src/internal/performance/tracing.js";
import { resetPerformanceTracing } from "../../../../../test-helpers/reset-performance-tracing.js";
import { useTestProjectTemplate } from "../resolver/helpers.js";

// Whether this runtime can trace at all. It's read from the Node.js version,
// rather than from `shouldEnableTracing`, so that a regression there fails
// these tests instead of skipping them.
const tracingIsSupported =
  parseInt(process.versions.node.split(".")[0], 10) >= MIN_TRACING_NODE_MAJOR;

describe("performance spans of a build", { skip: !tracingIsSupported }, () => {
  const { setEnvVar } = createTestEnvManager();

  beforeEach(() => {
    resetPerformanceTracing();
    setEnvVar("HARDHAT_TEST_PERFORMANCE_TRACING", "on");
  });

  afterEach(() => {
    resetPerformanceTracing();
  });

  it("records a span for each compilation job, under the compile step", async () => {
    await using project = await useTestProjectTemplate({
      name: "test",
      version: "1.0.0",
      files: {
        "contracts/A.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract A {}`,
        "contracts/B.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract B {}`,
        "contracts/C.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract C {}`,
      },
    });
    const hre = await createHardhatRuntimeEnvironment(
      { solidity: { version: "0.8.30", isolated: true } },
      {},
      project.path,
    );

    initPerformanceTracing();
    await runInRootSpan(
      async () =>
        await hre.solidity.build(await hre.solidity.getRootFilePaths(), {
          quiet: true,
        }),
    );

    const rootSpan = getTrace()?.rootSpan;
    assert.ok(rootSpan !== undefined, "Tracing should be on");

    const [build] = findSpans(rootSpan, "solidity.build");
    assert.equal(build.attributes["solidity.compilation_jobs"], 3);
    assert.equal(typeof build.attributes["solidity.compile_time_ms"], "number");

    const [compile] = findSpans(build, "solidity.compile");
    assert.equal(build.description, "unified");
    assert.equal(compile.description, "unified");
    const jobs = compile.spans.filter((s) => s.op === "solc.compile");
    assert.equal(jobs.length, 3);

    for (const job of jobs) {
      assert.equal(job.description, "0.8.30");
      assert.deepEqual(job.attributes, {
        "solc.version": "0.8.30",
        "solc.via_ir": false,
        "solidity.root_files": 1,
        "solidity.files": 1,
        "solc.success": true,
      });
      assert.equal(job.success, true);
    }
  });

  it("records whether each compilation job uses the IR pipeline", async () => {
    await using project = await useTestProjectTemplate({
      name: "test",
      version: "1.0.0",
      files: {
        "contracts/A.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract A {}`,
      },
    });
    const hre = await createHardhatRuntimeEnvironment(
      { solidity: { version: "0.8.30", settings: { viaIR: true } } },
      {},
      project.path,
    );

    initPerformanceTracing();
    await runInRootSpan(
      async () =>
        await hre.solidity.build(await hre.solidity.getRootFilePaths(), {
          quiet: true,
        }),
    );

    const rootSpan = getTrace()?.rootSpan;
    assert.ok(rootSpan !== undefined, "Tracing should be on");

    const [job] = findSpans(rootSpan, "solc.compile");
    assert.equal(job.attributes["solc.via_ir"], true);
  });

  it("records whether each compilation job compiled", async () => {
    await using project = await useTestProjectTemplate({
      name: "test",
      version: "1.0.0",
      files: {
        "contracts/A.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract A {}`,
        "contracts/B.sol": `// SPDX-License-Identifier: UNLICENSED\npragma solidity ^0.8.30;\ncontract B { uint x = ; }`,
      },
    });
    const hre = await createHardhatRuntimeEnvironment(
      { solidity: { version: "0.8.30", isolated: true } },
      {},
      project.path,
    );

    initPerformanceTracing();
    await runInRootSpan(
      async () =>
        await hre.solidity.build(await hre.solidity.getRootFilePaths(), {
          quiet: true,
        }),
    );

    const rootSpan = getTrace()?.rootSpan;
    assert.ok(rootSpan !== undefined, "Tracing should be on");

    const jobs = findSpans(rootSpan, "solc.compile");
    assert.deepEqual(jobs.map((job) => job.attributes["solc.success"]).sort(), [
      false,
      true,
    ]);
  });
});

function findSpans(span: Span, op: string): Span[] {
  return [
    ...(span.op === op ? [span] : []),
    ...span.spans.flatMap((child) => findSpans(child, op)),
  ];
}
