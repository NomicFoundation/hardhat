import type { HardhatUserConfig } from "../../../../src/types/config.js";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import { assertRejectsWithHardhatError } from "@nomicfoundation/hardhat-test-utils";

import { createHardhatRuntimeEnvironment } from "hardhat/hre";

describe("config validation", () => {
  it("should accept a flat `test.solidity` config", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      test: {
        solidity: {
          isolate: true,
        },
      },
    });

    assert.equal(hre.config.test.solidity.profiles.default.isolate, true);
  });

  it("should not throw when the `test.solidity` config is not set by the user", async () => {
    await createHardhatRuntimeEnvironment({ test: {} });
  });

  it("should throw when the `test.solidity` properties are invalid", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- intentionally violating the types for the test */
        solidity: {
          isolate: "not a boolean",
        } as any,
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.isolate: Expected boolean, received string",
      },
    );
  });

  it("should accept a `profiles` wrapper with a `default` profile", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      test: {
        solidity: {
          profiles: {
            default: {
              isolate: true,
            },
          },
        },
      },
    });

    assert.equal(hre.config.test.solidity.profiles.default.isolate, true);
  });

  it("should throw when the `profiles` wrapper is missing the `default` profile", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          profiles: {
            ci: { isolate: true },
          },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles: The 'default' profile is required when using Solidity test profiles",
      },
    );
  });

  it("should accept the `profiles` wrapper with non-`default` profiles", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      test: {
        solidity: {
          profiles: {
            default: { isolate: true },
            ci: { isolate: false },
          },
        },
      },
    });

    assert.equal(hre.config.test.solidity.profiles.default.isolate, true);
    assert.equal(hre.config.test.solidity.profiles.ci.isolate, false);
  });

  it("should throw when a profile name is an inline test configuration key", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          profiles: {
            default: { isolate: true },
            fuzz: { isolate: false },
          },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles.fuzz: `fuzz` can't be used as a profile name, as it's an inline test configuration key",
      },
    );
  });

  it("should throw when a profile name has invalid characters", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          profiles: {
            default: { isolate: true },
            "my.profile": { isolate: false },
          },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles.my.profile: Invalid profile name. Profile names must start with a letter or a number, and can only contain letters, numbers, underscores and dashes",
      },
    );
  });

  it("should throw when a profile name starts with a dash or an underscore", async () => {
    for (const profileName of ["-ci", "_ci"]) {
      const userConfig: HardhatUserConfig = {
        test: {
          solidity: {
            profiles: {
              default: { isolate: true },
              [profileName]: { isolate: false },
            },
          },
        },
      };

      await assertRejectsWithHardhatError(
        createHardhatRuntimeEnvironment(userConfig),
        HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
        {
          errors: `\t* Config error in config.test.solidity.profiles.${profileName}: Invalid profile name. Profile names must start with a letter or a number, and can only contain letters, numbers, underscores and dashes`,
        },
      );
    }
  });

  it("should throw when `profiles` is mixed with flat fields", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- intentionally violating the types for the test */
        solidity: {
          profiles: { default: { isolate: true } },
          fuzz: { runs: 50 },
        } as any,
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles: This field is incompatible with the flat solidity test config",
      },
    );
  });

  it("should reject bigint fuzz timeouts that cannot be represented as safe numbers", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          fuzz: { timeout: BigInt(Number.MAX_SAFE_INTEGER) + 1n },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.fuzz.timeout: Expected a nonnegative safe int or a nonnegative safe bigint",
      },
    );
  });

  it("should accept a positive integer `fuzz.workers`", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      test: {
        solidity: {
          fuzz: { workers: 1 },
        },
      },
    });

    assert.equal(hre.config.test.solidity.profiles.default.fuzz.workers, 1);
  });

  it("should reject a `fuzz.workers` that isn't a positive integer", async () => {
    for (const [workers, message] of [
      [0, "Number must be greater than 0"],
      [-1, "Number must be greater than 0"],
      [1.5, "Expected integer, received float"],
    ] as const) {
      const userConfig: HardhatUserConfig = {
        test: {
          solidity: {
            fuzz: { workers },
          },
        },
      };

      await assertRejectsWithHardhatError(
        createHardhatRuntimeEnvironment(userConfig),
        HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
        {
          errors: `\t* Config error in config.test.solidity.fuzz.workers: ${message}`,
        },
      );
    }
  });

  it("should reject the removed `fuzz.failurePersistFile` field", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
            -- intentionally violating the types for the test */
          fuzz: { failurePersistFile: "failures" } as any,
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.fuzz.failurePersistFile: This field was removed, as failures are now persisted as one file per test in `failurePersistDir`",
      },
    );
  });

  it("should reject the removed `fuzz.failurePersistFile` field in a profile", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          profiles: {
            default: {},
            ci: {
              /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
                -- intentionally violating the types for the test */
              fuzz: { failurePersistFile: "failures" } as any,
            },
          },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles.ci.fuzz.failurePersistFile: This field was removed, as failures are now persisted as one file per test in `failurePersistDir`",
      },
    );
  });

  it("should reject bigint invariant timeouts that cannot be represented as safe numbers", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          profiles: {
            default: {
              invariant: { timeout: BigInt(Number.MAX_SAFE_INTEGER) + 1n },
            },
          },
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.profiles.default.invariant.timeout: Expected a nonnegative safe int or a nonnegative safe bigint",
      },
    );
  });

  it("should reject a negative memoryLimit", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          memoryLimit: -1,
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.memoryLimit: Expected a nonnegative safe int or a nonnegative bigint",
      },
    );
  });

  it("should accept `eip712Types.exclude`", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      test: {
        solidity: {
          eip712Types: { exclude: ["contracts/vendor/**"] },
        },
      },
    });

    assert.deepEqual(hre.config.test.solidity.profiles.default.eip712Types, {
      exclude: ["contracts/vendor/**"],
    });
  });

  it("should reject a leftover `eip712Types.include`", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- intentionally violating the types for the test */
        solidity: {
          eip712Types: { include: ["contracts/**"] },
        } as any,
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.eip712Types.include: `include` is no longer supported. Every struct that a test source reaches is collected, so use `exclude` to keep a file out",
      },
    );
  });

  it("should reject a non-integer memoryLimit", async () => {
    const userConfig: HardhatUserConfig = {
      test: {
        solidity: {
          memoryLimit: 1.5,
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.test.solidity.memoryLimit: Expected a nonnegative safe int or a nonnegative bigint",
      },
    );
  });

  it("should reject a `paths.tests.solidity` that isn't a string", async () => {
    const userConfig: HardhatUserConfig = {
      paths: {
        tests: {
          /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
            -- intentionally violating the types for the test */
          solidity: ["test/unit", "test/integration"] as any,
        },
      },
    };

    await assertRejectsWithHardhatError(
      createHardhatRuntimeEnvironment(userConfig),
      HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG,
      {
        errors:
          "\t* Config error in config.paths.tests.solidity: Expected string, received array",
      },
    );
  });
});
