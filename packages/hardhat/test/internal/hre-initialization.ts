import type { ConfigHooks } from "../../src/types/hooks.js";
import type { HardhatPlugin } from "../../src/types/plugins.js";

import assert from "node:assert/strict";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  createTestEnvManager,
  IS_NODE_TYPESCRIPT_MODE_SUPPORTED,
  NODE_TYPESCRIPT_MODE_MIN_VERSION,
  useFixtureProject,
} from "@nomicfoundation/hardhat-test-utils";
import { getRealPath } from "@nomicfoundation/hardhat-utils/fs";

import { builtinPlugins } from "../../src/internal/builtin-plugins/index.js";
import { resolveHardhatConfigPath } from "../../src/internal/config-loading.js";
import {
  getGlobalHardhatRuntimeEnvironment,
  resetGlobalHardhatRuntimeEnvironment,
  setGlobalHardhatRuntimeEnvironment,
} from "../../src/internal/global-hre-instance.js";
import {
  createHardhatRuntimeEnvironment,
  getOrCreateGlobalHardhatRuntimeEnvironment,
} from "../../src/internal/hre-initialization.js";

describe("HRE initialization", () => {
  afterEach(() => {
    resetGlobalHardhatRuntimeEnvironment();
  });

  describe("createHardhatRuntimeEnvironment", () => {
    describe("resolved project root", () => {
      describe("no path param is passed", () => {
        describe("the cwd does not contain a package file", () => {
          useFixtureProject("resolve-project-root/no-path-param/folder");

          it("should search for a package file in the parent directory", async () => {
            const expectedPath = path.join(process.cwd(), "..");

            const hre = await createHardhatRuntimeEnvironment({});

            assert.equal(hre.config.paths.root, expectedPath);
          });
        });

        describe("the cwd contains a package file", () => {
          useFixtureProject("resolve-project-root/no-path-param");

          it("should find the package file in the cwd", async () => {
            const hre = await createHardhatRuntimeEnvironment({});

            assert.equal(hre.config.paths.root, process.cwd());
          });
        });
      });

      describe("the path param is passed", () => {
        describe("the path passed as param does not contain a package file", () => {
          useFixtureProject("resolve-project-root/with-path-param");

          it("should search for a package file in the parent directory", async () => {
            const hre = await createHardhatRuntimeEnvironment(
              {},
              {},
              `${process.cwd()}/folder-no-package`,
            );

            assert.equal(hre.config.paths.root, process.cwd());
          });
        });

        describe("the path passed as param contains a package file", () => {
          useFixtureProject("resolve-project-root/with-path-param");

          it("should find the package file at the specified path", async () => {
            const hre = await createHardhatRuntimeEnvironment(
              {},
              {},
              `${process.cwd()}/folder-with-package`,
            );

            assert.equal(
              hre.config.paths.root,
              path.join(process.cwd(), "folder-with-package"),
            );
          });
        });
      });
    });

    it("should include the built-in plugins", async () => {
      const hre = await createHardhatRuntimeEnvironment({});

      assert.deepEqual(hre.config.plugins, builtinPlugins);
    });

    describe("typescript mode", () => {
      describe("the package.json doesn't set it", () => {
        useFixtureProject("resolve-project-root/no-path-param");

        it("should default to tsx", async () => {
          const hre = await createHardhatRuntimeEnvironment({});

          assert.equal(hre.config.typescript, "tsx");
        });

        it(
          "should prefer the one in the unsafe options",
          { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
          async () => {
            const hre = await createHardhatRuntimeEnvironment(
              {},
              {},
              undefined,
              { typescript: "node" },
            );

            assert.equal(hre.config.typescript, "node");
          },
        );

        it(
          "should throw if the one in the unsafe options isn't supported by the Node.js version",
          { skip: NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined },
          async () => {
            assert.ok(
              NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined,
              "Unreachable",
            );

            await assertRejectsWithHardhatError(
              createHardhatRuntimeEnvironment({}, {}, undefined, {
                typescript: "node",
              }),
              HardhatError.ERRORS.CORE.GENERAL
                .NODE_TYPESCRIPT_MODE_UNSUPPORTED_NODE_VERSION,
              {
                packageJsonPath: path.join(process.cwd(), "package.json"),
                nodeVersion: process.versions.node,
                minimumVersion: NODE_TYPESCRIPT_MODE_MIN_VERSION,
              },
            );
          },
        );

        it("shouldn't let plugins override it", async () => {
          const overridingPlugin: HardhatPlugin = {
            id: "typescript-mode-overriding-plugin",
            hookHandlers: {
              config: async () => ({
                default: async () => {
                  const handlers: Partial<ConfigHooks> = {
                    resolveUserConfig: async (userConfig, rCV, next) => {
                      const resolvedConfig = await next(userConfig, rCV);

                      return { ...resolvedConfig, typescript: "node" };
                    },
                  };

                  return handlers;
                },
              }),
            },
          };

          const hre = await createHardhatRuntimeEnvironment({
            plugins: [overridingPlugin],
          });

          assert.equal(hre.config.typescript, "tsx");
        });
      });

      describe("the package.json sets it", () => {
        useFixtureProject("typescript-mode/node");

        it(
          "should read it from the package.json",
          { skip: !IS_NODE_TYPESCRIPT_MODE_SUPPORTED },
          async () => {
            const hre = await createHardhatRuntimeEnvironment({});

            assert.equal(hre.config.typescript, "node");
          },
        );

        it(
          "should throw if the Node.js version doesn't support it",
          { skip: NODE_TYPESCRIPT_MODE_MIN_VERSION === undefined },
          async () => {
            assert.ok(
              NODE_TYPESCRIPT_MODE_MIN_VERSION !== undefined,
              "Unreachable",
            );

            await assertRejectsWithHardhatError(
              createHardhatRuntimeEnvironment({}),
              HardhatError.ERRORS.CORE.GENERAL
                .NODE_TYPESCRIPT_MODE_UNSUPPORTED_NODE_VERSION,
              {
                packageJsonPath: path.join(process.cwd(), "package.json"),
                nodeVersion: process.versions.node,
                minimumVersion: NODE_TYPESCRIPT_MODE_MIN_VERSION,
              },
            );
          },
        );
      });

      describe("the package.json sets an invalid one", () => {
        useFixtureProject("typescript-mode/invalid");

        it("should throw", async () => {
          await assertRejectsWithHardhatError(
            createHardhatRuntimeEnvironment({}),
            HardhatError.ERRORS.CORE.GENERAL
              .INVALID_PACKAGE_JSON_HARDHAT_SETTINGS,
            {
              packageJsonPath: path.join(process.cwd(), "package.json"),
              reason: `the "typescript" setting must be "node" or "tsx", but it's "deno"`,
            },
          );
        });
      });
    });
  });

  describe("getGlobalHardhatRuntimeEnvironment", () => {
    it("Should return undefined if the global instance isn't set", () => {
      assert.equal(getGlobalHardhatRuntimeEnvironment(), undefined);
      assert.equal(getGlobalHardhatRuntimeEnvironment(), undefined);
    });

    it("should return the same instance after it's set", async () => {
      const hre = await createHardhatRuntimeEnvironment({});
      setGlobalHardhatRuntimeEnvironment(hre);

      const hre1 = getGlobalHardhatRuntimeEnvironment();
      const hre2 = getGlobalHardhatRuntimeEnvironment();

      assert.ok(hre1 === hre, "The instances are not the same");
      assert.ok(hre2 === hre, "The instances are not the same");
    });

    it("should include the builtin plugins when initialized using createHardhatRuntimeEnvironment", async () => {
      const hre = await createHardhatRuntimeEnvironment({});
      setGlobalHardhatRuntimeEnvironment(hre);
      const globalHre = getGlobalHardhatRuntimeEnvironment();

      assert.ok(globalHre === hre, "The instances are not the same");
      assert.deepEqual(globalHre.config.plugins, builtinPlugins);
    });
  });

  describe("config loading", () => {
    const { setEnvVar, unsetEnvVar } = createTestEnvManager();

    // Config loading reads this, so a HARDHAT_CONFIG set in the environment
    // running the tests would otherwise point them at the wrong config.
    beforeEach(() => {
      unsetEnvVar("HARDHAT_CONFIG");
    });

    describe("resolveConfigPath", async () => {
      describe("With custom config path", () => {
        useFixtureProject("config-custom-path");

        it("should return the HARDHAT_CONFIG env variable if it is set", async () => {
          setEnvVar("HARDHAT_CONFIG", "other.config.js");

          assert.equal(
            await resolveHardhatConfigPath(),
            await getRealPath("other.config.js"),
          );
        });

        it("should normalize and return the provided path", async () => {
          assert.equal(
            await resolveHardhatConfigPath("other.config.js"),
            await getRealPath("other.config.js"),
          );
        });

        it("should throw if the config file is not found", async () => {
          await assertRejectsWithHardhatError(
            resolveHardhatConfigPath("non-existent.config.js"),
            HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG_PATH,
            {
              configPath: "non-existent.config.js",
            },
          );
        });
      });

      it("should throw if the config file is not found", async () => {
        await assertRejectsWithHardhatError(
          resolveHardhatConfigPath(),
          HardhatError.ERRORS.CORE.GENERAL.NO_CONFIG_FILE_FOUND,
          {},
        );
      });

      describe("javascript config", () => {
        describe("current dir", () => {
          useFixtureProject("config-js");

          it("should load a config file in the current directory", async () => {
            const configPath = await resolveHardhatConfigPath();

            assert(
              configPath.endsWith("hardhat.config.js"),
              `expected configPath to end with hardhat.config.js, but got ${configPath}`,
            );
          });
        });

        describe("nested dir", () => {
          useFixtureProject("config-js", "nested-folder");

          it("should load a config file in the parent directory", async () => {
            const configPath = await resolveHardhatConfigPath();

            assert(
              configPath.endsWith("hardhat.config.js"),
              `expected configPath to end with hardhat.config.js, but got ${configPath}`,
            );
          });
        });
      });

      describe("typescript config", () => {
        describe("current dir", () => {
          useFixtureProject("config-ts");

          it("should load a config file in the current directory", async () => {
            const configPath = await resolveHardhatConfigPath();

            assert(
              configPath.endsWith("hardhat.config.ts"),
              `expected configPath to end with hardhat.config.js, but got ${configPath}`,
            );
          });
        });

        describe("nested dir", () => {
          useFixtureProject("config-ts", "nested-folder");

          it("should load a config file in the parent directory", async () => {
            const configPath = await resolveHardhatConfigPath();

            assert(
              configPath.endsWith("hardhat.config.ts"),
              `expected configPath to end with hardhat.config.js, but got ${configPath}`,
            );
          });
        });
      });
    });

    describe("programmatic API", () => {
      useFixtureProject("loaded-config");

      afterEach(() => {
        resetGlobalHardhatRuntimeEnvironment();
      });

      it("should load the plugins from the config file", async () => {
        const hre = await getOrCreateGlobalHardhatRuntimeEnvironment();
        const { testPlugin } =
          await import("../fixture-projects/loaded-config/hardhat.config.js");

        assert.deepEqual(hre.config.plugins, [...builtinPlugins, testPlugin]);
      });

      it("should load the global options", async () => {
        const hre = await getOrCreateGlobalHardhatRuntimeEnvironment();

        const configPath = await getRealPath("hardhat.config.ts");

        assert.deepEqual(hre.globalOptions, {
          buildProfile: undefined,
          config: configPath,
          coverage: false,
          gasStats: false,
          gasStatsJson: undefined,
          help: false,
          init: false,
          showStackTraces: false,
          verbosity: 2,
          version: false,
          myGlobalOption: "default",
          network: undefined,
        });
      });
    });
  });
});
