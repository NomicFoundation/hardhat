import type { HttpNetworkHDAccountsUserConfig } from "../../../../../src/types/config.js";
import type { HookContext } from "../../../../../src/types/hooks.js";
import type {
  ChainType,
  NetworkConnection,
} from "../../../../../src/types/network.js";
import type {
  JsonRpcRequest,
  JsonRpcResponse,
} from "../../../../../src/types/providers.js";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  createTestEnvManager,
} from "@nomicfoundation/hardhat-test-utils";
import {
  hexStringToBytes,
  numberToHexString,
} from "@nomicfoundation/hardhat-utils/hex";

import { configVariable } from "../../../../../src/config.js";
import { getJsonRpcRequest } from "../../../../../src/internal/builtin-plugins/network-manager/json-rpc.js";

import { createMockedNetworkHre } from "./hooks-mock.js";

// Test that the request and its additional sub-request (when present)
// are correctly modified in the "onRequest" hook handler.
// These tests simulate a real scenario where the user calls "await connection.provider.request(jsonRpcRequest)".
describe("request-handlers - e2e", () => {
  it("should successfully executes all the handlers that set fixed values", async () => {
    // should use the handlers in this order: ChainIdValidatorHandler, FixedGasHandler, FixedGasPriceHandler, FixedSenderHandler

    const FIXED_GAS_LIMIT = 1231n;
    const FIXED_GAS_PRICE = 1232n;

    const hre = await createMockedNetworkHre(
      {
        networks: {
          localhost: {
            type: "http",
            url: "http://localhost:8545",
            chainId: 1,
            gas: FIXED_GAS_LIMIT,
            gasPrice: FIXED_GAS_PRICE,
            from: "0x2a97a65d5673a2c61e95ce33cecadf24f654f96d",
          },
        },
      },
      // List of methods that the handlers will call; we mock the responses
      {
        eth_chainId: "0x1",
      },
    );

    const connection = await hre.network.create({ network: "localhost" });

    const res = await connection.provider.request({
      method: "eth_sendTransaction",
      params: [
        {
          to: "0x0000000000000000000000000000000000000012",
        },
      ],
    });

    assert.ok(Array.isArray(res), "res should be an array");

    // gas
    assert.equal(res[0].gas, numberToHexString(FIXED_GAS_LIMIT));
    // gasPrice
    assert.equal(res[0].gasPrice, numberToHexString(FIXED_GAS_PRICE));
    // sender
    assert.equal(res[0].from, "0x2a97a65d5673a2c61e95ce33cecadf24f654f96d");
  });

  it("should successfully executes all the handlers that set automatic values", async () => {
    // should use the handlers in this order: ChainIdValidatorHandler, AutomaticGasHandler, AutomaticGasPriceHandler, AutomaticSenderHandler

    const MOCKED_GAS_LIMIT = 21000;
    const GAS_MULTIPLIER = 1.337;
    const LATEST_BASE_FEE_IN_MOCKED_PROVIDER = 80;

    const hre = await createMockedNetworkHre(
      {
        networks: {
          localhost: {
            type: "http",
            url: "http://localhost:8545",
            chainId: 1,
            gas: "auto",
            gasMultiplier: GAS_MULTIPLIER,
          },
        },
      },
      {
        // List of methods that the handlers will call; we mock the responses
        eth_chainId: "0x1",
        eth_getBlockByNumber: {
          baseFeePerGas: "0x1",
          gasLimit: numberToHexString(MOCKED_GAS_LIMIT * 1000),
        },
        eth_estimateGas: numberToHexString(MOCKED_GAS_LIMIT),
        eth_feeHistory: {
          baseFeePerGas: [
            numberToHexString(LATEST_BASE_FEE_IN_MOCKED_PROVIDER),
            numberToHexString(
              Math.floor((LATEST_BASE_FEE_IN_MOCKED_PROVIDER * 9) / 8),
            ),
          ],
          reward: [["0x4"]],
        },
        eth_accounts: ["0x123006d4548a3ac17d72b372ae1e416bf65b8eaf"],
      },
    );

    const connection = await hre.network.create({ network: "localhost" });

    const res = await connection.provider.request({
      method: "eth_sendTransaction",
      params: [
        {
          to: "0x0000000000000000000000000000000000000012",
        },
      ],
    });

    assert.ok(Array.isArray(res), "res should be an array");

    // gas
    assert.equal(
      res[0].gas,
      numberToHexString(Math.floor(MOCKED_GAS_LIMIT * GAS_MULTIPLIER)),
    );
    // gas price
    assert.equal(res[0].maxPriorityFeePerGas, "0x4");
    // sender
    assert.equal(res[0].from, "0x123006d4548a3ac17d72b372ae1e416bf65b8eaf");
  });

  describe("local account and HD account", () => {
    it("should successfully executes all the handlers that set automatic values using the local account", async () => {
      // should use the handlers in this order: ChainIdValidatorHandler, AutomaticGasHandler, AutomaticGasPriceHandler, LocalAccountsHandler

      const MOCKED_GAS_LIMIT = 21000;
      const GAS_MULTIPLIER = 1.337;
      const LATEST_BASE_FEE_IN_MOCKED_PROVIDER = 80;
      const accounts = [
        "0xd78629ec714c4c72e04e294bb21615ddcb4d15dbb63db0bd84a8e084c7134c13",
      ];

      const hre = await createMockedNetworkHre(
        {
          networks: {
            localhost: {
              type: "http",
              url: "http://localhost:8545",
              chainId: 1,
              gas: "auto",
              gasMultiplier: GAS_MULTIPLIER,
              accounts,
            },
          },
        },
        {
          // List of methods that the handlers will call; we mock the responses
          eth_chainId: "0x1",
          eth_getBlockByNumber: {
            baseFeePerGas: "0x1",
            gasLimit: numberToHexString(MOCKED_GAS_LIMIT * 1000),
          },
          eth_estimateGas: numberToHexString(MOCKED_GAS_LIMIT),
          eth_feeHistory: {
            baseFeePerGas: [
              numberToHexString(LATEST_BASE_FEE_IN_MOCKED_PROVIDER),
              numberToHexString(
                Math.floor((LATEST_BASE_FEE_IN_MOCKED_PROVIDER * 9) / 8),
              ),
            ],
            reward: [["0x4"]],
          },
          eth_getTransactionCount: numberToHexString(0x8),
        },
      );

      const connection = await hre.network.create({
        network: "localhost",
      });

      const tx = {
        from: "0x4F3e91d2CaCd82FffD1f33A0d26d4078401986e9",
        to: "0x4F3e91d2CaCd82FffD1f33A0d26d4078401986e9",
      };

      const jsonRpcRequest = getJsonRpcRequest(1, "eth_sendTransaction", [tx]);

      const res = await connection.provider.request(jsonRpcRequest);

      assert.ok(Array.isArray(res), "params should be an array");

      const rawTransaction = hexStringToBytes(res[0]);

      // The tx type is encoded in the first byte, and it must be the EIP-1559 one
      assert.equal(rawTransaction[0], 2);
    });

    it("should successfully executes all the handlers that set automatic values using the HD account", async () => {
      // should use the handlers in this order: ChainIdValidatorHandler, AutomaticGasHandler, AutomaticGasPriceHandler, HDAccountsHandler

      const MOCKED_GAS_LIMIT = 21000;
      const GAS_MULTIPLIER = 1.337;
      const LATEST_BASE_FEE_IN_MOCKED_PROVIDER = 80;
      const HD_ACCOUNT: HttpNetworkHDAccountsUserConfig = {
        mnemonic:
          "couch hunt wisdom giant regret supreme issue sing enroll ankle type husband",
        path: "m/44'/60'/0'/0/",
        initialIndex: 0,
        count: 2,
        passphrase: "",
      };

      const hre = await createMockedNetworkHre(
        {
          networks: {
            localhost: {
              type: "http",
              url: "http://localhost:8545",
              chainId: 1,
              gas: "auto",
              gasMultiplier: GAS_MULTIPLIER,
              accounts: HD_ACCOUNT,
            },
          },
        },
        {
          // List of methods that the handlers will call; we mock the responses
          eth_chainId: "0x1",
          eth_getBlockByNumber: {
            baseFeePerGas: "0x1",
            gasLimit: numberToHexString(MOCKED_GAS_LIMIT * 1000),
          },
          eth_estimateGas: numberToHexString(MOCKED_GAS_LIMIT),
          eth_feeHistory: {
            baseFeePerGas: [
              numberToHexString(LATEST_BASE_FEE_IN_MOCKED_PROVIDER),
              numberToHexString(
                Math.floor((LATEST_BASE_FEE_IN_MOCKED_PROVIDER * 9) / 8),
              ),
            ],
            reward: [["0x4"]],
          },
          eth_getTransactionCount: numberToHexString(0x8),
        },
      );

      const connection = await hre.network.create({
        network: "localhost",
      });

      const tx = {
        from: "0x4F3e91d2CaCd82FffD1f33A0d26d4078401986e9",
        to: "0x4F3e91d2CaCd82FffD1f33A0d26d4078401986e9",
      };

      const jsonRpcRequest = getJsonRpcRequest(1, "eth_sendTransaction", [tx]);

      const res = await connection.provider.request(jsonRpcRequest);

      assert.ok(Array.isArray(res), "params should be an array");

      const rawTransaction = hexStringToBytes(res[0]);

      // The tx type is encoded in the first byte, and it must be the EIP-1559 one
      assert.equal(rawTransaction[0], 2);
    });

    describe("local accounts from configuration variables", () => {
      const { setEnvVar } = createTestEnvManager();

      it("should throw if a private key isn't 32 bytes long", async () => {
        setEnvVar("SHORT_PRIVATE_KEY", "0x1234");

        const hre = await createMockedNetworkHre({
          networks: {
            localhost: {
              type: "http",
              url: "http://localhost:8545",
              accounts: [configVariable("SHORT_PRIVATE_KEY")],
            },
          },
        });

        const connection = await hre.network.create({
          network: "localhost",
        });

        await assertRejectsWithHardhatError(
          connection.provider.request({ method: "eth_accounts" }),
          HardhatError.ERRORS.CORE.GENERAL.INVALID_CONFIG_VARIABLE_PRIVATE_KEY,
          { configVariable: `the configuration variable "SHORT_PRIVATE_KEY"` },
        );
      });

      it("should only resolve the private keys when a request needs the accounts", async () => {
        const hre = await createMockedNetworkHre(
          {
            networks: {
              localhost: {
                type: "http",
                url: "http://localhost:8545",
                accounts: [configVariable("LAZY_PRIVATE_KEY")],
              },
            },
          },
          { eth_blockNumber: "0x1" },
        );

        const fetchedVariables: string[] = [];
        hre.hooks.registerHandlers("configurationVariables", {
          fetchValue: async (_context, variable, _next) => {
            fetchedVariables.push(variable.name);
            return "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
          },
        });

        const connection = await hre.network.create({
          network: "localhost",
        });

        await connection.provider.request({ method: "eth_blockNumber" });

        assert.deepEqual(fetchedVariables, []);

        const accounts = await connection.provider.request({
          method: "eth_accounts",
        });

        assert.deepEqual(fetchedVariables, ["LAZY_PRIVATE_KEY"]);
        assert.deepEqual(accounts, [
          "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
        ]);
      });

      it("should only resolve the mnemonic and passphrase when a request needs the accounts", async () => {
        const hre = await createMockedNetworkHre(
          {
            networks: {
              localhost: {
                type: "http",
                url: "http://localhost:8545",
                accounts: {
                  mnemonic: configVariable("LAZY_MNEMONIC"),
                  passphrase: configVariable("LAZY_PASSPHRASE"),
                },
              },
            },
          },
          { eth_blockNumber: "0x1" },
        );

        const fetchedVariables: string[] = [];
        hre.hooks.registerHandlers("configurationVariables", {
          fetchValue: async (_context, variable, _next) => {
            fetchedVariables.push(variable.name);
            return variable.name === "LAZY_MNEMONIC"
              ? "couch hunt wisdom giant regret supreme issue sing enroll ankle type husband"
              : "this is a secret";
          },
        });

        const connection = await hre.network.create({
          network: "localhost",
        });

        await connection.provider.request({ method: "eth_blockNumber" });

        assert.deepEqual(fetchedVariables, []);

        const accounts = await connection.provider.request({
          method: "eth_accounts",
        });

        assert.deepEqual(fetchedVariables, [
          "LAZY_MNEMONIC",
          "LAZY_PASSPHRASE",
        ]);
        assert.ok(Array.isArray(accounts), "accounts should be an array");
        assert.equal(accounts[0], "0x6955b833d195e49c07fc56fbf0ec387325facb87");
      });

      for (const method of ["eth_call", "eth_estimateGas"]) {
        it(`should only resolve the private keys for ${method} if it has no from, to use the first account as its sender`, async () => {
          const hre = await createMockedNetworkHre({
            networks: {
              localhost: {
                type: "http",
                url: "http://localhost:8545",
                accounts: [configVariable("LAZY_PRIVATE_KEY")],
              },
            },
          });

          const fetchedVariables: string[] = [];
          hre.hooks.registerHandlers("configurationVariables", {
            fetchValue: async (_context, variable, _next) => {
              fetchedVariables.push(variable.name);
              return "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
            },
          });

          const connection = await hre.network.create({
            network: "localhost",
          });

          const account = "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";
          const to = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";

          await connection.provider.request({
            method,
            params: [{ from: account, to }],
          });

          assert.deepEqual(fetchedVariables, []);

          // The mocked node returns the params it receives
          const params = await connection.provider.request({
            method,
            params: [{ to }],
          });

          assert.deepEqual(fetchedVariables, ["LAZY_PRIVATE_KEY"]);
          assert.deepEqual(params, [{ to, from: account }]);
        });
      }

      it("should resolve the private keys before fetching the fees, gas and nonce of a transaction", async () => {
        const hre = await createMockedNetworkHre(
          {
            networks: {
              localhost: {
                type: "http",
                url: "http://localhost:8545",
                accounts: [configVariable("LAZY_PRIVATE_KEY")],
              },
            },
          },
          {
            eth_chainId: "0x1",
            eth_getBlockByNumber: {
              baseFeePerGas: "0x1",
              gasLimit: numberToHexString(30_000_000),
            },
            eth_estimateGas: numberToHexString(21_000),
            eth_feeHistory: {
              baseFeePerGas: ["0x1", "0x1"],
              reward: [["0x1"]],
            },
            eth_getTransactionCount: "0x0",
          },
        );

        const events: string[] = [];
        hre.hooks.registerHandlers("configurationVariables", {
          fetchValue: async (_context, variable, _next) => {
            events.push(`fetchValue ${variable.name}`);
            return "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
          },
        });

        // Registered last, so it runs first, and also sees the requests that
        // the handlers send to the node
        hre.hooks.registerHandlers("network", {
          onRequest: async <ChainTypeT extends ChainType | string>(
            context: HookContext,
            networkConnection: NetworkConnection<ChainTypeT>,
            jsonRpcRequest: JsonRpcRequest,
            next: (
              nextContext: HookContext,
              nextNetworkConnection: NetworkConnection<ChainTypeT>,
              nextJsonRpcRequest: JsonRpcRequest,
            ) => Promise<JsonRpcResponse>,
          ) => {
            events.push(jsonRpcRequest.method);
            return await next(context, networkConnection, jsonRpcRequest);
          },
        });

        const connection = await hre.network.create({
          network: "localhost",
        });

        await connection.provider.request({
          method: "eth_sendTransaction",
          params: [
            {
              from: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
              to: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
            },
          ],
        });

        assert.deepEqual(events, [
          "eth_sendTransaction",
          "fetchValue LAZY_PRIVATE_KEY",
          "eth_getBlockByNumber",
          "eth_feeHistory",
          "eth_estimateGas",
          "eth_getTransactionCount",
          "eth_chainId",
        ]);
      });
    });
  });
});
