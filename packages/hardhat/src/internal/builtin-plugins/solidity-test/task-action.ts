import type { EdrArtifactWithMetadata } from "./edr-artifacts.js";
import type { TestEvent } from "./types.js";
import type {
  BuildScope,
  SolidityBuildSystem,
} from "../../../types/solidity.js";
import type { NewTaskActionFunction } from "../../../types/tasks.js";
import type { TestRunResult } from "../../../types/test.js";
import type { Result } from "../../../types/utils.js";
import type { ObservabilityConfig, SuiteResult } from "@nomicfoundation/edr";

import { IncludeTraces } from "@nomicfoundation/edr";
import { HardhatError } from "@nomicfoundation/hardhat-errors";
import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import { exists } from "@nomicfoundation/hardhat-utils/fs";
import { resolveFromRoot } from "@nomicfoundation/hardhat-utils/path";
import { createNonClosingWriter } from "@nomicfoundation/hardhat-utils/stream";

import { getFullyQualifiedName } from "../../../utils/contract-names.js";
import { errorResult, successfulResult } from "../../../utils/result.js";
import { printErrorMessages } from "../../cli/error-handling/error-handler.js";
import { isSupportedChainType } from "../../edr/chain-type.js";
import { ArtifactManagerImplementation } from "../artifacts/artifact-manager.js";
import { getCoverageManager } from "../coverage/helpers/accessors.js";
import { getGasAnalyticsManager } from "../gas-analytics/helpers/accessors.js";
import { edrGasReportToHardhatGasMeasurements } from "../network-manager/edr/utils/convert-to-edr.js";
import { buildDependencyGraph } from "../solidity/build-system/dependency-graph-building.js";
import { readSourceFileFactory } from "../solidity/build-system/read-source-file.js";

import {
  buildEdrArtifactsWithMetadataForSources,
  sourceNameOf,
} from "./edr-artifacts.js";
import { collectEip712ExcludedPaths } from "./eip712-exclusions.js";
import {
  isTestSuiteArtifact,
  selectTestSourcePaths,
  warnAmbiguousImports,
  warnDeprecatedTestFail,
  warnUnparsableTestSources,
  solidityTestConfigToSolidityTestRunnerConfigArgs,
  writeTestRunOutput,
} from "./helpers.js";
import { ImportMappingsCollector } from "./import-mappings.js";
import { testReporter } from "./reporter.js";
import { run } from "./runner.js";
import {
  getTestProfile,
  resolveTestProfileName,
} from "./select-test-profile.js";

interface TestActionArguments {
  testFiles: string[];
  chainType: string;
  grep?: string;
  grepExclude?: string;
  noCompile: boolean;
  testSummaryIndex: number;
  testProfile?: string;
  includeTraces?: string;
}

export interface SolidityTestRunResult extends TestRunResult {
  suiteResults: SuiteResult[];
}

const runSolidityTests: NewTaskActionFunction<TestActionArguments> = async (
  {
    testFiles,
    chainType,
    grep,
    grepExclude,
    noCompile,
    testSummaryIndex,
    testProfile,
    includeTraces,
  },
  hre,
): Promise<Result<SolidityTestRunResult, SolidityTestRunResult>> => {
  // Set an environment variable that plugins can use to detect when a process is running tests
  process.env.HH_TEST = "true";

  const testProfileName = resolveTestProfileName(testProfile);
  const selectedTestProfile = getTestProfile(hre.config, testProfileName);

  const verbosity = hre.globalOptions.verbosity;

  // NOTE: The resolution from CWD mimics what `build` does. It's important for
  // both tasks to be aligned.
  const resolvedTestFilesArgument = testFiles.map((f) =>
    resolveFromRoot(process.cwd(), f),
  );

  await validateThatProvidedFilesAreTests(
    hre.solidity,
    testFiles,
    resolvedTestFilesArgument,
  );

  // Sets the NODE_ENV environment variable to "test" so the code can detect that tests are running
  // This is done by other JS/TS test frameworks like vitest
  process.env.NODE_ENV ??= "test";

  const parsedIncludeTraces = parseIncludeTraces(includeTraces);

  if (!isSupportedChainType(chainType)) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.ARGUMENTS.INVALID_VALUE_FOR_TYPE,
      {
        value: chainType,
        type: "ChainType",
        name: "chainType",
      },
    );
  }

  let testRootPathsToRun: string[];
  let scopes: BuildScope[];

  if (hre.config.solidity.splitTestsCompilation) {
    if (noCompile !== true) {
      await hre.tasks.getTask("build").run({
        noTests: true,
      });
    }

    ({ testRootPaths: testRootPathsToRun } = await hre.tasks
      .getTask("build")
      .run({
        files: testFiles,
        noContracts: true,
      }));
    console.log();

    scopes = ["contracts", "tests"];
  } else {
    if (noCompile !== true) {
      ({ testRootPaths: testRootPathsToRun } = await hre.tasks
        .getTask("build")
        .run({
          files: testFiles,
        }));
    } else {
      if (resolvedTestFilesArgument.length > 0) {
        testRootPathsToRun = resolvedTestFilesArgument;
      } else {
        testRootPathsToRun = [];
        const allRoots = await hre.solidity.getRootFilePaths({
          scope: "contracts",
        });

        for (const root of allRoots) {
          if ((await hre.solidity.getScope(root)) === "tests") {
            testRootPathsToRun.push(root);
          }
        }
      }
    }
    console.log();

    scopes = ["contracts"];
  }

  const testRootPathsSet = new Set(testRootPathsToRun);

  // EDR loads every artifact and build info from disk itself
  // (`runSolidityTestsFromPaths`), so only the test roots' artifacts are read
  // here, for test suite detection and result formatting.
  const {
    artifactsDirectories,
    testRootEdrArtifacts,
    compiledUserSourceNames,
  } = await loadTestInputs(hre.solidity, scopes, (userSourceName) =>
    testRootPathsSet.has(
      resolveFromRoot(hre.config.paths.root, userSourceName),
    ),
  );

  // When noCompile is enabled, only validate compiled artifacts for test roots
  // explicitly selected by the user. If no files were specified, skip
  // validating every discovered test root and run whatever compiled test
  // suites are available.
  if (
    !hre.config.solidity.splitTestsCompilation &&
    noCompile === true &&
    testFiles.length > 0
  ) {
    const compiledSources = new Set(
      Array.from(compiledUserSourceNames, (userSourceName) =>
        resolveFromRoot(hre.config.paths.root, userSourceName),
      ),
    );

    const notCompiledFiles: string[] = [];
    for (const root of testRootPathsToRun) {
      if (!compiledSources.has(root)) {
        notCompiledFiles.push(root);
      }
    }

    if (notCompiledFiles.length > 0) {
      throw new HardhatError(
        HardhatError.ERRORS.CORE.SOLIDITY_TESTS
          .SELECTED_TEST_FILES_NOT_COMPILED,
        {
          files: notCompiledFiles.map((f) => `- ${f}`).join("\n"),
        },
      );
    }
  }

  // ponytail: only covers the test roots; a test-source error in an imported
  // file shows its input source name. Map every artifact if that matters.
  const sourceNameToUserSourceName = new Map(
    testRootEdrArtifacts.map(({ userSourceName, edrArtifact }) => [
      edrArtifact.id.source,
      userSourceName,
    ]),
  );

  const testSuiteArtifacts = testRootEdrArtifacts.filter(({ edrArtifact }) =>
    isTestSuiteArtifact(edrArtifact),
  );

  for (const { edrArtifact } of testSuiteArtifacts) {
    warnDeprecatedTestFail(edrArtifact, sourceNameToUserSourceName);
  }

  const testSuiteIds = testSuiteArtifacts.map(
    ({ edrArtifact }) => edrArtifact.id,
  );

  // Maps each test suite's solc source name to its absolute path on disk. EDR
  // reads those to collect the inline test configuration and the EIP-712 struct
  // definitions.
  const { testSourcePaths, unparsableSources } = selectTestSourcePaths(
    testSuiteArtifacts.map(({ userSourceName, edrArtifact }) => ({
      sourceName: edrArtifact.id.source,
      userSourceName,
      path: resolveFromRoot(hre.config.paths.root, userSourceName),
      solcVersion: edrArtifact.id.solcVersion,
    })),
  );

  if (unparsableSources.length > 0) {
    warnUnparsableTestSources(unparsableSources);
  }

  let importMappings: Record<string, string> | undefined;
  let eip712ExcludedPaths: string[] | undefined;
  if (testSourcePaths !== undefined) {
    // The build resolved these imports but doesn't keep the resolution, so
    // it's redone here: one more pass over the test sources and their imports.
    const importMappingsCollector = new ImportMappingsCollector();

    const dependencyGraph = await buildDependencyGraph(
      testRootPathsToRun,
      hre.config.paths.root,
      readSourceFileFactory(hre.hooks),
      hre.hooks,
      importMappingsCollector.onImportResolved,
    );

    importMappings = importMappingsCollector.importMappings;

    if (importMappingsCollector.ambiguousImports.length > 0) {
      warnAmbiguousImports(importMappingsCollector.ambiguousImports);
    }

    // EDR follows the same imports, so the graph holds every file it can
    // reach, which is every file an `exclude` glob could apply to.
    eip712ExcludedPaths = collectEip712ExcludedPaths(
      dependencyGraph.getAllFiles(),
      selectedTestProfile.eip712Types.exclude,
      hre.config.paths.root,
    );
  }

  console.log("Running Solidity tests");
  console.log();

  let includesFailures = false;
  let includesErrors = false;

  let observabilityConfig: ObservabilityConfig | undefined;
  if (hre.globalOptions.coverage) {
    const coverage = getCoverageManager(hre);
    observabilityConfig = {
      codeCoverage: {
        onCollectedCoverageCallback: async (coverageData: Uint8Array[]) => {
          const tags = coverageData.map((tag) =>
            Buffer.from(tag).toString("hex"),
          );

          await coverage.addData(tags);
        },
      },
    };
  }

  // Extract hardfork from the selected network configuration
  let hardfork: string | undefined;
  if (hre.globalOptions.network !== undefined) {
    const networkName = hre.globalOptions.network;
    const networkConfig = hre.config.networks[networkName];
    if (networkConfig !== undefined && networkConfig.type === "edr-simulated") {
      hardfork = networkConfig.hardfork;
    }
  }

  const testRunnerConfig =
    await solidityTestConfigToSolidityTestRunnerConfigArgs({
      chainType,
      projectRoot: hre.config.paths.root,
      hardfork,
      config: selectedTestProfile,
      verbosity,
      includeTraces: parsedIncludeTraces,
      observability: observabilityConfig,
      testPattern: grep,
      excludeTestPattern: grepExclude,
      generateGasReport:
        hre.globalOptions.gasStats ||
        hre.globalOptions.gasStatsJson !== undefined,
      testSourcePaths,
      importMappings,
      eip712ExcludedPaths,
      testProfile: testProfileName,
      declaredTestProfiles: Object.keys(hre.config.test.solidity.profiles),
    });
  await hre.hooks.runHandlerChain(
    "test",
    "onTestRunStart",
    ["solidity"],
    async () => {},
  );

  const runStream = run(
    chainType,
    artifactsDirectories,
    testSuiteIds,
    testRunnerConfig,
    sourceNameToUserSourceName,
  );

  let failed = 0;
  let passed = 0;
  let skipped = 0;
  let failureOutput = "";
  const suiteResults: SuiteResult[] = [];
  const testReporterStream = runStream
    .on("data", (event: TestEvent) => {
      if (event.type === "suite:done") {
        suiteResults.push(event.data);
        if (event.data.testResults.some(({ status }) => status === "Failure")) {
          includesFailures = true;
        }
      } else if (event.type === "run:done") {
        const { gasReport } = event.data;

        // Gas report may be undefined if gas analytics is disabled
        if (gasReport === undefined) {
          return;
        }

        const testContractFqns = testSuiteIds.map(({ name, source }) =>
          getFullyQualifiedName(source, name),
        );

        // we can't use the onGasMeasurement hook here as it's async and stream
        // handlers are sync
        const gasMeasurements = edrGasReportToHardhatGasMeasurements(
          gasReport,
          testContractFqns,
        );

        const gasAnalytics = getGasAnalyticsManager(hre);
        for (const measurement of gasMeasurements) {
          gasAnalytics.addGasMeasurement(measurement);
        }
      }
    })
    .compose(async function* (source) {
      const reporter = testReporter(
        source,
        sourceNameToUserSourceName,
        verbosity,
        testSummaryIndex,
      );

      for await (const value of reporter) {
        if (typeof value === "string") {
          yield value;
        } else {
          failed = value.failed;
          passed = value.passed;
          skipped = value.skipped;
          failureOutput = value.failureOutput;
        }
      }
    });

  const testRunError = await writeTestRunOutput(
    runStream,
    testReporterStream,
    createNonClosingWriter(process.stdout),
  );

  if (testRunError !== undefined) {
    ensureError(testRunError);
    await printErrorMessages(testRunError, hre.globalOptions.showStackTraces);
    includesErrors = true;
  }

  await hre.hooks.runHandlerChain(
    "test",
    "onTestWorkerDone",
    ["solidity"],
    async () => {},
  );

  await hre.hooks.runHandlerChain(
    "test",
    "onTestRunDone",
    ["solidity"],
    async () => {},
  );

  console.log();

  const result = {
    summary: { failed, passed, skipped, todo: 0, failureOutput },
    suiteResults,
  };

  return includesFailures || includesErrors
    ? errorResult(result)
    : successfulResult(result);
};

/**
 * Validates that the test files provided by the user, resolved in this case,
 * are actually test files.
 *
 * @param solidity The solidity build system
 * @param testFiles The test files, as provided by the user
 * @param resolvedTestFilesArgument The resolved testFiles
 */
async function validateThatProvidedFilesAreTests(
  solidity: SolidityBuildSystem,
  testFiles: string[],
  resolvedTestFilesArgument: string[],
) {
  const existsResults = await Promise.all(
    resolvedTestFilesArgument.map((rootPath) => exists(rootPath)),
  );

  const missing: string[] = testFiles.filter((_, i) => !existsResults[i]);

  if (missing.length > 0) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.SOLIDITY_TESTS.SELECTED_TEST_FILES_DO_NOT_EXIST,
      {
        files: missing.map((f) => `- ${f}`).join("\n"),
      },
    );
  }

  const scopes = await Promise.all(
    resolvedTestFilesArgument.map((rootPath) => solidity.getScope(rootPath)),
  );

  const nonTests: string[] = testFiles.filter((_, i) => scopes[i] !== "tests");

  if (nonTests.length > 0) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.SOLIDITY_TESTS
        .SELECTED_FILES_ARE_NOT_SOLIDITY_TESTS,
      {
        files: nonTests.map((f) => `- ${f}`).join("\n"),
      },
    );
  }
}

/**
 * Loads what the JS side still needs; EDR loads the full artifact and build
 * info set itself.
 *
 * - the artifacts directories, for EDR;
 * - the artifacts of the test roots, for test suite detection and formatting;
 * - the user source names of every artifact (an fs listing, no file contents),
 *   to validate `--no-compile` runs.
 */
async function loadTestInputs(
  solidity: SolidityBuildSystem,
  scopes: BuildScope[],
  isTestRootSourceName: (userSourceName: string) => boolean,
): Promise<{
  artifactsDirectories: string[];
  testRootEdrArtifacts: EdrArtifactWithMetadata[];
  compiledUserSourceNames: Set<string>;
}> {
  const artifactsDirectories: string[] = [];
  const testRootEdrArtifacts: EdrArtifactWithMetadata[] = [];
  const compiledUserSourceNames = new Set<string>();

  for (const scope of scopes) {
    const artifactsDir = await solidity.getArtifactsDirectory(scope);
    artifactsDirectories.push(artifactsDir);

    const artifactManager = new ArtifactManagerImplementation(artifactsDir);
    for (const fullyQualifiedName of await artifactManager.getAllFullyQualifiedNames()) {
      compiledUserSourceNames.add(sourceNameOf(fullyQualifiedName));
    }

    testRootEdrArtifacts.push(
      ...(await buildEdrArtifactsWithMetadataForSources(
        artifactManager,
        isTestRootSourceName,
      )),
    );
  }

  return {
    artifactsDirectories,
    testRootEdrArtifacts,
    compiledUserSourceNames,
  };
}

function parseIncludeTraces(value: string | undefined): IncludeTraces {
  switch (value) {
    case undefined:
      return IncludeTraces.None;
    case "failing":
      return IncludeTraces.Failing;
    case "all":
      return IncludeTraces.All;
    default:
      throw new HardhatError(
        HardhatError.ERRORS.CORE.ARGUMENTS.INVALID_VALUE_FOR_TYPE,
        {
          value,
          type: '"failing" | "all"',
          name: "includeTraces",
        },
      );
  }
}

export default runSolidityTests;
