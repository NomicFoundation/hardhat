import type { SemverVersion } from "@nomicfoundation/hardhat-utils/fast-semver";

import {
  lowerThan,
  parseVersion,
} from "@nomicfoundation/hardhat-utils/fast-semver";

/**
 * The first Node.js versions of each release line that support Hardhat's
 * `"node"` TypeScript mode.
 *
 * This mirrors the rule in `hardhat`'s `src/internal/core/typescript-mode.ts`,
 * which this package can't import. A test in `hardhat` checks that they agree.
 */
const NODE_TYPESCRIPT_MODE_MIN_VERSIONS: readonly SemverVersion[] = [
  [22, 18, 0],
  [24, 3, 0],
];

function getNodeTypeScriptModeMinVersion(): string | undefined {
  const version = parseVersion(process.versions.node, {
    allowPrerelease: true,
  });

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
 * The Node.js version that the current process would have to upgrade to, to
 * run a project in Hardhat's `"node"` TypeScript mode, or `undefined` if its
 * version supports it.
 */
export const NODE_TYPESCRIPT_MODE_MIN_VERSION: string | undefined =
  getNodeTypeScriptModeMinVersion();

/**
 * Whether the current process can run a project in Hardhat's `"node"`
 * TypeScript mode: its Node.js version supports it, and type stripping isn't
 * turned off.
 */
export const IS_NODE_TYPESCRIPT_MODE_SUPPORTED: boolean =
  NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined &&
  process.features.typescript !== false;
