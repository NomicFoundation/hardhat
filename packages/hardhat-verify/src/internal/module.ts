import path from "node:path";
import { pathToFileURL } from "node:url";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import { exists } from "@nomicfoundation/hardhat-utils/fs";

// TODO: we should consider moving this to hardhat-utils
/**
 * Dynamically imports a module from a filesystem path.
 *
 * Resolves `modulePath` against the current working directory and attempts
 * to load it via ESM `import()`. Errors are wrapped in `HardhatError` with
 * specific codes for not found, syntax errors, or other import failures.
 *
 * @param modulePath The user-provided path to the module (relative or absolute).
 * @returns A promise that resolves to the module namespace object.
 * @throws {HardhatError}
 *   - ERR_MODULE_NOT_FOUND if the module file doesn’t exist. A missing file
 *     that the module imports is an ERR_IMPORT_MODULE_FAILED instead.
 *   - ERR_MODULE_SYNTAX_ERROR if there’s a parse/syntax error in the module
 *   - ERR_IMPORT_MODULE_FAILED for any other import/runtime error
 */
export async function loadModule(
  modulePath: string,
): Promise<Record<string, unknown>> {
  const moduleAbsolutePath = path.resolve(process.cwd(), modulePath);
  const moduleUrl = pathToFileURL(moduleAbsolutePath).href;

  try {
    const importedModule: Record<string, unknown> = await import(moduleUrl);

    return importedModule;
  } catch (error) {
    ensureError(error);

    if (
      "code" in error &&
      (error.code === "ERR_MODULE_NOT_FOUND" ||
        // Loading a directory is valid, but if it doesn't have an index file,
        // you get this error
        error.code === "ERR_UNSUPPORTED_DIR_IMPORT") &&
      // The error can come from a file that the module imports, which is
      // reported as an import failure below
      (await isErrorAboutModule(error, moduleUrl, moduleAbsolutePath))
    ) {
      throw new HardhatError(
        HardhatError.ERRORS.HARDHAT_VERIFY.VALIDATION.MODULE_NOT_FOUND,
        { modulePath },
      );
    }

    if (error instanceof SyntaxError) {
      throw new HardhatError(
        HardhatError.ERRORS.HARDHAT_VERIFY.VALIDATION.MODULE_SYNTAX_ERROR,
        { modulePath, errorMessage: error.message },
      );
    }

    throw new HardhatError(
      HardhatError.ERRORS.HARDHAT_VERIFY.VALIDATION.IMPORT_MODULE_FAILED,
      { modulePath, errorMessage: error.message },
      error,
    );
  }
}

/**
 * Returns whether a module resolution error is about the module itself,
 * rather than about a file that it imports.
 *
 * Node.js and tsx set the error's `url` to the module they couldn't load. If
 * it's missing, the error is considered to be about the module only if the
 * module doesn't exist.
 */
async function isErrorAboutModule(
  error: Error,
  moduleUrl: string,
  moduleAbsolutePath: string,
): Promise<boolean> {
  if ("url" in error && typeof error.url === "string") {
    return error.url === moduleUrl;
  }

  return !(await exists(moduleAbsolutePath));
}
