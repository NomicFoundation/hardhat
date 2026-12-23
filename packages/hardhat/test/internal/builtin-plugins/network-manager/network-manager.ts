import type { Payload } from "../../../../src/internal/cli/telemetry/analytics/types.js";
import type {
  ChainDescriptorsConfig,
  EdrNetworkConfigOverride,
  EdrNetworkUserConfig,
  HardhatConfig,
  HardhatUserConfig,
  HttpNetworkConfigOverride,
  HttpNetworkUserConfig,
  NetworkConfig,
  NetworkUserConfig,
} from "../../../../src/types/config.js";
import type { ConfigHooks, NetworkHooks } from "../../../../src/types/hooks.js";
import type { HardhatRuntimeEnvironment } from "../../../../src/types/hre.js";
import type {
  ChainType,
  GenericChainType,
  NetworkConnection,
  NetworkManager,
} from "../../../../src/types/network.js";
import type { HardhatPlugin } from "../../../../src/types/plugins.js";
import type { ExpectedValidationError } from "@nomicfoundation/hardhat-test-utils";

import assert from "node:assert/strict";
import path from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  assertValidationErrors,
  createEnvChanges,
} from "@nomicfoundation/hardhat-test-utils";
import {
  exists,
  readJsonFile,
  remove,
} from "@nomicfoundation/hardhat-utils/fs";
import { sleep } from "@nomicfoundation/hardhat-utils/lang";
import { expectTypeOf } from "expect-type";

import { createHardhatRuntimeEnvironment } from "../../../../src/hre.js";
import {
  resolveChainDescriptors,
  resolveEdrNetwork,
  resolveHttpNetwork,
} from "../../../../src/internal/builtin-plugins/network-manager/config-resolution.js";
import { EdrProvider } from "../../../../src/internal/builtin-plugins/network-manager/edr/edr-provider.js";
import {
  getCurrentHardfork,
  getHardforks,
  L1HardforkName,
  OpHardforkName,
} from "../../../../src/internal/builtin-plugins/network-manager/edr/types/hardfork.js";
import { NetworkManagerImplementation } from "../../../../src/internal/builtin-plugins/network-manager/network-manager.js";
import { validateNetworkUserConfig } from "../../../../src/internal/builtin-plugins/network-manager/type-validation.js";
import { UNREQUESTED_CHAIN_TYPE } from "../../../../src/internal/cli/telemetry/analytics/analytics.js";
import {
  GENERIC_CHAIN_TYPE,
  L1_CHAIN_TYPE,
  OPTIMISM_CHAIN_TYPE,
} from "../../../../src/internal/constants.js";
import {
  FixedValueConfigurationVariable,
  resolveConfigurationVariable,
} from "../../../../src/internal/core/configuration-variables.js";
import {
  checkIfSubprocessWasExecuted,
  ROOT_PATH_TO_FIXTURE,
} from "../../cli/telemetry/helpers.js";

describe("NetworkManagerImplementation", () => {
  let hre: HardhatRuntimeEnvironment;
  let networkManager: NetworkManager;
  let userNetworks: Record<string, NetworkUserConfig>;
  let networks: Record<string, NetworkConfig>;
  let chainDescriptors: ChainDescriptorsConfig;

  beforeEach(async () => {
    const initialDate = new Date();

    hre = await createHardhatRuntimeEnvironment({});

    userNetworks = {
      localhost: {
        type: "http",
        url: "http://localhost:8545",
      },
      customNetwork: {
        type: "http",
        url: "http://node.customNetwork.com",
      },
      myNetwork: {
        type: "http",
        chainType: OPTIMISM_CHAIN_TYPE,
        url: "http://node.myNetwork.com",
      },
      edrNetwork: {
        type: "edr-simulated",
        chainType: OPTIMISM_CHAIN_TYPE,
        initialDate,
        mining: {
          auto: true,
          mempool: {
            order: "priority",
          },
        },
      },
    };

    networks = {
      localhost: resolveHttpNetwork(
        {
          type: "http",
          url: "http://localhost:8545",
        },
        (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
      ),
      customNetwork: resolveHttpNetwork(
        {
          type: "http",
          url: "http://node.customNetwork.com",
        },
        (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
      ),
      myNetwork: resolveHttpNetwork(
        {
          type: "http",
          chainType: OPTIMISM_CHAIN_TYPE,
          url: "http://node.myNetwork.com",
        },
        (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
      ),
      edrNetwork: resolveEdrNetwork(
        {
          type: "edr-simulated",
          chainType: OPTIMISM_CHAIN_TYPE,
          initialDate,
          mining: {
            auto: true,
            mempool: {
              order: "priority",
            },
          },
        },
        GENERIC_CHAIN_TYPE,
        "",
        (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
      ),
    };

    chainDescriptors = await resolveChainDescriptors(undefined);

    networkManager = new NetworkManagerImplementation(
      "localhost",
      GENERIC_CHAIN_TYPE,
      networks,
      hre.hooks,
      hre.artifacts,
      { networks: userNetworks },
      chainDescriptors,
      hre.globalOptions.config,
      hre.config.paths.root,
      hre.globalOptions.verbosity,
    );
  });

  describe("chain type analytics", () => {
    const RESULT_FILE_PATH = path.join(
      ROOT_PATH_TO_FIXTURE,
      "analytics",
      "network-manager-analytics-result.json",
    );

    // These have to stay set for the whole describe, so they are restored
    // manually instead of through createTestEnvManager.
    const envChanges = createEnvChanges();

    before(() => {
      envChanges.setEnvVar("HARDHAT_TEST_INTERACTIVE_ENV", "true");
      envChanges.setEnvVar("HARDHAT_TEST_TELEMETRY_ENABLED", "true");
      envChanges.setEnvVar(
        "HARDHAT_TEST_SUBPROCESS_RESULT_PATH",
        RESULT_FILE_PATH,
      );
    });

    after(() => {
      envChanges.restoreEnvVars();
    });

    beforeEach(async () => {
      await remove(RESULT_FILE_PATH);
    });

    afterEach(async () => {
      await remove(RESULT_FILE_PATH);
    });

    async function assertNetworkAnalyticsSent(
      expectedChainType: string,
    ): Promise<void> {
      await checkIfSubprocessWasExecuted(RESULT_FILE_PATH);

      const result: Payload = await readJsonFile(RESULT_FILE_PATH);

      assert.equal(result.events[0].name, "network");
      assert(
        "chainType" in result.events[0].params,
        "params should have a chainType field",
      );
      assert.equal(result.events[0].params.chainType, expectedChainType);

      await remove(RESULT_FILE_PATH);
    }

    async function assertNoNetworkAnalyticsSent(): Promise<void> {
      // No subprocess is spawned when analytics are skipped, so after a short
      // wait the result file should still be missing.
      await sleep(0.5);

      assert.equal(await exists(RESULT_FILE_PATH), false);
    }

    async function createNetworkManagerWithDefaultChainType(
      defaultChainType: ChainType,
    ): Promise<NetworkManager> {
      const hreWithDefaultChainType = await createHardhatRuntimeEnvironment({
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        -- Type assertion needed because changing defaultChainType requires module
        augmentation, which can't be done in test files */
        defaultChainType: defaultChainType as any,
      });

      return hreWithDefaultChainType.network;
    }

    it(`should send "${UNREQUESTED_CHAIN_TYPE}" when no chain type is requested`, async () => {
      await networkManager.create();

      // The literal pins the value that the analytics dashboards key on.
      await assertNetworkAnalyticsSent("undefined");
    });

    it("should send the chain type passed as a parameter", async () => {
      await networkManager.create({ chainType: L1_CHAIN_TYPE });

      await assertNetworkAnalyticsSent(L1_CHAIN_TYPE);
    });

    it("should send the chain type of the network config", async () => {
      await networkManager.create({ network: "myNetwork" });

      await assertNetworkAnalyticsSent(OPTIMISM_CHAIN_TYPE);
    });

    it("should send the default chain type of the user config", async () => {
      const networkManagerWithDefaultChainType =
        await createNetworkManagerWithDefaultChainType(L1_CHAIN_TYPE);

      await networkManagerWithDefaultChainType.create("localhost");

      await assertNetworkAnalyticsSent(L1_CHAIN_TYPE);
    });

    it("should send the generic chain type when the user config sets it as the default", async () => {
      const networkManagerWithDefaultChainType =
        await createNetworkManagerWithDefaultChainType(GENERIC_CHAIN_TYPE);

      await networkManagerWithDefaultChainType.create("localhost");

      await assertNetworkAnalyticsSent(GENERIC_CHAIN_TYPE);
    });

    it(`should send "${UNREQUESTED_CHAIN_TYPE}" from getOrCreate when no chain type is requested`, async () => {
      await networkManager.getOrCreate();

      await assertNetworkAnalyticsSent(UNREQUESTED_CHAIN_TYPE);
    });

    it("should send the chain type passed as a parameter to getOrCreate", async () => {
      await networkManager.getOrCreate({ chainType: L1_CHAIN_TYPE });

      await assertNetworkAnalyticsSent(L1_CHAIN_TYPE);
    });

    it("should send network analytics only once per reported chain type", async () => {
      await networkManager.create();
      await assertNetworkAnalyticsSent(UNREQUESTED_CHAIN_TYPE);

      await networkManager.create();
      await assertNoNetworkAnalyticsSent();

      // Also resolves to generic, but counts as a requested chain type
      await networkManager.create({ chainType: GENERIC_CHAIN_TYPE });
      await assertNetworkAnalyticsSent(GENERIC_CHAIN_TYPE);

      await networkManager.create({ chainType: GENERIC_CHAIN_TYPE });
      await assertNoNetworkAnalyticsSent();
    });
  });

  describe("create", () => {
    it("should create using the default network and chain type if none are provided", async () => {
      const networkConnection = await networkManager.create();
      assert.equal(networkConnection.networkName, "localhost");
      assert.equal(networkConnection.chainType, GENERIC_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, {
        ...networks.localhost,
        chainType: GENERIC_CHAIN_TYPE,
      });
    });

    it("should return the same networkConfig field references for two create() calls without overrides", async () => {
      const conn1 = await networkManager.create();
      const conn2 = await networkManager.create();

      assert.equal(conn1.networkConfig.type, conn2.networkConfig.type);

      for (const key of Object.keys(conn1.networkConfig)) {
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions --
          we know the type of the network config object. It may have discrepancies
          between the two connections, but the assertion above ensures that this is safe. */
        const networkConfigKey = key as keyof NetworkConfig;
        assert.equal(
          conn1.networkConfig[networkConfigKey],
          conn2.networkConfig[networkConfigKey],
          `The networkConfig field ${key} should have the same reference in both connections`,
        );
      }
    });

    it("should return the same networkConfig reference for two create() calls that have the chain type defined in the config", async () => {
      const conn1 = await networkManager.create({
        network: "edrNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });
      const conn2 = await networkManager.create({
        network: "edrNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });

      assert.equal(conn1.networkConfig, conn2.networkConfig);
    });

    it("should connect to the specified network and default chain type if none are provided and the network doesn't have a chain type", async () => {
      const networkConnection = await networkManager.create({
        network: "customNetwork",
      });
      assert.equal(networkConnection.networkName, "customNetwork");
      assert.equal(networkConnection.chainType, GENERIC_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, {
        ...networks.customNetwork,
        chainType: GENERIC_CHAIN_TYPE,
      });
    });

    it("should connect to the specified network and use it's chain type if none is provided and the network has a chain type", async () => {
      const networkConnection = await networkManager.create({
        network: "myNetwork",
      });
      assert.equal(networkConnection.networkName, "myNetwork");
      assert.equal(networkConnection.chainType, OPTIMISM_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, networks.myNetwork);
    });

    it("should connect to the specified network and chain type", async () => {
      const networkConnection = await networkManager.create({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });
      assert.equal(networkConnection.networkName, "myNetwork");
      assert.equal(networkConnection.chainType, OPTIMISM_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, networks.myNetwork);
    });

    it("should override the network's chain config with the specified chain config", async () => {
      const httpConfigOverride: HttpNetworkConfigOverride = {
        chainId: 1234, // optional in the resolved config
        timeout: 30_000, // specific to http networks
      };
      let networkConnection = await networkManager.create({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
        override: httpConfigOverride,
      });
      assert.equal(networkConnection.networkName, "myNetwork");
      assert.equal(networkConnection.chainType, OPTIMISM_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, {
        ...networks.myNetwork,
        ...httpConfigOverride,
      });

      // Overriding the url is handled differently
      // so we need to test it separately
      networkConnection = await networkManager.create({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
        override: {
          url: "http://localhost:8545",
        },
      });
      assert.equal(networkConnection.networkName, "myNetwork");
      assert.equal(networkConnection.chainType, OPTIMISM_CHAIN_TYPE);
      assert.deepEqual(networkConnection.networkConfig, {
        ...networks.myNetwork,
        url: new FixedValueConfigurationVariable("http://localhost:8545"),
      });
    });

    it("should override the network's chain config with the specified chain config recursively", async () => {
      const edrConfigOverride: EdrNetworkConfigOverride = {
        mining: {
          mempool: {
            order: "fifo",
          },
        },
      };
      const networkConnection = await networkManager.create({
        network: "edrNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
        override: edrConfigOverride,
      });

      assert.equal(networkConnection.networkName, "edrNetwork");
      assert.equal(networkConnection.chainType, OPTIMISM_CHAIN_TYPE);
      assert.equal(networks.edrNetwork.type, "edr-simulated"); // this is for the type assertion
      assert.deepEqual(networkConnection.networkConfig, {
        ...networks.edrNetwork,
        ...edrConfigOverride,
        mining: {
          ...networks.edrNetwork.mining,
          ...edrConfigOverride.mining,
          mempool: {
            ...networks.edrNetwork.mining.mempool,
            ...edrConfigOverride.mining?.mempool,
          },
        },
      });
    });

    it("should throw an error if the specified network doesn't exist", async () => {
      await assertRejectsWithHardhatError(
        networkManager.create({ network: "unknownNetwork" }),
        HardhatError.ERRORS.CORE.NETWORK.NETWORK_NOT_FOUND,
        { networkName: "unknownNetwork" },
      );
    });

    it("should throw an error if the specified network config override tries to change the network's type", async () => {
      await assertRejectsWithHardhatError(
        networkManager.create({
          network: "myNetwork",
          chainType: OPTIMISM_CHAIN_TYPE,
          /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- Cast to test validation error */
          override: {
            type: "edr-simulated",
          } as any,
        }),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: `\t* The type of the network cannot be changed.`,
        },
      );

      await assertRejectsWithHardhatError(
        networkManager.create({
          network: "myNetwork",
          chainType: OPTIMISM_CHAIN_TYPE,
          /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- Cast to test validation error */
          override: {
            type: undefined,
          } as any,
        }),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: `\t* The type of the network cannot be changed.`,
        },
      );
    });

    it("should throw an error if the specified network config override is invalid", async () => {
      await assertRejectsWithHardhatError(
        networkManager.create({
          network: "myNetwork",
          chainType: OPTIMISM_CHAIN_TYPE,
          /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
          -- Cast to test validation error */
          override: {
            chainId: "1234",
          } as any,
        }),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: `\t* Error in chainId: Expected number, received string`,
        },
      );
    });

    it("should throw an error if the specified network config override tries to change the chainType", async () => {
      await assertRejectsWithHardhatError(
        networkManager.create({
          network: "edrNetwork",
          override: {
            /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
              -- Cast to test validation error */
            chainType: L1_CHAIN_TYPE as any,
          },
        }),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: `\t* The chainType cannot be specified in config overrides. Pass it at the top level instead: hre.network.create({ chainType: 'op' })`,
        },
      );
    });

    describe("connecting with different chainType and hardfork configurations", () => {
      describe("network with no chainType or hardfork in config", () => {
        it("should connect with default chainType and latest hardfork", async () => {
          const connection = await hre.network.create({});

          assert.equal(connection.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            getCurrentHardfork(GENERIC_CHAIN_TYPE),
          );
        });

        it("should connect with specified chainType and its latest hardfork", async () => {
          const connection = await hre.network.create({
            chainType: OPTIMISM_CHAIN_TYPE,
          });

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            getCurrentHardfork(OPTIMISM_CHAIN_TYPE),
          );
        });

        it("should connect with specified chainType and hardfork override", async () => {
          const connection = await hre.network.create({
            chainType: OPTIMISM_CHAIN_TYPE,
            override: {
              hardfork: OpHardforkName.HOLOCENE,
            },
          });

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            OpHardforkName.HOLOCENE,
          );
        });

        it("should throw an error when overriding with invalid hardfork for the chainType", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              chainType: OPTIMISM_CHAIN_TYPE,
              override: {
                hardfork: L1HardforkName.LONDON,
              },
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${OPTIMISM_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${OPTIMISM_CHAIN_TYPE} are: ` +
                `${getHardforks(OPTIMISM_CHAIN_TYPE).join(", ")}.`,
            },
          );

          await assertRejectsWithHardhatError(
            hre.network.create({
              override: {
                hardfork: OpHardforkName.HOLOCENE,
              },
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${GENERIC_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${GENERIC_CHAIN_TYPE} are: ` +
                `${getHardforks(GENERIC_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });
      });

      describe("network with no chainType but with hardfork in config", () => {
        beforeEach(async () => {
          hre = await createHardhatRuntimeEnvironment({
            networks: {
              default: {
                type: "edr-simulated",
                hardfork: L1HardforkName.LONDON,
              },
            },
          });
        });

        it("should connect with default chainType and configured hardfork", async () => {
          const connection = await hre.network.create({});

          assert.equal(connection.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            L1HardforkName.LONDON,
          );
        });

        it("should connect with overridden valid hardfork for same chainType", async () => {
          const connection = await hre.network.create({
            override: {
              hardfork: L1HardforkName.SHANGHAI,
            },
          });

          assert.equal(connection.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            L1HardforkName.SHANGHAI,
          );
        });

        it("should throw an error when overriding with invalid hardfork", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              override: {
                hardfork: OpHardforkName.HOLOCENE,
              },
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${GENERIC_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${GENERIC_CHAIN_TYPE} are: ` +
                `${getHardforks(GENERIC_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });

        it("should throw an error when changing chainType without overriding hardfork", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              chainType: OPTIMISM_CHAIN_TYPE,
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${OPTIMISM_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${OPTIMISM_CHAIN_TYPE} are: ` +
                `${getHardforks(OPTIMISM_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });
      });

      describe("network with chainType but without hardfork in config", () => {
        beforeEach(async () => {
          hre = await createHardhatRuntimeEnvironment({
            networks: {
              default: {
                type: "edr-simulated",
                chainType: OPTIMISM_CHAIN_TYPE,
              },
            },
          });
        });

        it("should connect with configured chainType and its latest hardfork", async () => {
          const connection = await hre.network.create({});

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            getCurrentHardfork(OPTIMISM_CHAIN_TYPE),
          );
        });

        it("should connect with valid hardfork override for configured chainType", async () => {
          const connection = await hre.network.create({
            override: {
              hardfork: OpHardforkName.HOLOCENE,
            },
          });

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            OpHardforkName.HOLOCENE,
          );
        });

        it("should throw an error when overriding with invalid hardfork for configured chainType", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              override: {
                hardfork: L1HardforkName.LONDON,
              },
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${OPTIMISM_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${OPTIMISM_CHAIN_TYPE} are: ` +
                `${getHardforks(OPTIMISM_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });

        it("should connect when changing to different chainType with its latest hardfork", async () => {
          const connection = await hre.network.create({
            chainType: GENERIC_CHAIN_TYPE,
          });

          assert.equal(connection.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, GENERIC_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            getCurrentHardfork(GENERIC_CHAIN_TYPE),
          );
        });
      });

      describe("network with chainType and hardfork in config", () => {
        beforeEach(async () => {
          hre = await createHardhatRuntimeEnvironment({
            networks: {
              default: {
                type: "edr-simulated",
                chainType: OPTIMISM_CHAIN_TYPE,
                hardfork: OpHardforkName.HOLOCENE,
              },
            },
          });
        });

        it("should connect with configured chainType and hardfork", async () => {
          const connection = await hre.network.create({});

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(
            connection.networkConfig.hardfork,
            OpHardforkName.HOLOCENE,
          );
        });

        it("should connect with valid hardfork override for configured chainType", async () => {
          const connection = await hre.network.create({
            override: {
              hardfork: OpHardforkName.FJORD,
            },
          });

          assert.equal(connection.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.type, "edr-simulated");
          assert.equal(connection.networkConfig.chainType, OPTIMISM_CHAIN_TYPE);
          assert.equal(connection.networkConfig.hardfork, OpHardforkName.FJORD);
        });

        it("should throw an error when overriding with invalid hardfork for configured chainType", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              override: {
                hardfork: L1HardforkName.LONDON,
              },
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${OPTIMISM_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${OPTIMISM_CHAIN_TYPE} are: ` +
                `${getHardforks(OPTIMISM_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });

        it("should throw an error when changing chainType without hardfork override", async () => {
          await assertRejectsWithHardhatError(
            hre.network.create({
              chainType: GENERIC_CHAIN_TYPE,
            }),
            HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
            {
              errors:
                `\t* Error in hardfork: Your configured hardfork is incompatible with chainType ${GENERIC_CHAIN_TYPE}. ` +
                `You need to update the hardfork in your network config or pass a valid hardfork ` +
                `in the overrides when connecting to the network. ` +
                `Valid hardforks for chainType ${GENERIC_CHAIN_TYPE} are: ` +
                `${getHardforks(GENERIC_CHAIN_TYPE).join(", ")}.`,
            },
          );
        });
      });
    });

    describe("network -> newConnection hook", () => {
      it("should call the newConnection hook when connecting to a network", async () => {
        let hookCalled = false;
        const networkHooks: Partial<NetworkHooks> = {
          newConnection: async (context, next) => {
            hookCalled = true;
            return await next(context);
          },
        };

        hre.hooks.registerHandlers("network", networkHooks);

        await networkManager.create();

        hre.hooks.unregisterHandlers("network", networkHooks);

        assert.ok(hookCalled, "The newConnection hook was not called");
      });
    });

    describe("types", () => {
      it("should create a NetworkConnection with the default chain type when no chain type is provided", async () => {
        const networkConnection = await networkManager.create({
          network: "localhost",
        });
        expectTypeOf(networkConnection).toEqualTypeOf<
          NetworkConnection<GenericChainType>
        >();
      });

      it("should create a NetworkConnection with the provided chain type", async () => {
        const networkConnection = await networkManager.create({
          network: "localhost",
          chainType: L1_CHAIN_TYPE,
        });
        expectTypeOf(networkConnection).toEqualTypeOf<
          NetworkConnection<"l1">
        >();
      });
    });
  });

  describe("connect when config has been extended by plugins", () => {
    const networkConfigAddingPlugin: HardhatPlugin = {
      id: "network-config-adding-plugin",
      hookHandlers: {
        config: async () => ({
          default: async () => {
            const handlers: Partial<ConfigHooks> = {
              extendUserConfig: async (
                config: HardhatUserConfig,
                next: (
                  nextConfig: HardhatUserConfig,
                ) => Promise<HardhatUserConfig>,
              ) => {
                const newConfig = await next(config);

                for (const network of Object.values(newConfig.networks ?? {})) {
                  /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
                -- to enable the test */
                  (network as any).pluginAddedProperties =
                    /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
                  -- to enable the test */
                    (network as any).pluginAddedProperties ?? [
                      "default-added-by-plugin",
                    ];
                }

                return newConfig;
              },
              resolveUserConfig: async (
                userConfig,
                _resolveConfigurationVariable,
                next,
              ): Promise<HardhatConfig> => {
                const resolvedConfig = await next(
                  userConfig,
                  _resolveConfigurationVariable,
                );

                if (userConfig.networks === undefined) {
                  return resolvedConfig;
                }

                const resolvedConfigCopy = { ...resolvedConfig };

                for (const [networkName, network] of Object.entries(
                  resolvedConfigCopy.networks,
                )) {
                  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- to enable the test
                  (network as any).pluginAddedProperties =
                    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- to enable the test
                    (userConfig.networks[networkName] as any)
                      .pluginAddedProperties ?? [];
                }

                return resolvedConfig;
              },
            };

            return handlers;
          },
        }),
      },
    };

    function assertPluginPropertiesCopied(
      networkConfig: NetworkConfig,
      expectedOverride: { pluginAddedProperties: string[] },
    ) {
      if (!("pluginAddedProperties" in networkConfig)) {
        return assert.fail(
          "pluginAddedProperties from the plugin should be available in the network config",
        );
      }

      assert.deepEqual(
        networkConfig.pluginAddedProperties,
        expectedOverride.pluginAddedProperties,
      );
    }

    beforeEach(async () => {
      hre = await createHardhatRuntimeEnvironment({
        plugins: [networkConfigAddingPlugin],
      });

      userNetworks = {
        pluginExtendedNetwork: {
          type: "http",
          url: "http://node.pluginExtendedNetwork.com",
        },
      };

      networks = {
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        -- to enable the test of plugin extension. */
        pluginExtendedNetwork: {
          ...resolveHttpNetwork(
            {
              type: "http",
              url: "http://node.pluginExtendedNetwork.com",
            },
            (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
          ),
          pluginAddedProperties: ["default-added-by-plugin"],
        } as any,
      };

      chainDescriptors = await resolveChainDescriptors(undefined);

      networkManager = new NetworkManagerImplementation(
        "localhost",
        GENERIC_CHAIN_TYPE,
        networks,
        hre.hooks,
        hre.artifacts,
        { networks: userNetworks },
        chainDescriptors,
        hre.globalOptions.config,
        hre.config.paths.root,
        hre.globalOptions.verbosity,
      );
    });

    it("should keep extensions to network config that plugins have added", async () => {
      const networkConnection = await networkManager.create({
        network: "pluginExtendedNetwork",
      });

      assertPluginPropertiesCopied(networkConnection.networkConfig, {
        pluginAddedProperties: ["default-added-by-plugin"],
      });
    });

    it("should re-extend config when a user override is provided", async () => {
      const networkConnection = await networkManager.create({
        network: "pluginExtendedNetwork",
        override: {
          timeout: 12,
        },
      });

      assertPluginPropertiesCopied(networkConnection.networkConfig, {
        pluginAddedProperties: ["default-added-by-plugin"],
      });
    });

    it("should re-extend config based on user provided values", async () => {
      const networkConnection = await networkManager.create({
        network: "pluginExtendedNetwork",
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        -- to enable the test of plugin extension. */
        override: {
          pluginAddedProperties: ["my-value"],
        } as any,
      });

      assertPluginPropertiesCopied(networkConnection.networkConfig, {
        pluginAddedProperties: ["my-value"],
      });
    });
  });

  describe("connect should not re-resolve config when no overrides are provided", () => {
    let resolveUserConfigCallCount: number;

    const resolutionCountingPlugin: HardhatPlugin = {
      id: "resolution-counting-plugin",
      hookHandlers: {
        config: async () => ({
          default: async () => {
            const handlers: Partial<ConfigHooks> = {
              resolveUserConfig: async (userConfig, rCV, next) => {
                resolveUserConfigCallCount++;
                return await next(userConfig, rCV);
              },
            };
            return handlers;
          },
        }),
      },
    };

    beforeEach(async () => {
      resolveUserConfigCallCount = 0;
      hre = await createHardhatRuntimeEnvironment({
        plugins: [resolutionCountingPlugin],
      });

      networkManager = new NetworkManagerImplementation(
        "localhost",
        GENERIC_CHAIN_TYPE,
        hre.config.networks,
        hre.hooks,
        hre.artifacts,
        { networks: {} },
        hre.config.chainDescriptors,
        hre.globalOptions.config,
        hre.config.paths.root,
        hre.globalOptions.verbosity,
      );
    });

    it("should not call resolveUserConfig when connecting without overrides", async () => {
      await networkManager.create();
      await networkManager.create();
      // Note: this is 1 and not 0 because there's the HRE creation's config
      // resolution
      assert.equal(resolveUserConfigCallCount, 1);
    });

    it("should call resolveUserConfig when connecting with overrides", async () => {
      await networkManager.create({
        network: "localhost",
        override: { timeout: 5000 },
      });

      // Note: this is 2 and not 1 because there's the HRE creation's config
      // resolution
      assert.equal(resolveUserConfigCallCount, 2);
    });
  });

  describe("connect when resolved config validation fails", () => {
    const resolvedConfigValidatorPlugin: HardhatPlugin = {
      id: "resolved-config-validator-plugin",
      hookHandlers: {
        config: async () => ({
          default: async () => {
            const handlers: Partial<ConfigHooks> = {
              validateResolvedConfig: async (resolvedConfig) => {
                // Only return errors when timeout has been overridden to 99999,
                // so that HRE creation succeeds but the network-manager override
                // path triggers the error.
                const localhost = resolvedConfig.networks.localhost;
                if (
                  localhost !== undefined &&
                  localhost.type === "http" &&
                  localhost.timeout === 99999
                ) {
                  return [
                    {
                      path: ["networks", "localhost", "custom"],
                      message: "custom is invalid",
                    },
                  ];
                }
                return [];
              },
            };
            return handlers;
          },
        }),
      },
    };

    beforeEach(async () => {
      hre = await createHardhatRuntimeEnvironment({
        plugins: [resolvedConfigValidatorPlugin],
      });

      userNetworks = {
        localhost: {
          type: "http",
          url: "http://localhost:8545",
        },
      };

      networks = {
        localhost: resolveHttpNetwork(
          {
            type: "http",
            url: "http://localhost:8545",
          },
          (varOrStr) => resolveConfigurationVariable(hre.hooks, varOrStr),
        ),
      };

      chainDescriptors = await resolveChainDescriptors(undefined);

      networkManager = new NetworkManagerImplementation(
        "localhost",
        GENERIC_CHAIN_TYPE,
        networks,
        hre.hooks,
        hre.artifacts,
        { networks: userNetworks },
        chainDescriptors,
        hre.globalOptions.config,
        hre.config.paths.root,
        hre.globalOptions.verbosity,
      );
    });

    it("should throw INVALID_CONFIG_OVERRIDE when resolved config validation returns errors", async () => {
      await assertRejectsWithHardhatError(
        networkManager.create({
          network: "localhost",
          override: {
            timeout: 99999,
          },
        }),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: `\t* Error in resolved config networks.localhost.custom: custom is invalid`,
        },
      );
    });
  });

  describe("connect", () => {
    it("should behave the same as create", async () => {
      const connectConn = await networkManager.connect("myNetwork");
      const createConn = await networkManager.create("myNetwork");

      assert.equal(connectConn.networkName, createConn.networkName);
      assert.equal(connectConn.chainType, createConn.chainType);
      assert.equal(connectConn.chainType, OPTIMISM_CHAIN_TYPE);
    });

    it("should record that connect was called", async () => {
      /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions 
         -- Accessing internal method not on the NetworkManager interface */
      const impl = networkManager as unknown as NetworkManagerImplementation;

      assert.equal(impl.wasConnectCalled(), false);

      await networkManager.connect("myNetwork");

      assert.equal(impl.wasConnectCalled(), true);
    });
  });

  describe("getOrCreate", () => {
    it("should use the default network when none is provided", async () => {
      const conn = await networkManager.getOrCreate();

      assert.equal(conn.networkName, "localhost");
    });

    it("should use the default chain type when none is provided", async () => {
      const conn = await networkManager.getOrCreate();

      assert.equal(conn.chainType, GENERIC_CHAIN_TYPE);
    });

    it("should return the same connection for repeated calls with no arguments", async () => {
      const conn1 = await networkManager.getOrCreate();
      const conn2 = await networkManager.getOrCreate();

      assert.equal(conn1, conn2);
    });

    it("should return the same connection for repeated calls with the same network", async () => {
      const conn1 = await networkManager.getOrCreate("customNetwork");
      const conn2 = await networkManager.getOrCreate("customNetwork");

      assert.equal(conn1, conn2);
    });

    it("should return the same connection for repeated calls with the same network and chainType", async () => {
      const conn1 = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });
      const conn2 = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });

      assert.equal(conn1, conn2);
    });

    it("should return different connections for different networks", async () => {
      const conn1 = await networkManager.getOrCreate("localhost");
      const conn2 = await networkManager.getOrCreate("customNetwork");

      assert.notEqual(conn1, conn2);
    });

    it("should return the same connection when the config chainType matches an explicit chainType", async () => {
      // myNetwork has chainType: OPTIMISM_CHAIN_TYPE from the config
      const connImplicit = await networkManager.getOrCreate("myNetwork");
      const connExplicit = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });

      assert.equal(connImplicit.chainType, OPTIMISM_CHAIN_TYPE);
      assert.equal(connImplicit, connExplicit);
    });

    it("should return different connections when the config chainType differs from an explicit chainType", async () => {
      // myNetwork has chainType: OPTIMISM_CHAIN_TYPE from the config
      const connDefault = await networkManager.getOrCreate("myNetwork");
      const connGeneric = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: GENERIC_CHAIN_TYPE,
      });

      assert.equal(connDefault.chainType, OPTIMISM_CHAIN_TYPE);
      assert.equal(connGeneric.chainType, GENERIC_CHAIN_TYPE);
      assert.notEqual(connDefault, connGeneric);
    });

    it("should return different connections for the same network with different chainTypes", async () => {
      const conn1 = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: OPTIMISM_CHAIN_TYPE,
      });
      const conn2 = await networkManager.getOrCreate({
        network: "myNetwork",
        chainType: GENERIC_CHAIN_TYPE,
      });

      assert.notEqual(conn1, conn2);
    });

    it("should throw an error if an override is provided", async () => {
      await assertRejectsWithHardhatError(
        /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        -- Cast to simulate a JS caller bypassing the type system */
        networkManager.getOrCreate({
          network: "localhost",
          override: { url: "http://localhost:8545" },
        } as any),
        HardhatError.ERRORS.CORE.NETWORK.INVALID_CONFIG_OVERRIDE,
        {
          errors: "\t* Config overrides are not supported by getOrCreate.",
        },
      );
    });
  });

  describe("createServer", function () {
    it("should throw an error if the network type is not edr-simulated", async () => {
      await assertRejectsWithHardhatError(
        networkManager.createServer("localhost"),
        HardhatError.ERRORS.CORE.NETWORK.CREATE_SERVER_UNSUPPORTED_NETWORK_TYPE,
        { networkName: "localhost", networkType: "http" },
      );
    });

    it("should throw an error if network parameters specify an http network", async () => {
      await assertRejectsWithHardhatError(
        networkManager.createServer({ network: "localhost" }),
        HardhatError.ERRORS.CORE.NETWORK.CREATE_SERVER_UNSUPPORTED_NETWORK_TYPE,
        { networkName: "localhost", networkType: "http" },
      );
    });

    it("connects to a network and returns a JsonRpcServer that wraps around it", async () => {
      const server = await networkManager.createServer(
        "edrNetwork",
        "127.0.0.1",
      );

      const { address, port } = await server.listen();

      try {
        const { provider } = await networkManager.create({
          network: "localhost",
          override: { url: `http://${address}:${port}` },
        });
        await provider.request({ method: "eth_chainId" });
      } finally {
        await server.close();
      }
    });

    it("connects to a network based on network parameters and returns a JsonRpcServer that wraps around it", async () => {
      const server = await networkManager.createServer(
        { network: "edrNetwork", chainType: "op" },
        "127.0.0.1",
      );

      const { address, port } = await server.listen();

      try {
        const { provider } = await networkManager.create({
          network: "localhost",
          override: { url: `http://${address}:${port}` },
        });

        await provider.request({ method: "eth_chainId" });
      } finally {
        await server.close();
      }
    });
  });

  describe("network -> closeConnection hook", () => {
    it("should call the closeConnection hook when closing a connection", async () => {
      let hookCalled = false;
      const networkHooks: Partial<NetworkHooks> = {
        closeConnection: async () => {
          hookCalled = true;
        },
      };

      hre.hooks.registerHandlers("network", networkHooks);

      const networkConnection = await networkManager.create();
      await networkConnection.close();

      hre.hooks.unregisterHandlers("network", networkHooks);

      assert.ok(hookCalled, "The closeConnection hook was not called");
    });
  });

  describe("network -> onRequest hook", async () => {
    it("should call the onRequest hook when making a request", async () => {
      let hookCalled = false;
      const onRequest: NetworkHooks["onRequest"] = async (
        context,
        networkConnection,
        jsonRpcRequest,
        next,
      ) => {
        hookCalled = true;
        return await next(context, networkConnection, jsonRpcRequest);
      };
      const networkHooks: Partial<NetworkHooks> = {
        onRequest,
      };

      hre.hooks.registerHandlers("network", networkHooks);

      const connection = await networkManager.create();
      // This will fail because we don't have a local node running
      // but we don't care about the result, we just want to trigger the hook
      try {
        await connection.provider.request({
          method: "eth_chainId",
        });
      } catch (_error) {}

      hre.hooks.unregisterHandlers("network", networkHooks);

      assert.ok(hookCalled, "The onRequest hook was not called");
    });
  });

  describe("config validation", () => {
    function httpConfig(
      partial: {
        [T in keyof HttpNetworkUserConfig]?: any;
      } = {},
    ): HardhatUserConfig {
      return {
        networks: {
          hardhat: {
            type: "http",
            url: "http://localhost:8545",
            ...partial,
          },
        },
      };
    }

    function edrConfig(
      partial: {
        [T in keyof EdrNetworkUserConfig]?: any;
      } = {},
    ): HardhatUserConfig {
      return {
        networks: {
          hardhat: {
            type: "edr-simulated",
            ...partial,
          },
        },
      };
    }

    describe("chainDescriptors", () => {
      it("should validate a valid network config", async () => {
        const validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            1: {
              name: "Ethereum",
              hardforkHistory: {
                london: { blockNumber: 456 },
              },
            },
            2: {
              name: "My Optimism Chain",
              chainType: OPTIMISM_CHAIN_TYPE,
              hardforkHistory: {
                bedrock: { blockNumber: 123 },
                regolith: { blockNumber: 456 },
                canyon: { timestamp: 1 },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, []);
      });

      it("should not validate an invalid network config", async () => {
        let validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
            -- Cast to test validation error */
            123: true as any,
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123"],
            message: "Expected object, received boolean",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
              -- Cast to test validation error */
              hardforkHistory: true as any,
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory"],
            message: "Expected object, received boolean",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            1: {
              name: "Ethereum",
              hardforkHistory: {
                london: { blockNumber: 123 },
              },
            },
            2: {
              name: "My Chain",
              hardforkHistory: {
                shanghai: { blockNumber: 456 },
                "random string": { blockNumber: 789 },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "2", "hardforkHistory", "random string"],
            message: `Invalid hardfork name random string found in chain descriptor for chain 2. Expected ${getHardforks(
              L1_CHAIN_TYPE,
            ).join(" | ")}.`,
          },
        ]);

        // EDR cannot execute pre-Byzantium L1 hardforks, so their activations
        // are banned in a chain descriptor.
        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            1: {
              name: "Ethereum",
              hardforkHistory: {
                chainstart: { blockNumber: 0 },
                byzantium: { blockNumber: 4_370_000 },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "1", "hardforkHistory", "chainstart"],
            message: `Invalid hardfork name chainstart found in chain descriptor for chain 1. Expected ${getHardforks(
              L1_CHAIN_TYPE,
            ).join(" | ")}.`,
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            1: {
              name: "My Optimism Chain",
              chainType: OPTIMISM_CHAIN_TYPE,
              hardforkHistory: {
                "random string": { blockNumber: 456 },
                bedrock: { blockNumber: 789 },
              },
            },
            2: {
              name: "My Chain",
              hardforkHistory: {
                london: { blockNumber: 123 },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "1", "hardforkHistory", "random string"],
            message: `Invalid hardfork name random string found in chain descriptor for chain 1. Expected ${getHardforks(
              OPTIMISM_CHAIN_TYPE,
            ).join(" | ")}.`,
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              hardforkHistory: {
                /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
                -- Cast to test validation error */
                london: true as any,
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory", "london"],
            message:
              "Expected an object with either a blockNumber or a timestamp",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              hardforkHistory: {
                /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
                -- Cast to test validation error */
                london: {
                  blockNumber: 123,
                  timestamp: 123,
                } as any,
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory", "london"],
            message: "Unrecognized key(s) in object: 'timestamp'",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              hardforkHistory: {
                london: {
                  blockNumber: 456,
                },
                cancun: {
                  blockNumber: 123,
                },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory", "cancun"],
            message:
              "Invalid block number 123 found in chain descriptor for chain 123. Block numbers must be in ascending order.",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              hardforkHistory: {
                london: {
                  timestamp: 456,
                },
                cancun: {
                  timestamp: 123,
                },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory", "cancun"],
            message:
              "Invalid timestamp 123 found in chain descriptor for chain 123. Timestamps must be in ascending order.",
          },
        ]);

        validationErrors = await validateNetworkUserConfig({
          chainDescriptors: {
            123: {
              name: "My Network",
              hardforkHistory: {
                london: {
                  timestamp: 456,
                },
                cancun: {
                  blockNumber: 123,
                },
              },
            },
          },
        });

        assertValidationErrors(validationErrors, [
          {
            path: ["chainDescriptors", "123", "hardforkHistory", "cancun"],
            message:
              "Invalid block number 123 found in chain descriptor for chain 123. Block number cannot be defined after a timestamp.",
          },
        ]);
      });
    });

    describe("accounts", () => {
      describe("http config", async () => {
        describe("allowed values", () => {
          it("should allow the value 'remote'", async () => {
            const validationErrors = await validateNetworkUserConfig(
              httpConfig({ accounts: "remote" }),
            );

            assertValidationErrors(validationErrors, []);
          });

          it("should allow an array of valid private keys", async () => {
            const validationErrors = await validateNetworkUserConfig(
              httpConfig({
                accounts: [
                  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                  "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                  "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
                ],
              }),
            );

            assertValidationErrors(validationErrors, []);
          });

          it("should allow an account with a valid HttpNetworkHDAccountsConfig", async () => {
            const validationErrors = await validateNetworkUserConfig(
              httpConfig({
                accounts: {
                  mnemonic: "asd asd asd",
                  initialIndex: 0,
                  count: 123,
                  path: "m/123",
                  passphrase: "passphrase",
                },
              }),
            );

            assertValidationErrors(validationErrors, []);
          });

          it("should allow valid private keys with missing hex prefix", async () => {
            const validationErrors = await validateNetworkUserConfig(
              httpConfig({
                accounts: [
                  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                ],
              }),
            );

            assertValidationErrors(validationErrors, []);
          });
        });

        describe("not allowed values", () => {
          describe("wrong private key formats", () => {
            it("should not allow hex literals", async () => {
              const validationErrors = await validateNetworkUserConfig(
                httpConfig({
                  accounts: [
                    0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa,
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
              ]);
            });

            it("should not allow private keys of incorrect length", async () => {
              const validationErrors = await validateNetworkUserConfig(
                httpConfig({
                  accounts: [
                    "0xaaaa",
                    "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabb",
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0],
                  message: `Expected a hex-encoded private key or a Configuration Variable`,
                },
                {
                  path: ["networks", "hardhat", "accounts", 1],
                  message: `Expected a hex-encoded private key or a Configuration Variable`,
                },
              ]);
            });

            it("should not allow invalid private keys", async () => {
              const validationErrors = await validateNetworkUserConfig(
                httpConfig({
                  accounts: [
                    /* cspell:disable-next-line */
                    "0xgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg",
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
              ]);
            });
          });
        });

        it("should fail with invalid types", async () => {
          const accounts = [123, [{}], { asd: 123 }];

          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ accounts }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "accounts", 0],
              message:
                "Expected a hex-encoded private key or a Configuration Variable",
            },
            {
              path: ["networks", "hardhat", "accounts", 1],
              message:
                "Expected a hex-encoded private key or a Configuration Variable",
            },
            {
              path: ["networks", "hardhat", "accounts", 2],
              message:
                "Expected a hex-encoded private key or a Configuration Variable",
            },
          ]);
        });

        it("should fail with invalid HttpNetworkHDAccountsConfig", async () => {
          const accountsValuesToTest: Array<[any, ExpectedValidationError[]]> =
            [
              [
                { mnemonic: 123 },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "mnemonic"],
                    message: "Expected a string or a Configuration Variable",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: "asd" },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "initialIndex"],
                    message: "Expected number, received string",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: 1, count: "asd" },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "count"],
                    message: "Expected number, received string",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: 1, count: 1, path: 123 },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "path"],
                    message: "Expected string, received number",
                  },
                ],
              ],
              [
                { type: 123 },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "mnemonic"],
                    message: "Expected a string or a Configuration Variable",
                  },
                ],
              ],
              [
                {
                  initialIndex: 1,
                },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "mnemonic"],
                    message: "Expected a string or a Configuration Variable",
                  },
                ],
              ],
            ];

          for (const [accounts, error] of accountsValuesToTest) {
            const validationErrors = await validateNetworkUserConfig(
              httpConfig({ accounts }),
            );

            assertValidationErrors(validationErrors, error);
          }
        });
      });

      describe("edr config", async () => {
        describe("allowed values", () => {
          it("should allow an array of account objects with valid private keys", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: [
                  {
                    balance: "123",
                    privateKey:
                      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                  },
                  {
                    balance: "123",
                    privateKey:
                      "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                  },
                  {
                    balance: "123",
                    privateKey:
                      "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
                  },
                ],
              }),
            );

            assertValidationErrors(validationErrors, []);
          });

          it("should allow an account with a valid EdrNetworkHDAccountsConfig", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: {
                  mnemonic: "asd asd asd",
                  initialIndex: 0,
                  count: 123,
                  path: "m/1/2",
                  accountsBalance: "123",
                  passphrase: "passphrase",
                },
              }),
            );

            assertValidationErrors(validationErrors, []);
          });

          it("should allow valid private keys with missing hex prefix", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: [
                  {
                    balance: "123",
                    privateKey:
                      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                  },
                ],
              }),
            );

            assertValidationErrors(validationErrors, []);
          });
        });

        describe("not allowed values", () => {
          describe("wrong private key formats", () => {
            it("should not allow hex literals", async () => {
              const validationErrors = await validateNetworkUserConfig(
                edrConfig({
                  accounts: [
                    {
                      balance: "123",
                      privateKey: 0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa,
                    },
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0, "privateKey"],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
              ]);
            });

            it("should not allow private keys of incorrect length", async () => {
              const validationErrors = await validateNetworkUserConfig(
                edrConfig({
                  accounts: [
                    {
                      balance: "123",
                      privateKey: "0xaaaa",
                    },
                    {
                      balance: "123",
                      privateKey:
                        "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbb",
                    },
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0, "privateKey"],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
                {
                  path: ["networks", "hardhat", "accounts", 1, "privateKey"],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
              ]);
            });

            it("should not allow invalid private keys", async () => {
              const validationErrors = await validateNetworkUserConfig(
                edrConfig({
                  accounts: [
                    {
                      balance: "123",
                      privateKey:
                        /* cspell:disable-next-line */
                        "0xgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg",
                    },
                  ],
                }),
              );

              assertValidationErrors(validationErrors, [
                {
                  path: ["networks", "hardhat", "accounts", 0, "privateKey"],
                  message:
                    "Expected a hex-encoded private key or a Configuration Variable",
                },
              ]);
            });
          });

          it("should not allow an array that contains a value that is not an object", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: [
                  {
                    balance: "123",
                    privateKey:
                      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                  },
                  "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                  {
                    balance: "123",
                    privateKey:
                      "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
                  },
                ],
              }),
            );

            assertValidationErrors(validationErrors, [
              {
                path: ["networks", "hardhat", "accounts", 1],
                message: "Expected object, received string",
              },
            ]);
          });

          it("should fail with invalid types", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: [
                  123,
                  {},
                  {
                    privateKey:
                      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                  },
                  { balance: "" },
                  { balance: 213 },
                  { privateKey: 123 },
                ],
              }),
            );

            assertValidationErrors(validationErrors, [
              {
                path: ["networks", "hardhat", "accounts", 0],
                message: "Expected object, received number",
              },
              {
                path: ["networks", "hardhat", "accounts", 1, "balance"],
                message: "Expected a string or a positive bigint",
              },
              {
                path: ["networks", "hardhat", "accounts", 1, "privateKey"],
                message:
                  "Expected a hex-encoded private key or a Configuration Variable",
              },
              {
                path: ["networks", "hardhat", "accounts", 2, "balance"],
                message: "Expected a string or a positive bigint",
              },
              {
                path: ["networks", "hardhat", "accounts", 3, "privateKey"],
                message:
                  "Expected a hex-encoded private key or a Configuration Variable",
              },
              {
                path: ["networks", "hardhat", "accounts", 4, "balance"],
                message: "Expected a string or a positive bigint",
              },
              {
                path: ["networks", "hardhat", "accounts", 4, "privateKey"],
                message:
                  "Expected a hex-encoded private key or a Configuration Variable",
              },
              {
                path: ["networks", "hardhat", "accounts", 5, "balance"],
                message: "Expected a string or a positive bigint",
              },
              {
                path: ["networks", "hardhat", "accounts", 5, "privateKey"],
                message:
                  "Expected a hex-encoded private key or a Configuration Variable",
              },
            ]);
          });

          it("should fail when the array of objects contains an invalid private key", async () => {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({
                accounts: [{ privateKey: "0xxxxx", balance: 213n }],
              }),
            );

            assertValidationErrors(validationErrors, [
              {
                path: ["networks", "hardhat", "accounts", 0, "privateKey"],
                message:
                  "Expected a hex-encoded private key or a Configuration Variable",
              },
            ]);
          });

          it("should fail with invalid HD accounts", async () => {
            const accountsValuesToTest: Array<
              [Partial<any>, ExpectedValidationError[]]
            > = [
              [
                { mnemonic: 123 },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "mnemonic"],
                    message: "Expected a string or a Configuration Variable",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: "asd" },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "initialIndex"],
                    message: "Expected number, received string",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: 1, count: "asd" },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "count"],
                    message: "Expected number, received string",
                  },
                ],
              ],
              [
                { mnemonic: "valid", initialIndex: 1, count: 1, path: 123 },
                [
                  {
                    path: ["networks", "hardhat", "accounts", "path"],
                    message: "Expected string, received number",
                  },
                ],
              ],
              // todo: is this expected? the zod type has every field optional, so passing an object with an unrelated field doesn't fail
              [
                { type: 123 },
                [
                  // {
                  //   path: ["networks", "hardhat", "accounts", "mnemonic"],
                  //   message: "Expected a string or a Configuration Variable",
                  // },
                ],
              ],
            ];

            for (const [accounts, error] of accountsValuesToTest) {
              const validationErrors = await validateNetworkUserConfig(
                edrConfig({ accounts }),
              );

              assertValidationErrors(validationErrors, error);
            }
          });
        });
      });
    });

    describe("type", () => {
      it("should validate a valid network config", async () => {
        let validationErrors = await validateNetworkUserConfig(httpConfig());

        assertValidationErrors(validationErrors, []);

        validationErrors = await validateNetworkUserConfig(edrConfig());

        assertValidationErrors(validationErrors, []);
      });
    });

    describe("chainId", () => {
      it("should validate a valid network config", async () => {
        let validationErrors = await validateNetworkUserConfig(
          httpConfig({ chainId: 1 }),
        );

        assertValidationErrors(validationErrors, []);

        validationErrors = await validateNetworkUserConfig(
          edrConfig({ chainId: 1 }),
        );

        assertValidationErrors(validationErrors, []);
      });

      it("should not validate a negative chainId", async () => {
        let validationErrors = await validateNetworkUserConfig(
          httpConfig({ chainId: -1 }),
        );

        assertValidationErrors(validationErrors, [
          {
            path: ["networks", "hardhat", "chainId"],
            message: "Number must be greater than or equal to 0",
          },
        ]);

        validationErrors = await validateNetworkUserConfig(
          edrConfig({ chainId: -1 }),
        );

        assertValidationErrors(validationErrors, [
          {
            path: ["networks", "hardhat", "chainId"],
            message: "Number must be greater than or equal to 0",
          },
        ]);
      });
    });

    describe("chainType", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ chainType: L1_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ chainType: OPTIMISM_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ chainType: GENERIC_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ chainType: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "chainType"],
              message: "Expected 'l1', 'op', or 'generic'",
            },
          ]);
        });
      });

      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ chainType: L1_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ chainType: OPTIMISM_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ chainType: GENERIC_CHAIN_TYPE }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ chainType: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "chainType"],
              message: "Expected 'l1', 'op', or 'generic'",
            },
          ]);
        });
      });
    });

    describe("from", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ from: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ from: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "from"],
              message: "Expected string, received number",
            },
          ]);
        });
      });
    });

    describe("gas", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: "auto" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: 123n }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gas: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);
        });
      });

      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: "auto" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: 123n }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gas: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gas"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);
        });
      });
    });

    describe("gasMultiplier", () => {
      it("should validate a valid network config", async () => {
        let validationErrors = await validateNetworkUserConfig(
          httpConfig({ gasMultiplier: 1.5 }),
        );

        assertValidationErrors(validationErrors, []);

        validationErrors = await validateNetworkUserConfig(
          edrConfig({ gasMultiplier: 1.5 }),
        );

        assertValidationErrors(validationErrors, []);
      });

      it("should not validate an invalid network config", async () => {
        let validationErrors = await validateNetworkUserConfig(
          httpConfig({ gasMultiplier: -1.5 }),
        );

        assertValidationErrors(validationErrors, [
          {
            path: ["networks", "hardhat", "gasMultiplier"],
            message: "Number must be greater than or equal to 0",
          },
        ]);

        validationErrors = await validateNetworkUserConfig(
          edrConfig({ gasMultiplier: -1.5 }),
        );

        assertValidationErrors(validationErrors, [
          {
            path: ["networks", "hardhat", "gasMultiplier"],
            message: "Number must be greater than or equal to 0",
          },
        ]);
      });
    });

    describe("gasPrice", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: "auto" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: 123n }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ gasPrice: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);
        });
      });

      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: "auto" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: 123n }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasPrice: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasPrice"],
              message:
                "Expected 'auto', a positive safe int, or positive bigint",
            },
          ]);
        });
      });
    });

    /* HTTP specific fields below */

    describe("url", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ url: "http://localhost:8545" }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ url: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "url"],
              message: "Expected a URL or a Configuration Variable",
            },
          ]);
        });
      });
    });

    describe("httpHeaders", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({
              httpHeaders: {
                "some-header": "some-value",
              },
            }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            httpConfig({ httpHeaders: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "httpHeaders"],
              message: "Expected object, received number",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            httpConfig({ httpHeaders: { "some-header": 123 } }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "httpHeaders", "some-header"],
              message: "Expected string, received number",
            },
          ]);
        });
      });
    });

    describe("timeout", () => {
      describe("http config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ timeout: 123 }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            httpConfig({ timeout: "123" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "timeout"],
              message: "Expected number, received string",
            },
          ]);
        });
      });
    });

    /* EDR specific fields below */

    describe("allowBlocksWithSameTimestamp", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowBlocksWithSameTimestamp: true }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowBlocksWithSameTimestamp: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowBlocksWithSameTimestamp: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "allowBlocksWithSameTimestamp"],
              message: "Expected boolean, received string",
            },
          ]);
        });
      });
    });

    describe("allowUnlimitedContractSize", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowUnlimitedContractSize: true }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowUnlimitedContractSize: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ allowUnlimitedContractSize: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "allowUnlimitedContractSize"],
              message: "Expected boolean, received string",
            },
          ]);
        });
      });
    });

    describe("blockGasLimit", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: 123n }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "blockGasLimit"],
              message:
                "Expected `false`, a positive safe int, or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "blockGasLimit"],
              message:
                "Expected `false`, a positive safe int, or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "blockGasLimit"],
              message:
                "Expected `false`, a positive safe int, or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ blockGasLimit: true }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "blockGasLimit"],
              message:
                "Expected `false`, a positive safe int, or a positive bigint",
            },
          ]);
        });
      });
    });

    describe("transactionGasCap", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ transactionGasCap: 16_777_216 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ transactionGasCap: 16_777_216n }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ transactionGasCap: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ transactionGasCap: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "transactionGasCap"],
              message:
                "Expected `false`, a positive safe int, or a positive bigint",
            },
          ]);
        });
      });
    });

    describe("coinbase", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ coinbase: "some string" }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ coinbase: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "coinbase"],
              message: "Expected string, received number",
            },
          ]);
        });
      });
    });

    describe("forking", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({
              forking: {
                url: "https://someurl.com",
                enabled: true,
                blockNumber: 123,
                httpHeaders: {
                  "some-header": "some-value",
                },
              },
            }),
          );

          assertValidationErrors(validationErrors, []);

          const validationErrorsBigint = await validateNetworkUserConfig(
            edrConfig({
              forking: {
                url: "https://someurl.com",
                blockNumber: 123n,
              },
            }),
          );

          assertValidationErrors(validationErrorsBigint, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ forking: { url: 123 } }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "forking", "url"],
              message: "Expected a URL or a Configuration Variable",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              forking: {
                url: "https://someurl.com",
                enabled: 123,
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "forking", "enabled"],
              message: "Expected boolean, received number",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              forking: {
                url: "https://someurl.com",
                blockNumber: "123",
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "forking", "blockNumber"],
              message:
                "Expected a nonnegative safe int or a nonnegative bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              forking: {
                url: "https://someurl.com",
                httpHeaders: 123,
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "forking", "httpHeaders"],
              message: "Expected object, received number",
            },
          ]);
        });
      });
    });

    describe("gasEstimationMode", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasEstimationMode: "topLevelSuccess" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasEstimationMode: "noInternalOutOfGas" }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ gasEstimationMode: "something else" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "gasEstimationMode"],
              message: "Expected 'topLevelSuccess' or 'noInternalOutOfGas'",
            },
          ]);
        });
      });
    });

    describe("hardfork", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          for (const hardfork of Object.values(L1HardforkName)) {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({ hardfork }),
            );

            assertValidationErrors(validationErrors, []);
          }

          for (const hardfork of Object.values(OpHardforkName)) {
            const validationErrors = await validateNetworkUserConfig(
              edrConfig({ hardfork, chainType: OPTIMISM_CHAIN_TYPE }),
            );

            assertValidationErrors(validationErrors, []);
          }

          for (const hardfork of Object.values(OpHardforkName)) {
            const validationErrors = await validateNetworkUserConfig({
              ...edrConfig({ hardfork }),
              /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
              -- Type assertion needed because changing defaultChainType requires module
              augmentation, which can't be done in test files */
              defaultChainType: OPTIMISM_CHAIN_TYPE as any,
            });

            assertValidationErrors(validationErrors, []);
          }
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ hardfork: "anything else" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "hardfork"],
              message: `Invalid hardfork name anything else for chainType generic. Expected ${getHardforks(
                L1_CHAIN_TYPE,
              ).join(" | ")}.`,
            },
          ]);

          // Pre-Byzantium hardforks are rejected here rather than by EDR when
          // the provider is created.
          validationErrors = await validateNetworkUserConfig(
            edrConfig({ hardfork: "chainstart" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "hardfork"],
              message: `Invalid hardfork name chainstart for chainType generic. Expected ${getHardforks(
                L1_CHAIN_TYPE,
              ).join(" | ")}.`,
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              chainType: OPTIMISM_CHAIN_TYPE,
              hardfork: "anything else",
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "hardfork"],
              message: `Invalid hardfork name anything else for chainType op. Expected ${getHardforks(
                OPTIMISM_CHAIN_TYPE,
              ).join(" | ")}.`,
            },
          ]);

          validationErrors = await validateNetworkUserConfig({
            ...edrConfig({
              hardfork: L1HardforkName.OSAKA,
            }),
            /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions
            -- Type assertion needed because changing defaultChainType requires module
            augmentation, which can't be done in test files */
            defaultChainType: OPTIMISM_CHAIN_TYPE as any,
          });

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "hardfork"],
              message: `Invalid hardfork name osaka for chainType op. Expected ${getHardforks(
                OPTIMISM_CHAIN_TYPE,
              ).join(" | ")}.`,
            },
          ]);
        });
      });
    });

    describe("initialBaseFeePerGas", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: 123 }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: 123n }),
          );
          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: 123, hardfork: "berlin" }),
          );
          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({
              chainType: L1_CHAIN_TYPE,
              initialBaseFeePerGas: 123,
              hardfork: "berlin",
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "initialBaseFeePerGas"],
              message:
                "initialBaseFeePerGas is only valid for networks with EIP-1559. Try a newer hardfork or remove it.",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "initialBaseFeePerGas"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: -123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "initialBaseFeePerGas"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialBaseFeePerGas: -123n }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "initialBaseFeePerGas"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);
        });
      });
    });

    describe("initialDate", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialDate: "01/02/03" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialDate: new Date() }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ initialDate: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "initialDate"],
              message: "Expected a string or a Date",
            },
          ]);
        });
      });
    });

    describe("loggingEnabled", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ loggingEnabled: true }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ loggingEnabled: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ loggingEnabled: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "loggingEnabled"],
              message: "Expected boolean, received string",
            },
          ]);
        });
      });
    });

    describe("minGasPrice", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ minGasPrice: 123, hardfork: "berlin" }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ minGasPrice: 123n, hardfork: "berlin" }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ chainType: L1_CHAIN_TYPE, minGasPrice: 123 }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "minGasPrice"],
              message:
                "minGasPrice is not valid for networks with EIP-1559. Try an older hardfork or remove it.",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ minGasPrice: "incorrect", hardfork: "berlin" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "minGasPrice"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ minGasPrice: -123, hardfork: "berlin" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "minGasPrice"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ minGasPrice: -123n, hardfork: "berlin" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "minGasPrice"],
              message: "Expected a positive safe int or a positive bigint",
            },
          ]);
        });
      });
    });

    describe("mining", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                auto: true,
                interval: 1234,
                mempool: {
                  order: "fifo",
                },
              },
            }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                auto: true,
                interval: [1234, 4567],
                mempool: {
                  order: "priority",
                },
              },
            }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                auto: "true",
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "mining", "auto"],
              message: "Expected boolean, received string",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                interval: "1234",
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "mining", "interval"],
              message: "Expected a number or an array of numbers",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                mempool: 123,
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "mining", "mempool"],
              message: "Expected object, received number",
            },
          ]);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({
              mining: {
                mempool: {
                  order: "something else",
                },
              },
            }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "mining", "mempool", "order"],
              message: "Expected 'fifo' or 'priority'",
            },
          ]);
        });
      });
    });

    describe("networkId", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ networkId: 123 }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ networkId: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "networkId"],
              message: "Expected number, received string",
            },
          ]);
        });
      });
    });

    describe("throwOnCallFailures", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnCallFailures: true }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnCallFailures: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnCallFailures: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "throwOnCallFailures"],
              message: "Expected boolean, received string",
            },
          ]);
        });
      });
    });

    describe("throwOnTransactionFailures", () => {
      describe("edr config", () => {
        it("should validate a valid network config", async () => {
          let validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnTransactionFailures: true }),
          );

          assertValidationErrors(validationErrors, []);

          validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnTransactionFailures: false }),
          );

          assertValidationErrors(validationErrors, []);
        });

        it("should not validate an invalid network config", async () => {
          const validationErrors = await validateNetworkUserConfig(
            edrConfig({ throwOnTransactionFailures: "incorrect" }),
          );

          assertValidationErrors(validationErrors, [
            {
              path: ["networks", "hardhat", "throwOnTransactionFailures"],
              message: "Expected boolean, received string",
            },
          ]);
        });
      });
    });
  });

  describe("ContractDecoder caching", () => {
    it("should create the ContractDecoder only once across multiple EDR connections", async (t) => {
      const spy = t.mock.method(EdrProvider, "createContractDecoder");

      await networkManager.create({
        network: "edrNetwork",
      });

      await networkManager.create({
        network: "edrNetwork",
      });

      assert.equal(
        spy.mock.callCount(),
        1,
        "createContractDecoder should be called exactly once",
      );
    });
  });
});
