import type {
  NpmPackageResolvedFile,
  ProjectResolvedFile,
  ResolvedNpmPackage,
} from "../../../../src/types/solidity.js";
import type { TestResult } from "@nomicfoundation/edr";

import assert from "node:assert/strict";
import { symlink } from "node:fs/promises";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import { createEnvChanges } from "@nomicfoundation/hardhat-test-utils";
import { mkdir, writeUtf8File } from "@nomicfoundation/hardhat-utils/fs";

import { collectEip712ExcludedPaths } from "../../../../src/internal/builtin-plugins/solidity-test/eip712-exclusions.js";
import { createHardhatRuntimeEnvironment } from "../../../../src/internal/hre-initialization.js";
import { ResolvedFileType } from "../../../../src/types/solidity.js";
import { useTestProjectTemplate } from "../solidity/build-system/resolver/helpers.js";

const PROJECT_ROOT = path.resolve("/project");

const PROJECT_PACKAGE: ResolvedNpmPackage = {
  name: "hardhat-project",
  version: "1.2.3",
  rootFsPath: PROJECT_ROOT,
  inputSourceNameRoot: "project",
};

function createProjectFile(sourcePath: string): ProjectResolvedFile {
  return {
    type: ResolvedFileType.PROJECT_FILE,
    inputSourceName: `project/${sourcePath}`,
    fsPath: path.join(PROJECT_ROOT, sourcePath),
    content: { text: "", importPaths: [], versionPragmas: [] },
    package: PROJECT_PACKAGE,
  };
}

function createNpmFile(
  packageName: string,
  version: string,
  subPath: string,
  packageFsPath: string = path.join(PROJECT_ROOT, "node_modules", packageName),
): NpmPackageResolvedFile {
  return {
    type: ResolvedFileType.NPM_PACKAGE_FILE,
    inputSourceName: `npm/${packageName}@${version}/${subPath}`,
    fsPath: path.join(packageFsPath, subPath),
    content: { text: "", importPaths: [], versionPragmas: [] },
    package: {
      name: packageName,
      version,
      rootFsPath: packageFsPath,
      inputSourceNameRoot: `npm/${packageName}@${version}`,
    },
  };
}

describe("collectEip712ExcludedPaths", () => {
  it("excludes nothing when no glob is configured", () => {
    assert.deepEqual(
      collectEip712ExcludedPaths(
        [createProjectFile("contracts/Foo.sol")],
        [],
        PROJECT_ROOT,
      ),
      [],
    );
  });

  it("matches a project file by its project-relative name and spells it relative to the root", () => {
    assert.deepEqual(
      collectEip712ExcludedPaths(
        [
          createProjectFile("contracts/vendor/Permit.sol"),
          createProjectFile("contracts/Permit.sol"),
        ],
        ["contracts/vendor/**"],
        PROJECT_ROOT,
      ),
      ["contracts/vendor/Permit.sol"],
    );
  });

  it("matches a dependency by its solc source name wherever the package manager put it", () => {
    const pnpmPackageFsPath = path.join(
      PROJECT_ROOT,
      "node_modules/.pnpm/dep@1.0.0/node_modules/dep",
    );

    assert.deepEqual(
      collectEip712ExcludedPaths(
        [createNpmFile("dep", "1.0.0", "Dep.sol", pnpmPackageFsPath)],
        ["npm/dep@1.0.0/**"],
        PROJECT_ROOT,
      ),
      ["node_modules/.pnpm/dep@1.0.0/node_modules/dep/Dep.sol"],
    );
  });

  it("spells a file outside the project root as an absolute path with forward slashes", () => {
    const hoistedPackageFsPath = path.resolve("/monorepo/node_modules/dep");

    assert.deepEqual(
      collectEip712ExcludedPaths(
        [createNpmFile("dep", "1.0.0", "Dep.sol", hoistedPackageFsPath)],
        ["npm/dep@1.0.0/**"],
        PROJECT_ROOT,
      ),
      [path.join(hoistedPackageFsPath, "Dep.sol").split(path.sep).join("/")],
    );
  });

  it("escapes the glob metacharacters of a path so it matches only itself", () => {
    const packageFsPath = path.join(
      PROJECT_ROOT,
      "node_modules/.pnpm/dep@1.0.0_[x]{y}/node_modules/dep",
    );

    assert.deepEqual(
      collectEip712ExcludedPaths(
        [createNpmFile("dep", "1.0.0", "D*p?.sol", packageFsPath)],
        ["npm/dep@1.0.0/**"],
        PROJECT_ROOT,
      ),
      [
        "node_modules/.pnpm/dep@1.0.0_[[]x[]][{]y[}]/node_modules/dep/D[*]p[?].sol",
      ],
    );
  });
});

describe("solidity-test/eip712-exclusions with a pnpm-style install", () => {
  // The project declares only the `default` profile, so an ambient
  // `HARDHAT_TEST_PROFILE` would fail the runs.
  const envChanges = createEnvChanges();

  before(() => {
    envChanges.unsetEnvVar("HARDHAT_TEST_PROFILE");
  });

  after(() => {
    envChanges.restoreEnvVars();
  });

  async function runVendorTest(exclude: string[]): Promise<TestResult> {
    await using project = await useTestProjectTemplate({
      name: "eip712-pnpm",
      version: "1.0.0",
      files: {
        "test/Vendor.t.sol": `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {VendorPermit} from "vendor/Vendor.sol";

interface Vm {
  function eip712HashType(string calldata typeName) external pure returns (bytes32);
}

contract VendorTest {
  Vm internal constant vm =
    Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

  function test_vendorPermit() public pure {
    vm.eip712HashType("VendorPermit");
  }
}
`,
      },
    });

    // pnpm keeps the real package under `node_modules/.pnpm` and links it
    // from `node_modules/<package>`. The real directory is given glob
    // metacharacters, which pnpm never writes, so the test covers them too.
    const realPackagePath = path.join(
      project.path,
      "node_modules/.pnpm/vendor@1.0.0_[x]{y}/node_modules/vendor",
    );
    await mkdir(realPackagePath);
    await writeUtf8File(
      path.join(realPackagePath, "package.json"),
      JSON.stringify({ name: "vendor", version: "1.0.0" }),
    );
    await writeUtf8File(
      path.join(realPackagePath, "Vendor.sol"),
      `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

struct VendorPermit {
  address spender;
}
`,
    );
    // A junction so that it needs no privilege on Windows. The type is
    // ignored elsewhere.
    await symlink(
      realPackagePath,
      path.join(project.path, "node_modules/vendor"),
      "junction",
    );

    const hre = await createHardhatRuntimeEnvironment(
      {
        solidity: "0.8.28",
        test: { solidity: { eip712Types: { exclude } } },
      },
      {},
      project.path,
    );

    const result = await hre.tasks.getTask(["test", "solidity"]).run({});

    // A failing run reports the same shape under `error` instead of `value`.
    const { suiteResults } =
      result.success === true ? result.value : result.error;
    const testResult = suiteResults
      .flatMap(({ testResults }: { testResults: TestResult[] }) => testResults)
      .find(({ name }: TestResult) => name === "test_vendorPermit()");

    assert.ok(testResult !== undefined, "The run should include the test");

    return testResult;
  }

  it("collects the dependency's struct when nothing is excluded", async () => {
    const testResult = await runVendorTest([]);

    assert.equal(testResult.status, "Success", testResult.reason ?? "");
  });

  it("excludes the dependency by its solc source name, not by where pnpm put it", async () => {
    const testResult = await runVendorTest(["npm/vendor@1.0.0/**"]);

    assert.equal(testResult.status, "Failure");
    assert.match(
      testResult.reason ?? "",
      /EIP-712 type `VendorPermit` cannot be used: struct is declared only in a file excluded from EIP-712 type collection/,
    );
  });
});
