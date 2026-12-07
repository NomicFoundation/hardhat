import type { NetworkConnection } from "../../../../types/network.js";
import type { ToolsHardhatRuntimeEnvironment } from "../types.js";
import type { PrefixedHexString } from "@nomicfoundation/hardhat-utils/hex";

import {
  HardhatError,
  assertHardhatInvariant,
} from "@nomicfoundation/hardhat-errors";
import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import {
  hexStringToBigInt,
  isHexString,
  isPrefixedHexString,
} from "@nomicfoundation/hardhat-utils/hex";

import { ProviderError } from "../../network-manager/provider-errors.js";

/**
 * Creates a connection to the selected network, runs `fn` with it, and closes
 * it afterwards, even if `fn` throws.
 *
 * A read-only connection to an http network drops its accounts, so they are
 * never resolved: a keystore-backed private key would prompt for the password.
 * An in-process network keeps them, as they fund the default accounts.
 */
export async function withConnection<T>(
  hre: ToolsHardhatRuntimeEnvironment,
  fn: (connection: NetworkConnection) => Promise<T>,
  { readOnly = false }: { readOnly?: boolean } = {},
): Promise<T> {
  const connection = readOnly
    ? await createReadOnlyConnection(hre)
    : await hre.network.create();

  try {
    return await fn(connection);
  } catch (error) {
    ensureError(error);

    // Errors with a numeric code, like an unknown method, a revert or a rejected
    // API key, are the network's answer to the request, not a Hardhat bug.
    if (!("code" in error) || typeof error.code !== "number") {
      throw error;
    }

    // Remote nodes return a revert's data apart from its message. EDR throws
    // reverts as SolidityErrors instead, whose message already decodes it.
    const data =
      ProviderError.isProviderError(error) && typeof error.data === "string"
        ? `, data: "${error.data}"`
        : "";

    throw new HardhatError(
      HardhatError.ERRORS.CORE.NETWORK.JSON_RPC_REQUEST_FAILED,
      { code: error.code, message: `${error.message}${data}` },
      error,
    );
  } finally {
    await connection.close();
  }
}

async function createReadOnlyConnection(
  hre: ToolsHardhatRuntimeEnvironment,
): Promise<NetworkConnection> {
  // We drop accounts for http networks to avoid triggering keystore prompts.
  const connection = await hre.network.create({ override: { accounts: [] } });

  if (connection.networkConfig.type === "http") {
    return connection;
  }

  // Within hat we don't know the type without creating it, if it is
  // an EDR connection, we recreate with the full set of accounts
  // to allow default eth values to be set.
  await connection.close();

  return await hre.network.create();
}

/**
 * Sends a request whose result is 0x-prefixed hex, and returns it. `options`
 * are `withConnection`'s.
 */
export async function requestHex(
  hre: ToolsHardhatRuntimeEnvironment,
  { method, params }: { method: string; params?: unknown[] },
  options: { readOnly?: boolean } = {},
): Promise<PrefixedHexString> {
  const result = await withConnection(
    hre,
    async (connection) => await connection.provider.request({ method, params }),
    options,
  );

  assertHardhatInvariant(
    typeof result === "string" &&
      isPrefixedHexString(result) &&
      isHexString(result),
    `${method} should return a hex string`,
  );

  return result;
}

/**
 * Sends a request whose result is a hex quantity, and returns it as a decimal
 * string. `options` are `withConnection`'s.
 */
export async function requestQuantity(
  hre: ToolsHardhatRuntimeEnvironment,
  request: { method: string; params?: unknown[] },
  options: { readOnly?: boolean } = {},
): Promise<string> {
  return hexStringToBigInt(await requestHex(hre, request, options)).toString();
}
