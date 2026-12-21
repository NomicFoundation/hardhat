import type { Template } from "../../../../src/internal/cli/init/template.js";
import type { Dirent } from "node:fs";

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fsPromises from "node:fs/promises";
import path from "node:path";
import { after, before, describe, it, mock } from "node:test";

import {
  IS_NODE_TYPESCRIPT_MODE_SUPPORTED,
  NO_TSX_HOOK_URL,
  NODE_TYPESCRIPT_MODE_MIN_VERSION,
} from "@nomicfoundation/hardhat-test-utils";
import {
  copy,
  exists,
  mkdir,
  remove,
  writeJsonFile,
} from "@nomicfoundation/hardhat-utils/fs";

import { getTemplates } from "../../../../src/internal/cli/init/template.js";
import { getTypeScriptMode } from "../../../../src/internal/core/typescript-mode.js";

/**
 * The environment of the Hardhat commands that the template tests run. The
 * templates use the "node" TypeScript mode, so it makes them fail if Hardhat
 * loads tsx.
 */
const NO_TSX_ENV: NodeJS.ProcessEnv = {
  ...process.env,
  NODE_OPTIONS: `--import ${NO_TSX_HOOK_URL}`,
};

/**
 * Where the "tsx" mode tests copy each template, relative to it. It's in the
 * template's `cache`, so that the copy resolves the template's dependencies,
 * and so that `getTemplates` ignores it.
 */
const TSX_MODE_COPY_PATH = path.join("cache", "tsx-mode");

describe("getTemplates", () => {
  it("should return a non-empty array of templates", async () => {
    const templates = await getTemplates();
    assert.ok(templates.length > 0, "No templates found");
  });
  it("should ensure the templates have unique names", async () => {
    const templates = await getTemplates();
    const names = templates.map((t) => t.name);
    assert.ok(
      new Set(names).size === names.length,
      `Duplicate names found: ${names.join(", ")}`,
    );
  });
  it("should ensure the template files exist", async () => {
    const templates = await getTemplates();
    for (const template of templates) {
      for (const file of template.files) {
        const pathToTemplateFile = path.join(template.path, file);
        assert.ok(
          await exists(pathToTemplateFile),
          `Template file ${file} does not exist`,
        );
      }
    }
  });

  it("Regression test: should not descend into node_modules when reading template files", async () => {
    const originalReaddir = fsPromises.readdir;
    const readdirMock = mock.method(
      fsPromises,
      "readdir",
      async (...args: Parameters<typeof originalReaddir>) => {
        const [pathToRead, options] = args;

        if (
          typeof pathToRead === "string" &&
          pathToRead.endsWith(`${path.sep}node_modules`) &&
          options?.withFileTypes === true
        ) {
          throw new Error("getTemplates should not recurse into node_modules");
        }

        const dirents = await Reflect.apply(originalReaddir, fsPromises, args);

        if (
          typeof pathToRead !== "string" ||
          options?.withFileTypes !== true ||
          !pathToRead.includes(`${path.sep}templates${path.sep}`)
        ) {
          return dirents;
        }

        const nodeModulesDirent: Dirent = Object.create(dirents[0] ?? {});
        nodeModulesDirent.name = "node_modules";
        nodeModulesDirent.isDirectory = () => true;
        nodeModulesDirent.isFile = () => false;
        nodeModulesDirent.isSymbolicLink = () => false;
        nodeModulesDirent.isBlockDevice = () => false;
        nodeModulesDirent.isCharacterDevice = () => false;
        nodeModulesDirent.isFIFO = () => false;
        nodeModulesDirent.isSocket = () => false;

        return [...dirents, nodeModulesDirent];
      },
    );

    try {
      await getTemplates();
    } finally {
      readdirMock.mock.restore();
    }
  });

  it("Regression test: should not descend into build output directories when reading template files", async () => {
    // Build/tooling output dirs (artifacts, cache, types, ...) are gitignored in
    // the templates but may exist on disk (e.g. a concurrent `hardhat compile`
    // in the shared template dir during CI). They must never be treated as
    // template files, otherwise `copyProjectFiles` can race with their deletion.
    const buildOutputDirs = ["artifacts", "cache", "types"];

    const originalReaddir = fsPromises.readdir;
    const readdirMock = mock.method(
      fsPromises,
      "readdir",
      async (...args: Parameters<typeof originalReaddir>) => {
        const [pathToRead, options] = args;

        if (
          typeof pathToRead === "string" &&
          buildOutputDirs.some((dir) =>
            pathToRead.endsWith(`${path.sep}${dir}`),
          ) &&
          options?.withFileTypes === true
        ) {
          throw new Error(
            "getTemplates should not recurse into build output directories",
          );
        }

        const dirents = await Reflect.apply(originalReaddir, fsPromises, args);

        if (
          typeof pathToRead !== "string" ||
          options?.withFileTypes !== true ||
          !pathToRead.includes(`${path.sep}templates${path.sep}`)
        ) {
          return dirents;
        }

        const fakeDirents = buildOutputDirs.map((dir) => {
          const dirent: Dirent = Object.create(dirents[0] ?? {});
          dirent.name = dir;
          dirent.isDirectory = () => true;
          dirent.isFile = () => false;
          dirent.isSymbolicLink = () => false;
          dirent.isBlockDevice = () => false;
          dirent.isCharacterDevice = () => false;
          dirent.isFIFO = () => false;
          dirent.isSocket = () => false;
          return dirent;
        });

        return [...dirents, ...fakeDirents];
      },
    );

    try {
      await getTemplates();
    } finally {
      readdirMock.mock.restore();
    }
  });
});

describe("template contents", async () => {
  /** Runs a Hardhat command in the template, and asserts that it succeeds. */
  function runHardhat(
    template: Template,
    args: string,
    env: NodeJS.ProcessEnv,
  ): void {
    const result = spawnSync(`pnpm hardhat ${args}`, {
      cwd: template.path,
      stdio: "inherit",
      shell: true,
      env,
    });

    assert.equal(
      result.status,
      0,
      `Template ${template.name}: hardhat ${args} failed`,
    );
  }

  const templates = await getTemplates();

  for (const template of templates) {
    describe(`template ${template.name}`, () => {
      it(`should use the "node" TypeScript mode`, async () => {
        assert.equal(
          getTypeScriptMode(
            template.packageJson,
            path.join(template.path, "package.json"),
          ),
          "node",
        );
      });

      describe(
        `in the "node" mode`,
        { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
        () => {
          before(() => {
            runHardhat(template, "compile", NO_TSX_ENV);
          });

          after(async () => {
            // Remove all the files that `hardhat compile` may have created
            for (const dir of ["artifacts", "cache", "types"]) {
              await remove(path.join(template.path, dir));
            }
          });

          it("should compile with tsc", async () => {
            const resultTscBuild = spawnSync("pnpm tsc --noEmit", {
              cwd: template.path,
              stdio: "inherit",
              shell: true,
            });

            assert.equal(
              resultTscBuild.status,
              0,
              `Template ${template.name}: tsc --noEmit failed`,
            );
          });

          it("should pass the hardhat tests", async () => {
            runHardhat(template, "test", {
              ...NO_TSX_ENV,
              // We override the NODE_TEST_CONTEXT environment variable to
              // ensure that `node:test` runs in the subprocess, otherwise it
              // will be disabled automatically
              NODE_TEST_CONTEXT: undefined,
            });
          });
        },
      );

      // These run on a copy of the template that sets the "tsx" mode, as
      // other test files read the template in parallel. That's also what
      // `--init` creates in a project that already sets the "tsx" mode.
      describe(`in the "tsx" mode`, () => {
        const copyPath = path.join(template.path, TSX_MODE_COPY_PATH);
        const configArg = `--config ${path.join(TSX_MODE_COPY_PATH, "hardhat.config.ts")}`;

        before(async () => {
          for (const file of template.files) {
            await mkdir(path.dirname(path.join(copyPath, file)));
            await copy(
              path.join(template.path, file),
              path.join(copyPath, file),
            );
          }

          await writeJsonFile(path.join(copyPath, "package.json"), {
            ...template.packageJson,
            hardhat: { typescript: "tsx" },
          });

          runHardhat(template, `${configArg} compile`, process.env);
        });

        after(async () => {
          await remove(copyPath);
        });

        it("should pass the hardhat tests", async () => {
          runHardhat(template, `${configArg} test`, {
            ...process.env,
            NODE_TEST_CONTEXT: undefined,
          });
        });
      });

      describe(
        `on a Node.js version that doesn't support the "node" mode`,
        { skip: NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined },
        () => {
          it("should ask to upgrade Node.js", async () => {
            assert.ok(
              NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined,
              "Unreachable",
            );

            const result = spawnSync("pnpm hardhat compile", {
              cwd: template.path,
              shell: true,
              encoding: "utf8",
            });

            const output = `${result.stdout}${result.stderr}`;

            assert.notEqual(result.status, 0, output);
            assert.match(output, /HHE36/);
            assert.ok(
              output.includes(NODE_TYPESCRIPT_MODE_MIN_VERSION),
              output,
            );
          });
        },
      );
    });
  }
});
