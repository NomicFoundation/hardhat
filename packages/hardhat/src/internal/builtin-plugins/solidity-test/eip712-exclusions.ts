import type { ResolvedFile } from "../../../types/solidity/resolved-file.js";

import path from "node:path";

import { matchesAnyGlob } from "../../utils/glob.js";
import { toUserSourceName } from "../solidity/source-names.js";

/**
 * Matches the `eip712Types.exclude` globs against user source names
 * (`contracts/Foo.sol`, `npm/<package>@<version>/...`), which don't depend on
 * the package manager, and returns the matched files as escaped literal paths
 * for EDR's `eip712ExcludeGlobs`. EDR itself matches against on-disk paths,
 * where a pnpm install lives under `node_modules/.pnpm/...`.
 */
export function collectEip712ExcludedPaths(
  files: Iterable<ResolvedFile>,
  excludeGlobs: string[],
  projectRoot: string,
): string[] {
  if (excludeGlobs.length === 0) {
    return [];
  }

  const excludedPaths: string[] = [];

  for (const file of files) {
    if (matchesAnyGlob(toUserSourceName(file.inputSourceName), excludeGlobs)) {
      excludedPaths.push(toLiteralGlob(file.fsPath, projectRoot));
    }
  }

  return excludedPaths;
}

function toLiteralGlob(fsPath: string, projectRoot: string): string {
  const relativePath = path.relative(projectRoot, fsPath);

  const isInsideRoot =
    relativePath !== "" &&
    relativePath !== ".." &&
    !relativePath.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativePath);

  const spelledPath = (isInsideRoot ? relativePath : fsPath)
    .split(path.sep)
    .join("/");

  // Character classes are the one escape that works everywhere: backslash
  // escapes only on Unix, and `]` is literal as the first member of a class.
  return spelledPath.replace(/[*?[\]{}\\]/g, (c) =>
    c === "\\" ? "[\\\\]" : `[${c}]`,
  );
}
