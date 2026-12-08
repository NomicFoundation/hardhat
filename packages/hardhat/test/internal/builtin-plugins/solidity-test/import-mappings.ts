import type {
  NpmPackageResolvedFile,
  ProjectResolvedFile,
  ResolvedNpmPackage,
} from "../../../../src/types/solidity.js";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ImportMappingsCollector } from "../../../../src/internal/builtin-plugins/solidity-test/import-mappings.js";
import { ResolvedFileType } from "../../../../src/types/solidity.js";

const PROJECT_PACKAGE: ResolvedNpmPackage = {
  name: "hardhat-project",
  version: "1.2.3",
  rootFsPath: "/project",
  inputSourceNameRoot: "project",
};

function createProjectFile(sourcePath: string): ProjectResolvedFile {
  return {
    type: ResolvedFileType.PROJECT_FILE,
    inputSourceName: `project/${sourcePath}`,
    fsPath: `/project/${sourcePath}`,
    content: { text: "", importPaths: [], versionPragmas: [] },
    package: PROJECT_PACKAGE,
  };
}

function createNpmFile(
  packageName: string,
  version: string,
  subPath: string,
  packageFsPath: string = `/project/node_modules/${packageName}`,
): NpmPackageResolvedFile {
  return {
    type: ResolvedFileType.NPM_PACKAGE_FILE,
    inputSourceName: `npm/${packageName}@${version}/${subPath}`,
    fsPath: `${packageFsPath}/${subPath}`,
    content: { text: "", importPaths: [], versionPragmas: [] },
    package: {
      name: packageName,
      version,
      rootFsPath: packageFsPath,
      inputSourceNameRoot: `npm/${packageName}@${version}`,
    },
  };
}

describe("ImportMappingsCollector", () => {
  it("maps a package import to the file it resolved to", () => {
    const collector = new ImportMappingsCollector();

    collector.onImportResolved(
      createProjectFile("test/Foo.t.sol"),
      "forge-std/src/Test.sol",
      createNpmFile("forge-std", "1.9.4", "src/Test.sol"),
    );

    assert.deepEqual(collector.importMappings, {
      "forge-std/src/Test.sol": "/project/node_modules/forge-std/src/Test.sol",
    });
    assert.deepEqual(collector.ambiguousImports, []);
  });

  it("leaves out relative imports, which need no mapping", () => {
    const collector = new ImportMappingsCollector();
    const test = createProjectFile("test/Foo.t.sol");

    collector.onImportResolved(
      test,
      "./Helper.sol",
      createProjectFile("test/Helper.sol"),
    );
    collector.onImportResolved(
      test,
      "../contracts/Foo.sol",
      createProjectFile("contracts/Foo.sol"),
    );

    assert.deepEqual(collector.importMappings, {});
  });

  it("maps the imports of the files the test imports too", () => {
    const collector = new ImportMappingsCollector();
    const forgeStd = createNpmFile("forge-std", "1.9.4", "src/Test.sol");

    collector.onImportResolved(
      createProjectFile("test/Foo.t.sol"),
      "forge-std/src/Test.sol",
      forgeStd,
    );
    collector.onImportResolved(
      forgeStd,
      "forge-std/src/Vm.sol",
      createNpmFile("forge-std", "1.9.4", "src/Vm.sol"),
    );

    assert.deepEqual(collector.importMappings, {
      "forge-std/src/Test.sol": "/project/node_modules/forge-std/src/Test.sol",
      "forge-std/src/Vm.sol": "/project/node_modules/forge-std/src/Vm.sol",
    });
  });

  it("maps an import path written by several files to one file only once", () => {
    const collector = new ImportMappingsCollector();
    const dep = createNpmFile("dep", "1.0.0", "Dep.sol");

    collector.onImportResolved(
      createProjectFile("test/First.t.sol"),
      "dep/Dep.sol",
      dep,
    );
    collector.onImportResolved(
      createProjectFile("test/Second.t.sol"),
      "dep/Dep.sol",
      dep,
    );

    assert.deepEqual(collector.importMappings, {
      "dep/Dep.sol": "/project/node_modules/dep/Dep.sol",
    });
    assert.deepEqual(collector.ambiguousImports, []);
  });

  it("keeps the first file and reports the ambiguity when an import path resolves to several", () => {
    const collector = new ImportMappingsCollector();

    collector.onImportResolved(
      createProjectFile("test/Foo.t.sol"),
      "dep/Dep.sol",
      createNpmFile("dep", "1.0.0", "Dep.sol"),
    );
    collector.onImportResolved(
      createNpmFile("other", "1.0.0", "Other.sol"),
      "dep/Dep.sol",
      createNpmFile(
        "dep",
        "2.0.0",
        "Dep.sol",
        "/project/node_modules/other/node_modules/dep",
      ),
    );

    assert.deepEqual(collector.importMappings, {
      "dep/Dep.sol": "/project/node_modules/dep/Dep.sol",
    });
    assert.deepEqual(collector.ambiguousImports, [
      {
        importPath: "dep/Dep.sol",
        paths: [
          "/project/node_modules/dep/Dep.sol",
          "/project/node_modules/other/node_modules/dep/Dep.sol",
        ],
      },
    ]);
  });

  it("is empty when no import was resolved", () => {
    const collector = new ImportMappingsCollector();

    assert.deepEqual(collector.importMappings, {});
    assert.deepEqual(collector.ambiguousImports, []);
  });
});
