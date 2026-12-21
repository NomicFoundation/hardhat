import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { before, describe, it } from "node:test";

import {
  createTmpDir,
  IS_NO_TSX_HOOK_SUPPORTED,
  IS_NODE_TYPESCRIPT_MODE_SUPPORTED,
  NO_TSX_HOOK_URL,
  NODE_TYPESCRIPT_MODE_MIN_VERSION,
  useFixtureProject,
} from "@nomicfoundation/hardhat-test-utils";
import {
  mkdir,
  readJsonFile,
  symlink,
  writeJsonFile,
  writeUtf8File,
} from "@nomicfoundation/hardhat-utils/fs";

import { getTemplates } from "../../../src/internal/cli/init/template.js";

/**
 * These tests run Hardhat's built JavaScript in a child process, as the test
 * process itself has tsx preloaded.
 *
 * The child processes run in the fixture projects, where `hardhat` doesn't
 * resolve, as they don't have it in a `node_modules`. So this file resolves it
 * from its own package and passes them its URL. For the same reason, the
 * fixtures' configs import Hardhat's built JavaScript through a relative path.
 *
 * The CLI tests run `main` instead of `cli.js`, so that they can allow a
 * non-local installation of Hardhat, as the in-process CLI tests do.
 */
const INDEX_URL = import.meta.resolve("hardhat");
const HRE_URL = import.meta.resolve("hardhat/hre");
const MAIN_URL = new URL("./internal/cli/main.js", INDEX_URL).href;

/**
 * The flag that disables Node.js type stripping. In the "tsx" mode, it makes
 * Hardhat fall back to tsx to import a TypeScript config, and in the "node"
 * mode, it makes Hardhat throw.
 */
const NO_STRIP_TYPES_FLAG = [
  "--no-experimental-strip-types",
  "--no-strip-types",
].find((flag) => process.allowedNodeEnvironmentFlags.has(flag));

const PRINT_TYPESCRIPT_MODE_CODE = `const { default: hre } = await import(${JSON.stringify(INDEX_URL)});
console.log(\`typescript mode: \${hre.config.typescript}\`);`;

const CREATE_HRE_CODE = `const { createHardhatRuntimeEnvironment, importUserConfig } = await import(${JSON.stringify(HRE_URL)});
const config = await importUserConfig("hardhat.config.ts");
await createHardhatRuntimeEnvironment(config);
console.log("hre created");`;

const IMPORT_CONFIG_CODE = `const { importUserConfig } = await import(${JSON.stringify(HRE_URL)});
await importUserConfig("hardhat.config.ts");`;

/** The template that the `--init` tests use, as it has the fewest dependencies. */
const INIT_TEMPLATE_NAME = "minimal";

interface ChildProcessResult {
  exitCode: number | null;
  output: string;
}

/**
 * Runs the given code in a child process, by default in the current working
 * directory.
 */
async function runNode(
  code: string,
  {
    preventTsx,
    nodeArgs = [],
    cwd = process.cwd(),
  }: { preventTsx: boolean; nodeArgs?: string[]; cwd?: string },
): Promise<ChildProcessResult> {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.NODE_OPTIONS;

  const child = spawn(
    process.execPath,
    [
      ...(preventTsx ? ["--import", NO_TSX_HOOK_URL] : []),
      ...nodeArgs,
      "--input-type=module",
      "--eval",
      code,
    ],
    { cwd, env, stdio: ["ignore", "pipe", "pipe"] },
  );

  let output = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk: string) => {
    output += chunk;
  });

  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.once("error", reject);
    child.once("close", resolve);
  });

  return { exitCode, output };
}

/** Runs Hardhat's CLI with the given arguments, through `runNode`. */
async function runCli(
  args: string[],
  options: { preventTsx: boolean; cwd?: string },
): Promise<ChildProcessResult> {
  return await runNode(
    `const { main } = await import(${JSON.stringify(MAIN_URL)});
await main(${JSON.stringify(args)}, {
  registerTsx: true,
  allowNonlocalHardhatInstallation: true,
});`,
    options,
  );
}

/** Writes the `package.json` of a project created in a tmp dir. */
async function writePackageJson(
  projectPath: string,
  hardhatField: Record<string, unknown> | undefined,
  devDependencies?: Record<string, string>,
): Promise<void> {
  await writeJsonFile(path.join(projectPath, "package.json"), {
    name: "typescript-mode-project",
    version: "1.0.0",
    type: "module",
    ...(hardhatField !== undefined ? { hardhat: hardhatField } : {}),
    ...(devDependencies !== undefined ? { devDependencies } : {}),
  });
}

/**
 * Writes an empty project to initialize with `--init`. Its `package.json`
 * already has the template's dependencies, so that `--init` doesn't install
 * anything.
 */
async function writeInitProject(
  projectPath: string,
  hardhatField: Record<string, unknown> | undefined,
): Promise<void> {
  const template = (await getTemplates()).find(
    (t) => t.name === INIT_TEMPLATE_NAME,
  );

  assert.ok(
    template !== undefined,
    `The "${INIT_TEMPLATE_NAME}" template doesn't exist`,
  );

  const { devDependencies = {}, peerDependencies = {} } = template.packageJson;

  await writePackageJson(
    projectPath,
    hardhatField,
    Object.fromEntries(
      Object.entries({ ...devDependencies, ...peerDependencies }).map(
        ([name, version]) => [name, version.replace(/^workspace:/, "")],
      ),
    ),
  );
}

/**
 * Asserts that the output has the error that asks to upgrade Node.js to run
 * the project in the "node" mode.
 */
function assertUnsupportedNodeVersionError(
  output: string,
  projectPath: string,
): void {
  assert.ok(NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined, "Unreachable");

  assert.match(output, /HHE36/);
  assert.ok(output.includes(process.versions.node), output);
  assert.ok(output.includes(NODE_TYPESCRIPT_MODE_MIN_VERSION), output);
  assert.ok(output.includes(path.join(projectPath, "package.json")), output);
}

describe("TypeScript mode", () => {
  // The fixture projects have a TypeScript config, a TypeScript script that
  // imports another TypeScript file with a `.ts` extension, and scripts that
  // import it with a `.js` extension, without an extension, and through its
  // directory. They also have a script with an enum, which Node.js can't
  // strip, and a `js-extension` task, whose action is a TypeScript file
  // imported with a `.js` extension.
  describe(`"node" mode`, () => {
    useFixtureProject("typescript-mode/cli/node");

    describe(
      "on a Node.js version that supports it",
      { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
      () => {
        it("should run a TypeScript script without loading tsx", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/main.ts"],
            { preventTsx: true },
          );

          assert.equal(exitCode, 0, output);
          assert.match(output, /hello from the script/);
        });

        it("should create the HRE programmatically without loading tsx", async () => {
          const { exitCode, output } = await runNode(
            PRINT_TYPESCRIPT_MODE_CODE,
            { preventTsx: true },
          );

          assert.equal(exitCode, 0, output);
          assert.match(output, /typescript mode: node/);
        });

        it(
          "should throw before importing the config when type stripping is turned off",
          { skip: NO_STRIP_TYPES_FLAG === undefined },
          async () => {
            assert.ok(NO_STRIP_TYPES_FLAG !== undefined, "Unreachable");

            const { exitCode, output } = await runNode(
              PRINT_TYPESCRIPT_MODE_CODE,
              { preventTsx: true, nodeArgs: [NO_STRIP_TYPES_FLAG] },
            );

            assert.notEqual(exitCode, 0, output);
            assert.match(output, /HHE37/);
            assert.doesNotMatch(output, /config imported/);
            assert.doesNotMatch(output, /tsx was loaded/);
          },
        );

        it("should suggest the .ts extension for a .js import of a TypeScript file", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/js-extension.ts"],
            { preventTsx: true },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE35/);
          assert.ok(
            output.includes(path.join(process.cwd(), "scripts", "helper.ts")),
            output,
          );
        });

        it("should suggest the .ts extension for a .js import of a task action", async () => {
          const { exitCode, output } = await runCli(["js-extension"], {
            preventTsx: true,
          });

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE35/);
          assert.ok(
            output.includes(
              path.join(process.cwd(), "tasks", "js-extension.ts"),
            ),
            output,
          );
        });

        it("should suggest the .ts extension for an import without an extension", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/no-extension.ts"],
            { preventTsx: true },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE35/);
          assert.ok(
            output.includes(path.join(process.cwd(), "scripts", "helper.ts")),
            output,
          );
        });

        it("should suggest the index.ts file for a directory import", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/directory-import.ts"],
            { preventTsx: true },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /HHE35/);
          assert.ok(
            output.includes(
              path.join(process.cwd(), "scripts", "lib", "index.ts"),
            ),
            output,
          );
        });

        it("should explain that Node.js can't run syntax like enums, instead of asking to report a bug", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/enum.ts"],
            { preventTsx: true },
          );

          assert.notEqual(exitCode, 0, output);
          assert.match(output, /ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX/);
          assert.match(
            output,
            /Node\.js couldn't run one of your TypeScript files/,
          );
          assert.doesNotMatch(output, /report-bug/);
        });

        // This project is created in a tmp dir, as git can't check out
        // symlinks on Windows without extra settings
        describe("with a config symlinked from a package in the tsx mode", () => {
          const symlinkedConfigProject = createTmpDir(
            "typescript-mode-node-symlinked-config",
            "describe",
          );

          let projectPath: string;

          before(async () => {
            projectPath = path.join(symlinkedConfigProject.path, "project");
            const sharedConfigPath = path.join(
              symlinkedConfigProject.path,
              "shared-config",
            );

            await mkdir(projectPath);
            await mkdir(sharedConfigPath);

            await writePackageJson(projectPath, { typescript: "node" });
            await writePackageJson(sharedConfigPath, undefined);

            await writeUtf8File(
              path.join(sharedConfigPath, "hardhat.config.ts"),
              `const config: object = {};

export default config;
`,
            );

            await symlink(
              path.join(sharedConfigPath, "hardhat.config.ts"),
              path.join(projectPath, "hardhat.config.ts"),
            );
          });

          it("should use the project's mode", async () => {
            const { exitCode, output } = await runNode(
              PRINT_TYPESCRIPT_MODE_CODE,
              { preventTsx: true, cwd: projectPath },
            );

            assert.equal(exitCode, 0, output);
            assert.match(output, /typescript mode: node/);
          });

          // The config's file is in a package in the "tsx" mode. If that mode
          // were used, importing the config without type stripping would fall
          // back to tsx instead of throwing.
          it(
            "should throw for the project's mode when importing the config without type stripping",
            { skip: NO_STRIP_TYPES_FLAG === undefined },
            async () => {
              assert.ok(NO_STRIP_TYPES_FLAG !== undefined, "Unreachable");

              const { exitCode, output } = await runNode(IMPORT_CONFIG_CODE, {
                preventTsx: true,
                nodeArgs: [NO_STRIP_TYPES_FLAG],
                cwd: projectPath,
              });

              assert.notEqual(exitCode, 0, output);
              assert.match(output, /HHE37/);
              assert.ok(
                output.includes(path.join(projectPath, "package.json")),
                output,
              );
              assert.doesNotMatch(output, /tsx was loaded/);
            },
          );
        });
      },
    );

    // These don't use the hook that fails when tsx is loaded, as it needs
    // `module.registerHooks`, which Node.js 22.13 and 22.14 don't have.
    describe(
      "on a Node.js version that doesn't support it",
      { skip: NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined },
      () => {
        const unsupportedInitProject = createTmpDir(
          "typescript-mode-node-unsupported-init",
          "describe",
        );

        it("should ask to upgrade Node.js before importing the config", async () => {
          const { exitCode, output } = await runCli(
            ["run", "scripts/main.ts"],
            { preventTsx: false },
          );

          assert.notEqual(exitCode, 0, output);
          assertUnsupportedNodeVersionError(output, process.cwd());
          assert.doesNotMatch(output, /config imported/);
        });

        it("should ask to upgrade Node.js before importing the config when importing hardhat", async () => {
          const { exitCode, output } = await runNode(
            PRINT_TYPESCRIPT_MODE_CODE,
            { preventTsx: false },
          );

          assert.notEqual(exitCode, 0, output);
          assertUnsupportedNodeVersionError(output, process.cwd());
          assert.doesNotMatch(output, /config imported/);
        });

        it("should ask to upgrade Node.js when creating the HRE from an imported config", async () => {
          const { exitCode, output } = await runNode(CREATE_HRE_CODE, {
            preventTsx: false,
          });

          assert.notEqual(exitCode, 0, output);
          assertUnsupportedNodeVersionError(output, process.cwd());
          assert.doesNotMatch(output, /hre created/);
        });

        it("should initialize a project in the node mode, whose tasks ask to upgrade Node.js", async () => {
          await writeInitProject(unsupportedInitProject.path, undefined);

          const init = await runCli(
            ["--init", "--template", INIT_TEMPLATE_NAME],
            { preventTsx: false, cwd: unsupportedInitProject.path },
          );

          assert.equal(init.exitCode, 0, init.output);
          assert.match(init.output, /Project initialized/);

          const packageJson: { hardhat?: unknown } = await readJsonFile(
            path.join(unsupportedInitProject.path, "package.json"),
          );

          assert.deepEqual(packageJson.hardhat, { typescript: "node" });

          const { exitCode, output } = await runCli(["compile"], {
            preventTsx: false,
            cwd: unsupportedInitProject.path,
          });

          assert.notEqual(exitCode, 0, output);
          assertUnsupportedNodeVersionError(
            output,
            unsupportedInitProject.path,
          );
        });
      },
    );
  });

  describe(`"tsx" mode`, () => {
    // It doesn't set the mode, so it uses the default one
    useFixtureProject("typescript-mode/cli/tsx");

    const initProject = createTmpDir("typescript-mode-tsx-init", "describe");

    // `--version` and `--init` run before the mode is read, so these cover the
    // "node" mode too, which never loads tsx
    it(
      "should print the version without loading tsx",
      { skip: !IS_NO_TSX_HOOK_SUPPORTED },
      async () => {
        const { exitCode, output } = await runCli(["--version"], {
          preventTsx: true,
        });

        assert.equal(exitCode, 0, output);
      },
    );

    it(
      "should initialize a project without loading tsx",
      { skip: !IS_NO_TSX_HOOK_SUPPORTED },
      async () => {
        await writeInitProject(initProject.path, undefined);

        const { exitCode, output } = await runCli(
          ["--init", "--template", INIT_TEMPLATE_NAME],
          { preventTsx: true, cwd: initProject.path },
        );

        assert.equal(exitCode, 0, output);
        assert.match(output, /Project initialized/);
      },
    );

    it("should run a TypeScript script", async () => {
      const { exitCode, output } = await runCli(["run", "scripts/main.ts"], {
        preventTsx: false,
      });

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the script/);
    });

    it("should resolve a .js import of a TypeScript file", async () => {
      const { exitCode, output } = await runCli(
        ["run", "scripts/js-extension.ts"],
        { preventTsx: false },
      );

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the \.js import/);
    });

    it("should resolve a .js import of a task action", async () => {
      const { exitCode, output } = await runCli(["js-extension"], {
        preventTsx: false,
      });

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the task/);
    });

    it("should resolve an import without an extension", async () => {
      const { exitCode, output } = await runCli(
        ["run", "scripts/no-extension.ts"],
        { preventTsx: false },
      );

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the import without an extension/);
    });

    it("should resolve a directory import", async () => {
      const { exitCode, output } = await runCli(
        ["run", "scripts/directory-import.ts"],
        { preventTsx: false },
      );

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the directory import/);
    });

    it("should run syntax that Node.js can't strip, like enums", async () => {
      const { exitCode, output } = await runCli(["run", "scripts/enum.ts"], {
        preventTsx: false,
      });

      assert.equal(exitCode, 0, output);
      assert.match(output, /hello from the enum/);
    });

    // This imports hardhat instead of running the CLI, as the CLI loads tsx
    // before importing the config. Without type stripping, only tsx can import
    // the config.
    it(
      "should fall back to tsx to import the config without type stripping",
      { skip: NO_STRIP_TYPES_FLAG === undefined },
      async () => {
        assert.ok(NO_STRIP_TYPES_FLAG !== undefined, "Unreachable");

        const { exitCode, output } = await runNode(PRINT_TYPESCRIPT_MODE_CODE, {
          preventTsx: false,
          nodeArgs: [NO_STRIP_TYPES_FLAG],
        });

        assert.equal(exitCode, 0, output);
        assert.match(output, /config imported/);
      },
    );

    it(
      "should load tsx before importing the config",
      { skip: !IS_NO_TSX_HOOK_SUPPORTED },
      async () => {
        const { exitCode, output } = await runCli(["run", "scripts/main.ts"], {
          preventTsx: true,
        });

        assert.notEqual(exitCode, 0, output);
        assert.match(output, /tsx was loaded/);
        assert.doesNotMatch(output, /config imported/);
      },
    );
  });

  describe("an invalid mode", () => {
    useFixtureProject("typescript-mode/cli/invalid");

    it("should throw before importing the config", async () => {
      const { exitCode, output } = await runCli(["clean"], {
        preventTsx: false,
      });

      assert.notEqual(exitCode, 0, output);
      assert.match(output, /HHE34/);
      assert.doesNotMatch(output, /config imported/);
    });

    it("should throw before importing the config when importing hardhat", async () => {
      const { exitCode, output } = await runNode(PRINT_TYPESCRIPT_MODE_CODE, {
        preventTsx: false,
      });

      assert.notEqual(exitCode, 0, output);
      assert.match(output, /HHE34/);
      assert.doesNotMatch(output, /config imported/);
    });
  });
});
