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
 * Collects the import mappings EDR follows when parsing test sources: every
 * non-relative import path, as written, mapped to the absolute path it
 * resolves to. Relative paths are left out, as EDR resolves them itself.
 *
 * EDR keys the map by import path alone. When two importers resolve the same
 * path to different files (possible with npm's nested installs), only the
 * first fits the map, and the path is reported in `ambiguousImports`.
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
