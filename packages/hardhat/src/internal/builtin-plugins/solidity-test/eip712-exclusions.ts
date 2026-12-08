import type { ResolvedFile } from "../../../types/solidity/resolved-file.js";

import path from "node:path";

import { matchesAnyGlob } from "../../utils/glob.js";
import { toUserSourceName } from "../solidity/source-names.js";

/**
 * Selects the files that the `eip712Types.exclude` globs match, and spells
 * each one the way EDR expects it in `eip712ExcludeGlobs`.
 *
 * The globs are matched against each file's user source name: the path
 * relative to the project root for a project file (`contracts/Foo.sol`), and
 * `npm/<package>@<version>/...` for a dependency. Neither depends on where the
 * package manager put the files, so the same glob works under npm, pnpm, or a
 * monorepo that hoists packages outside the project root.
 *
 * EDR matches globs against paths on disk instead, where a pnpm install lives
 * under `node_modules/.pnpm/...`. So the matching happens here, and EDR is
 * handed the matched files as literal paths, which it spells relative to the
 * project root when inside it and absolute otherwise, always with forward
 * slashes. Glob metacharacters are escaped so each path matches only itself.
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

  // Every metacharacter is wrapped in a character class of itself, which is
  // the one escape that works on every platform: a backslash only escapes on
  // Unix, and a `]` is literal when it's the first member of a class.
  return spelledPath.replace(/[*?[\]{}\\]/g, (c) =>
    c === "\\" ? "[\\\\]" : `[${c}]`,
  );
}
