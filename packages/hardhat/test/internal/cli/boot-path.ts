import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import module from "node:module";
import path from "node:path";
import { describe, it } from "node:test";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const CLI_PATH = path.join(import.meta.dirname, "../../../dist/src/cli.js");

/**
 * Everything the CLI's entry point loads before its main module. Each module
 * here is loaded on every run, before the version check, so it must stay
 * small and free of dependencies. Add to it deliberately.
 */
const BOOT_PATH_MODULES = [
  "hardhat-utils/ci.js",
  "hardhat-utils/environment.js",
  "hardhat-utils/runtime.js",
  "hardhat/cli.js",
  "hardhat/internal/cli/node-version.js",
  "hardhat/internal/performance/constants.js",
  "hardhat/internal/performance/spans.js",
  "hardhat/internal/performance/state.js",
  "hardhat/internal/performance/tracing.js",
  "hardhat/internal/performance/utils/end-span.js",
  "hardhat/internal/performance/utils/generate-random-hex.js",
  "hardhat/internal/performance/utils/get-sample-config.js",
  "hardhat/internal/performance/utils/should-enable-tracing.js",
  "hardhat/internal/performance/utils/start-span.js",
  "hardhat/internal/utils/is-running-inside-hardhat-monorepo.js",
  "node:async_hooks",
  "node:perf_hooks",
];

// Preloaded into the CLI's process: records every module it resolves, and
// prints them and exits as soon as the main module is resolved, before it
// is loaded.
const RECORDER = `
import { registerHooks } from "node:module";

const resolved = [];

registerHooks({
  resolve(specifier, context, nextResolve) {
    const result = nextResolve(specifier, context);

    if (result.url.endsWith("/internal/cli/main.js")) {
      process.stdout.write(JSON.stringify(resolved));
      process.exit(0);
    }

    if (!resolved.includes(result.url)) {
      resolved.push(result.url);
    }

    return result;
  },
});
`;

describe("CLI boot path", () => {
  it(
    "should only load the expected modules before the main module",
    // `module.registerHooks` was added in Node.js 22.15
    { skip: !("registerHooks" in module) },
    async () => {
      const { stdout } = await execFileAsync(process.execPath, [
        "--import",
        `data:text/javascript,${encodeURIComponent(RECORDER)}`,
        CLI_PATH,
        "--version",
      ]);

      const loaded: string[] = JSON.parse(stdout);

      assert.deepEqual(loaded.map(toModuleName).sort(), BOOT_PATH_MODULES);
    },
  );
});

/**
 * Turns a module URL into `<package>/<path within dist/src>`, so the result
 * doesn't depend on where the packages are installed.
 */
function toModuleName(url: string): string {
  const match = /\/(hardhat(?:-utils)?)\/dist\/src\/(.+)$/.exec(url);

  return match === null ? url : `${match[1]}/${match[2]}`;
}
