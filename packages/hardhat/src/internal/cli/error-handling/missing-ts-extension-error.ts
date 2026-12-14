import path from "node:path";

import { exists, isDirectory } from "@nomicfoundation/hardhat-utils/fs";

import { getErrorChain } from "../telemetry/error-classification/helpers.js";

/**
 * The message of the `ERR_MODULE_NOT_FOUND` error that Node.js throws when an
 * ESM import can't be resolved to a file.
 */
const MODULE_NOT_FOUND_REGEX = /^Cannot find module '(.+)' imported from (.+)$/;

/**
 * The message of the `ERR_UNSUPPORTED_DIR_IMPORT` error that Node.js throws
 * when an ESM import resolves to a directory.
 */
const UNSUPPORTED_DIR_IMPORT_REGEX =
  /^Directory import '(.+)' is not supported resolving ES modules imported from (.+)$/;

export interface MissingTsExtensionFailure {
  /** The path that couldn't be imported. */
  importPath: string;
  /** The file that imports it. */
  importerPath: string;
  /** The TypeScript file that the import refers to, which exists. */
  suggestedPath: string;
}

/**
 * Detect whether a given error was caused by importing a TypeScript file
 * without its `.ts` extension, which can be:
 *  - a `.js` extension: `./x.js` when `./x.ts` exists
 *  - no extension: `./x` when `./x.ts` exists
 *  - a directory: `./dir` when `./dir/index.ts` exists
 *
 * tsx resolves all of these to the TypeScript file, but Node.js doesn't, so
 * running TypeScript with Node.js's type stripping fails with an error that
 * doesn't mention the TypeScript file.
 *
 * Files in `node_modules` are ignored, as Node.js doesn't strip types there,
 * so using the `.ts` extension wouldn't fix the import.
 */
export async function detectMissingTsExtension(
  error: Error,
): Promise<MissingTsExtensionFailure | undefined> {
  for (const chainedError of getErrorChain(error)) {
    if (!("code" in chainedError)) {
      continue;
    }

    // Node.js may add a hint on the lines after the first one
    const [firstLine] = chainedError.message.split("\n");

    let match: RegExpExecArray | null = null;
    let isDirectoryImport = false;

    if (chainedError.code === "ERR_MODULE_NOT_FOUND") {
      match = MODULE_NOT_FOUND_REGEX.exec(firstLine);
    } else if (chainedError.code === "ERR_UNSUPPORTED_DIR_IMPORT") {
      match = UNSUPPORTED_DIR_IMPORT_REGEX.exec(firstLine);
      isDirectoryImport = true;
    }

    if (match === null) {
      continue;
    }

    const [, importPath, importerPath] = match;

    if (isInNodeModules(importPath) || isInNodeModules(importerPath)) {
      continue;
    }

    const suggestedPath = getSuggestedPath(importPath, isDirectoryImport);

    // A directory can't be imported, so suggesting it wouldn't fix the import
    if (!(await exists(suggestedPath)) || (await isDirectory(suggestedPath))) {
      continue;
    }

    return { importPath, importerPath, suggestedPath };
  }

  return undefined;
}

function getSuggestedPath(
  importPath: string,
  isDirectoryImport: boolean,
): string {
  if (isDirectoryImport) {
    return path.join(importPath, "index.ts");
  }

  if (path.extname(importPath) === ".js") {
    return `${importPath.slice(0, -".js".length)}.ts`;
  }

  // Imports without an extension, including names with a dot, like
  // `./hardhat.common`, which tsx resolves to `./hardhat.common.ts`
  return `${importPath}.ts`;
}

function isInNodeModules(filePath: string): boolean {
  return filePath.split(/[\\/]/).includes("node_modules");
}
