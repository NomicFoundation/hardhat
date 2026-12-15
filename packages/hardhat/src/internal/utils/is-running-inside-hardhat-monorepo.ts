/**
 * Returns true when this package is being executed from the Hardhat monorepo
 * source tree instead of from an installed `node_modules/hardhat` package,
 * including one installed under a project's own `packages/hardhat/` folder.
 *
 * @param url The URL of a module of this package. Only given by tests.
 */
export function isRunningInsideHardhatMonorepo(
  url: string = import.meta.url,
): boolean {
  return url.includes("/packages/hardhat/") && !url.includes("/node_modules/");
}
