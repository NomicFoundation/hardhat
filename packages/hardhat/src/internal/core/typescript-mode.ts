import type { HardhatConfig } from "../../types/config.js";
import type { SemverVersion } from "@nomicfoundation/hardhat-utils/fast-semver";
import type { PackageJson } from "@nomicfoundation/hardhat-utils/package";

import path from "node:path";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  lowerThan,
  parseVersion,
} from "@nomicfoundation/hardhat-utils/fast-semver";
import { isObject } from "@nomicfoundation/hardhat-utils/lang";
import { readClosestPackageJson } from "@nomicfoundation/hardhat-utils/package";
import { getRuntimeInfo } from "@nomicfoundation/hardhat-utils/runtime";

export type TypeScriptMode = HardhatConfig["typescript"];

/**
 * The first Node.js versions that run TypeScript with type stripping without
 * an experimental warning, by release line. Any later major version supports
 * it.
 */
const NODE_TYPESCRIPT_MODE_MIN_VERSIONS: readonly SemverVersion[] = [
  [22, 18, 0],
  [24, 3, 0],
];

/**
 * The TypeScript mode of a project whose `package.json` doesn't set one.
 */
const DEFAULT_TYPESCRIPT_MODE: TypeScriptMode = "tsx";

/**
 * The settings that the `"hardhat"` field of a project's `package.json` can
 * have.
 */
const SUPPORTED_HARDHAT_SETTINGS: readonly string[] = ["typescript"];

/**
 * Returns the TypeScript mode set by a project's `package.json`, in its
 * `"hardhat": { "typescript": "node" | "tsx" }` field, or the default one if
 * it doesn't set it.
 *
 * @param packageJson The parsed `package.json` of the project.
 * @param packageJsonPath The path to that `package.json`, used in errors.
 * @returns The TypeScript mode of the project.
 * @throws HardhatError if the `"hardhat"` field is invalid.
 */
export function getTypeScriptMode(
  packageJson: PackageJson,
  packageJsonPath: string,
): TypeScriptMode {
  return (
    getConfiguredTypeScriptMode(packageJson, packageJsonPath) ??
    DEFAULT_TYPESCRIPT_MODE
  );
}

/**
 * Returns the TypeScript mode set by a project's `package.json`, in its
 * `"hardhat": { "typescript": "node" | "tsx" }` field.
 *
 * @param packageJson The parsed `package.json` of the project.
 * @param packageJsonPath The path to that `package.json`, used in errors.
 * @returns The TypeScript mode of the project, or `undefined` if its
 * `package.json` doesn't set one.
 * @throws HardhatError if the `"hardhat"` field is invalid.
 */
export function getConfiguredTypeScriptMode(
  packageJson: PackageJson,
  packageJsonPath: string,
): TypeScriptMode | undefined {
  if (!("hardhat" in packageJson)) {
    return undefined;
  }

  const settings = packageJson.hardhat;

  if (!isObject(settings)) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
      {
        packageJsonPath,
        reason: `it must be an object, but it's ${JSON.stringify(settings)}`,
      },
    );
  }

  for (const key of Object.keys(settings)) {
    if (!SUPPORTED_HARDHAT_SETTINGS.includes(key)) {
      throw new HardhatError(
        HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
        {
          packageJsonPath,
          reason: `unknown setting "${key}". The supported settings are: ${SUPPORTED_HARDHAT_SETTINGS.map((s) => `"${s}"`).join(", ")}`,
        },
      );
    }
  }

  if (!("typescript" in settings)) {
    return undefined;
  }

  const mode = settings.typescript;

  if (!isTypeScriptMode(mode)) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.GENERAL.INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
      {
        packageJsonPath,
        reason: `the "typescript" setting must be "node" or "tsx", but it's ${JSON.stringify(mode)}`,
      },
    );
  }

  return mode;
}

/**
 * Reads the TypeScript mode of a project from its `package.json`.
 *
 * @param projectRoot The root of the project, i.e. the directory with its
 * `package.json`.
 * @returns The TypeScript mode of the project.
 * @throws HardhatError if the `"hardhat"` field is invalid.
 */
export async function readTypeScriptMode(
  projectRoot: string,
): Promise<TypeScriptMode> {
  const packageJson = await readClosestPackageJson(projectRoot);

  return getTypeScriptMode(packageJson, path.join(projectRoot, "package.json"));
}

/**
 * Returns the minimum Node.js version that the `"node"` TypeScript mode needs,
 * if the given one is lower.
 *
 * @param nodeVersion A Node.js version, as in `process.versions.node`.
 * @returns The minimum Node.js version to upgrade to, or `undefined` if the
 * given one supports the `"node"` TypeScript mode, or can't be parsed.
 */
export function getMinNodeVersionForNodeTypeScriptMode(
  nodeVersion: string,
): string | undefined {
  const version = parseVersion(nodeVersion, { allowPrerelease: true });

  // As when checking Hardhat's minimum Node.js version, a version that can't
  // be parsed is assumed to be supported
  if (version === undefined) {
    return undefined;
  }

  const minVersion = NODE_TYPESCRIPT_MODE_MIN_VERSIONS.find(
    ([major]) => major >= version[0],
  );

  if (minVersion === undefined || !lowerThan(version, minVersion)) {
    return undefined;
  }

  return minVersion.join(".");
}

/**
 * Throws if the current process can't run a project's TypeScript in the given
 * TypeScript mode.
 *
 * Only the `"node"` mode has requirements, and only when running on Node.js:
 * a version that supports type stripping without an experimental warning,
 * with type stripping turned on.
 *
 * @param mode The TypeScript mode of the project.
 * @param packageJsonPath The path to the `package.json` that sets the mode,
 * used in errors.
 * @throws HardhatError if the current process can't run the given mode.
 */
export function assertTypeScriptModeIsSupported(
  mode: TypeScriptMode,
  packageJsonPath: string,
): void {
  if (mode !== "node" || getRuntimeInfo()?.runtime !== "node") {
    return;
  }

  const nodeVersion = process.versions.node;
  const minimumVersion = getMinNodeVersionForNodeTypeScriptMode(nodeVersion);

  // The version is checked first, as the versions that don't support the
  // mode also report type stripping as turned off
  if (minimumVersion !== undefined) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.GENERAL
        .NODE_TYPESCRIPT_MODE_UNSUPPORTED_NODE_VERSION,
      { packageJsonPath, nodeVersion, minimumVersion },
    );
  }

  if (process.features.typescript === false) {
    throw new HardhatError(
      HardhatError.ERRORS.CORE.GENERAL
        .NODE_TYPESCRIPT_MODE_TYPE_STRIPPING_DISABLED,
      { packageJsonPath },
    );
  }
}

function isTypeScriptMode(value: unknown): value is TypeScriptMode {
  return value === "node" || value === "tsx";
}
