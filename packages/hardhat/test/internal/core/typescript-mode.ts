import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertThrowsHardhatError,
  IS_NODE_TYPESCRIPT_MODE_SUPPORTED,
  NODE_TYPESCRIPT_MODE_MIN_VERSION,
} from "@nomicfoundation/hardhat-test-utils";

import {
  assertTypeScriptModeIsSupported,
  getMinNodeVersionForNodeTypeScriptMode,
  getTypeScriptMode,
} from "../../../src/internal/core/typescript-mode.js";

const PACKAGE_JSON_PATH = "/project/package.json";

function packageJsonWithHardhatField(hardhat: unknown) {
  const packageJson = { name: "project", version: "1.0.0", hardhat };
  return packageJson;
}

describe("getTypeScriptMode", () => {
  it(`should return "tsx" when there's no hardhat field`, () => {
    assert.equal(
      getTypeScriptMode(
        { name: "project", version: "1.0.0" },
        PACKAGE_JSON_PATH,
      ),
      "tsx",
    );
  });

  it(`should return "tsx" when the hardhat field has no typescript setting`, () => {
    assert.equal(
      getTypeScriptMode(packageJsonWithHardhatField({}), PACKAGE_JSON_PATH),
      "tsx",
    );
  });

  for (const mode of ["node", "tsx"] as const) {
    it(`should return "${mode}" when it's set`, () => {
      assert.equal(
        getTypeScriptMode(
          packageJsonWithHardhatField({ typescript: mode }),
          PACKAGE_JSON_PATH,
        ),
        mode,
      );
    });
  }

  for (const [description, hardhat, shownHardhat] of [
    ["a string", "node", `"node"`],
    ["null", null, "null"],
    ["an array", ["node"], `["node"]`],
  ] as const) {
    it(`should throw if the hardhat field is ${description}`, () => {
      assertThrowsHardhatError(
        () =>
          getTypeScriptMode(
            packageJsonWithHardhatField(hardhat),
            PACKAGE_JSON_PATH,
          ),
        HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
        {
          packageJsonPath: PACKAGE_JSON_PATH,
          reason: `it must be an object, but it's ${shownHardhat}`,
        },
      );
    });
  }

  it("should throw if the hardhat field has an unknown setting", () => {
    assertThrowsHardhatError(
      () =>
        getTypeScriptMode(
          packageJsonWithHardhatField({ typescript: "node", foo: 1 }),
          PACKAGE_JSON_PATH,
        ),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
      {
        packageJsonPath: PACKAGE_JSON_PATH,
        reason: `unknown setting "foo". The supported settings are: "typescript"`,
      },
    );
  });

  for (const [description, value, shownValue] of [
    ["an unknown mode", "deno", `"deno"`],
    ["a non-string", 1, "1"],
    ["a boolean", false, "false"],
  ] as const) {
    it(`should throw if typescript is ${description}`, () => {
      assertThrowsHardhatError(
        () =>
          getTypeScriptMode(
            packageJsonWithHardhatField({ typescript: value }),
            PACKAGE_JSON_PATH,
          ),
        HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
        {
          packageJsonPath: PACKAGE_JSON_PATH,
          reason: `the "typescript" setting must be "node" or "tsx", but it's ${shownValue}`,
        },
      );
    });
  }
});

describe("getMinNodeVersionForNodeTypeScriptMode", () => {
  for (const [nodeVersion, minimumVersion] of [
    ["20.18.0", "22.18.0"],
    ["22.13.0", "22.18.0"],
    ["22.17.1", "22.18.0"],
    ["22.18.0", undefined],
    ["22.20.0", undefined],
    ["23.11.0", "24.3.0"],
    ["24.0.0", "24.3.0"],
    ["24.2.0", "24.3.0"],
    ["24.2.0-rc.1", "24.3.0"],
    ["24.3.0", undefined],
    ["25.0.0", undefined],
    ["26.0.0", undefined],
    ["27.0.0-nightly20270101a1b2c3d4e5", undefined],
    ["not-a-version", undefined],
  ] as const) {
    it(`should return ${minimumVersion ?? "undefined"} for Node.js ${nodeVersion}`, () => {
      assert.equal(
        getMinNodeVersionForNodeTypeScriptMode(nodeVersion),
        minimumVersion,
      );
    });
  }
});

describe("assertTypeScriptModeIsSupported", () => {
  let originalNodeVersion: PropertyDescriptor | undefined;
  let originalBunVersion: PropertyDescriptor | undefined;
  let originalTypeScriptFeature: PropertyDescriptor | undefined;

  function setNodeVersion(version: string) {
    Object.defineProperty(process.versions, "node", {
      value: version,
      writable: false, // Read-only, as the original
      enumerable: true,
      configurable: true, // Allows us to restore it later
    });
  }

  function setBunVersion(version: string) {
    Object.defineProperty(process.versions, "bun", {
      value: version,
      writable: false,
      enumerable: true,
      configurable: true,
    });
  }

  function setTypeScriptFeature(value: "strip" | "transform" | false) {
    Object.defineProperty(process.features, "typescript", {
      get: () => value,
      enumerable: true,
      configurable: true,
    });
  }

  function restore(
    target: object,
    property: string,
    descriptor: PropertyDescriptor | undefined,
  ) {
    if (descriptor === undefined) {
      Reflect.deleteProperty(target, property);
    } else {
      Object.defineProperty(target, property, descriptor);
    }
  }

  beforeEach(() => {
    originalNodeVersion = Object.getOwnPropertyDescriptor(
      process.versions,
      "node",
    );
    originalBunVersion = Object.getOwnPropertyDescriptor(
      process.versions,
      "bun",
    );
    originalTypeScriptFeature = Object.getOwnPropertyDescriptor(
      process.features,
      "typescript",
    );
  });

  afterEach(() => {
    restore(process.versions, "node", originalNodeVersion);
    restore(process.versions, "bun", originalBunVersion);
    restore(process.features, "typescript", originalTypeScriptFeature);
  });

  it(`shouldn't throw for the "tsx" mode, even if Node.js can't strip types`, () => {
    setNodeVersion("22.13.0");
    setTypeScriptFeature(false);

    assertTypeScriptModeIsSupported("tsx", PACKAGE_JSON_PATH);
  });

  for (const [nodeVersion, typescriptFeature, minimumVersion] of [
    ["22.13.0", false, "22.18.0"],
    ["24.2.0", "strip", "24.3.0"],
  ] as const) {
    it(`should throw for the "node" mode on Node.js ${nodeVersion}, asking to upgrade to ${minimumVersion}`, () => {
      setNodeVersion(nodeVersion);
      setTypeScriptFeature(typescriptFeature);

      assertThrowsHardhatError(
        () => assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH),
        HardhatError.ERRORS.CORE.GENERAL
          .NODE_TYPESCRIPT_MODE_UNSUPPORTED_NODE_VERSION,
        {
          packageJsonPath: PACKAGE_JSON_PATH,
          nodeVersion,
          minimumVersion,
        },
      );
    });
  }

  it(`should throw for the "node" mode if type stripping is turned off`, () => {
    setNodeVersion("24.3.0");
    setTypeScriptFeature(false);

    assertThrowsHardhatError(
      () => assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH),
      HardhatError.ERRORS.CORE.GENERAL
        .NODE_TYPESCRIPT_MODE_TYPE_STRIPPING_DISABLED,
      { packageJsonPath: PACKAGE_JSON_PATH },
    );
  });

  for (const typescriptFeature of ["strip", "transform"] as const) {
    it(`shouldn't throw for the "node" mode on a supported Node.js, when its TypeScript support is "${typescriptFeature}"`, () => {
      setNodeVersion("24.3.0");
      setTypeScriptFeature(typescriptFeature);

      assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH);
    });
  }

  it(`shouldn't throw for the "node" mode on Bun`, () => {
    setNodeVersion("22.13.0");
    setBunVersion("1.3.0");
    setTypeScriptFeature(false);

    assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH);
  });
});

describe("the TypeScript mode constants of hardhat-test-utils", () => {
  it("should agree with assertTypeScriptModeIsSupported in the current process", () => {
    assert.equal(
      NODE_TYPESCRIPT_MODE_MIN_VERSION,
      getMinNodeVersionForNodeTypeScriptMode(process.versions.node),
    );

    if (IS_NODE_TYPESCRIPT_MODE_SUPPORTED) {
      assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH);
    } else if (NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined) {
      assertThrowsHardhatError(
        () => assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH),
        HardhatError.ERRORS.CORE.GENERAL
          .NODE_TYPESCRIPT_MODE_UNSUPPORTED_NODE_VERSION,
        {
          packageJsonPath: PACKAGE_JSON_PATH,
          nodeVersion: process.versions.node,
          minimumVersion: NODE_TYPESCRIPT_MODE_MIN_VERSION,
        },
      );
    } else {
      assertThrowsHardhatError(
        () => assertTypeScriptModeIsSupported("node", PACKAGE_JSON_PATH),
        HardhatError.ERRORS.CORE.GENERAL
          .NODE_TYPESCRIPT_MODE_TYPE_STRIPPING_DISABLED,
        { packageJsonPath: PACKAGE_JSON_PATH },
      );
    }
  });
});
