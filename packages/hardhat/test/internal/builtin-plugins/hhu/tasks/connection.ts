import type { NetworkConnection } from "../../../../../src/types/network.js";

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import { assertRejectsWithHardhatError } from "@nomicfoundation/hardhat-test-utils";

import { configVariable } from "../../../../../src/config.js";
import {
  requestHex,
  withConnection,
} from "../../../../../src/internal/builtin-plugins/hhu/tasks/connection.js";
import { ProviderError } from "../../../../../src/internal/builtin-plugins/network-manager/provider-errors.js";
import { JsonRpcServerImplementation } from "../../../../../src/internal/builtin-plugins/node/json-rpc/server.js";
import { createHardhatRuntimeEnvironment } from "../../../../../src/internal/hre-initialization.js";
import { MockEthereumProvider } from "../../../../utils.js";

const FIRST_DEFAULT_ACCOUNT = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

const UNSET_VARIABLE = "HHU_TEST_UNSET_PRIVATE_KEY";

describe("withConnection", () => {
  it("throws network errors as HardhatErrors, with a remote node's revert data", async () => {
    const hre = await createHardhatRuntimeEnvironment({});

    // Like the error the HTTP provider throws for a remote node's revert
    const error = new ProviderError("execution reverted", 3);
    error.data = "0xdeadbeef";

    await assertRejectsWithHardhatError(
      withConnection(hre, async () => {
        throw error;
      }),
      HardhatError.ERRORS.CORE.NETWORK.JSON_RPC_REQUEST_FAILED,
      { code: 3, message: 'execution reverted, data: "0xdeadbeef"' },
    );
  });

  it("keeps an in-process network's accounts when read-only, as they fund its genesis", async () => {
    const hre = await createHardhatRuntimeEnvironment({});

    const balance = await withConnection(
      hre,
      async (connection) =>
        await connection.provider.request({
          method: "eth_getBalance",
          params: [FIRST_DEFAULT_ACCOUNT, "latest"],
        }),
      { readOnly: true },
    );

    // 10000 ETH, the default accounts' genesis balance
    assert.equal(balance, "0x21e19e0c9bab2400000");
  });

  describe("on an http network", () => {
    let server: JsonRpcServerImplementation;
    let url: string;

    before(async () => {
      server = new JsonRpcServerImplementation({
        hostname: "127.0.0.1",
        port: 0,
        provider: new MockEthereumProvider(),
      });

      const { address, port } = await server.listen();
      url = `http://${address}:${port}`;
    });

    after(async () => {
      await server.close();
    });

    // Resolving this account's private key throws, as the variable is unset,
    // like a keystore-backed one would prompt for the password
    async function createHre() {
      return await createHardhatRuntimeEnvironment(
        {
          networks: {
            remote: {
              type: "http",
              url,
              accounts: [configVariable(UNSET_VARIABLE)],
            },
          },
        },
        { network: "remote" },
      );
    }

    // The accounts are only resolved by requests that need them
    const accounts = async (connection: NetworkConnection) =>
      await connection.provider.request({ method: "eth_accounts" });

    it("drops its accounts when read-only, so they are never resolved", async () => {
      const hre = await createHre();

      assert.deepEqual(
        await withConnection(hre, accounts, { readOnly: true }),
        [],
      );
    });

    it("resolves its accounts otherwise", async () => {
      const hre = await createHre();

      await assertRejectsWithHardhatError(
        withConnection(hre, accounts),
        HardhatError.ERRORS.CORE.GENERAL.ENV_VAR_NOT_FOUND,
        { name: UNSET_VARIABLE },
      );
    });
  });
});

describe("requestHex", () => {
  it("throws when the result is not hex", async () => {
    const hre = await createHardhatRuntimeEnvironment({});
    hre.hooks.registerHandlers("network", {
      onRequest: async (_context, _connection, request) => ({
        jsonrpc: "2.0",
        id: request.id,
        result: "0xZZ",
      }),
    });

    await assertRejectsWithHardhatError(
      requestHex(hre, { method: "eth_getCode" }),
      HardhatError.ERRORS.CORE.INTERNAL.ASSERTION_ERROR,
      { message: "eth_getCode should return a hex string" },
    );
  });
});
