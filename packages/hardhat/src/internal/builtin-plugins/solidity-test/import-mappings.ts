import type { ImportResolvedCallback } from "../solidity/build-system/dependency-graph-building.js";

/** An import path that resolved to more than one file. */
export interface AmbiguousImport {
  /** The import path, exactly as written. */
  importPath: string;
  /**
   * The absolute paths of every file it resolved to, in the order they were
   * found. The first one is the one EDR is given.
   */
  paths: string[];
}

/**
 * Collects the import mappings EDR needs to follow the imports of the test
 * sources it parses: every non-relative import path, exactly as written,
 * mapped to the absolute path of the file it resolves to.
 *
 * It's fed by the dependency graph build through `onImportResolved`, which
 * reports every import the build resolves.
 *
 * Relative import paths are left out, as EDR resolves them against the
 * importing file itself.
 *
 * EDR keys the map by import path alone. Two importers can write the same
 * import path and resolve it to different files, which npm's nested installs
 * make possible. Only the first file found fits the map, and the import path
 * is reported in `ambiguousImports` so the user can be warned.
 */
export class ImportMappingsCollector {
  readonly #pathsByImportPath = new Map<string, string[]>();

  /** Bound so it can be handed to `buildDependencyGraph` as is. */
  public readonly onImportResolved: ImportResolvedCallback = (
    _from,
    importPath,
    importedFile,
  ) => {
    if (importPath.startsWith("./") || importPath.startsWith("../")) {
      return;
    }

    const paths = this.#pathsByImportPath.get(importPath);

    if (paths === undefined) {
      this.#pathsByImportPath.set(importPath, [importedFile.fsPath]);
    } else if (!paths.includes(importedFile.fsPath)) {
      paths.push(importedFile.fsPath);
    }
  };

  /** The mappings in the shape EDR takes. */
  public get importMappings(): Record<string, string> {
    return Object.fromEntries(
      Array.from(this.#pathsByImportPath, ([importPath, [path]]) => [
        importPath,
        path,
      ]),
    );
  }

  public get ambiguousImports(): AmbiguousImport[] {
    return Array.from(this.#pathsByImportPath)
      .filter(([, paths]) => paths.length > 1)
      .map(([importPath, paths]) => ({ importPath, paths }));
  }
}
