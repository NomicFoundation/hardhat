import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { latestSupportedSolidityVersion } from "@nomicfoundation/edr";

import { instrumentSolidityFileForCompilationJob } from "../../../../src/internal/builtin-plugins/coverage/instrumentation.js";

describe("Instrumentation version selection", () => {
  it("should should use the latesst supported Solidity version", async () => {
    const { instrumentationVersion } = instrumentSolidityFileForCompilationJob({
      sourceName: "Foo.sol",
      compilationJobSolcVersion: "100.0.0",
      fileContent: "",
    });

    assert.equal(instrumentationVersion, latestSupportedSolidityVersion());
  });

  it("should should use the selected Solidity version", async () => {
    const supportedVersion = "0.8.28";

    const { instrumentationVersion } = instrumentSolidityFileForCompilationJob({
      sourceName: "Foo.sol",
      compilationJobSolcVersion: supportedVersion,
      fileContent: "",
    });

    assert.equal(instrumentationVersion, supportedVersion);
  });

  it("should use the release version for a prerelease that is supported", async () => {
    const { instrumentationVersion } = instrumentSolidityFileForCompilationJob({
      sourceName: "Foo.sol",
      compilationJobSolcVersion: "0.8.28-pre.1",
      fileContent: "",
    });

    assert.equal(instrumentationVersion, "0.8.28");
  });

  it("should use the latest supported Solidity version for a prerelease that is not supported", async () => {
    const { instrumentationVersion } = instrumentSolidityFileForCompilationJob({
      sourceName: "Foo.sol",
      compilationJobSolcVersion: "100.0.0-pre.1",
      fileContent: "",
    });

    assert.equal(instrumentationVersion, latestSupportedSolidityVersion());
  });
});
