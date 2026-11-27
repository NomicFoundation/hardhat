import type { InstrumentationMetadata } from "@nomicfoundation/edr";

import {
  addStatementCoverageInstrumentation,
  latestSupportedSolidityVersion,
} from "@nomicfoundation/edr";
import { assertHardhatInvariant } from "@nomicfoundation/hardhat-errors";
import {
  lowerThanOrEqual,
  parseVersion,
} from "@nomicfoundation/hardhat-utils/fast-semver";

/**
 * Instruments a solidity source file as part of a compilation job. i.e. the
 * file is about to be compile as either a root file or a transitive dependency
 * of one of the root files.
 *
 * @param compilationJobSolcVersion The solc version that the compilation job
 *  will use.
 * @param sourceName The source name of the file, as present in the compilation
 *  job.
 * @param fileContent The contents of the file.
 * @returns An object with the instrumented source and its metadata, and the
 *  solidity version used to instrument the sources.
 */
export function instrumentSolidityFileForCompilationJob({
  compilationJobSolcVersion,
  sourceName,
  fileContent,
}: {
  compilationJobSolcVersion: string;
  sourceName: string;
  fileContent: string;
}): {
  source: string;
  metadata: InstrumentationMetadata[];
  instrumentationVersion: string;
} {
  const latestSupportedVersion = latestSupportedSolidityVersion();
  const parsedLatestSupportedVersion = parseVersion(latestSupportedVersion);
  assertHardhatInvariant(
    parsedLatestSupportedVersion !== undefined,
    `Invalid latest supported solidity version: ${latestSupportedVersion}`,
  );
  const parsedInstrumentationVersion = parseVersion(compilationJobSolcVersion, {
    allowPrerelease: true,
  });
  assertHardhatInvariant(
    parsedInstrumentationVersion !== undefined,
    `Invalid solc version: ${compilationJobSolcVersion}`,
  );
  // EDR only accepts release versions, so a prerelease (e.g. `0.8.35-pre.1`)
  // is instrumented as the release it precedes.
  let instrumentationVersion = parsedInstrumentationVersion.join(".");
  if (
    !lowerThanOrEqual(
      parsedInstrumentationVersion,
      parsedLatestSupportedVersion,
    )
  ) {
    instrumentationVersion = latestSupportedVersion;
  }
  const { source, metadata } = addStatementCoverageInstrumentation(
    fileContent,
    sourceName,
    instrumentationVersion,
  );

  return { source, metadata, instrumentationVersion };
}
