import type { HardhatEthers } from "@nomicfoundation/hardhat-ethers/types";
import type { Addressable } from "ethers";

import { toBigInt } from "@nomicfoundation/hardhat-utils/bigint";
import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import { isObject } from "@nomicfoundation/hardhat-utils/lang";
import { assert as chaiAssert } from "chai";

import { getAddressOf } from "./account.js";
import { assertCanBeConvertedToBigint } from "./asserts.js";

export interface BalanceChangeOptions {
  includeFee?: boolean;
}

export function getAddresses(
  accounts: Array<Addressable | string>,
): Promise<string[]> {
  return Promise.all(accounts.map((account) => getAddressOf(account)));
}

export async function getBalances(
  ethers: HardhatEthers,
  accounts: Array<Addressable | string>,
  blockNumber: number,
): Promise<bigint[]> {
  return await Promise.all(
    accounts.map(async (account) => {
      const address = await getAddressOf(account);

      let result;
      try {
        result = await ethers.provider.getBalance(address, blockNumber);
      } catch (cause) {
        try {
          chaiAssert.fail(
            "Failed to get the balance of the account " + address,
          );
        } catch (e) {
          ensureError(e);
          e.cause = cause;

          throw e;
        }
      }

      assertCanBeConvertedToBigint(result);

      return toBigInt(result);
    }),
  );
}

/**
 * OP Stack chains also charge the sender an L1 data fee, which isn't included
 * in `gasUsed * gasPrice`. ethers doesn't parse it, so we read it from the raw
 * receipt.
 */
export async function getL1Fee(
  ethers: HardhatEthers,
  txHash: string,
): Promise<bigint> {
  const receipt: unknown = await ethers.provider.send(
    "eth_getTransactionReceipt",
    [txHash],
  );

  if (
    isObject(receipt) &&
    "l1Fee" in receipt &&
    typeof receipt.l1Fee === "string"
  ) {
    return toBigInt(receipt.l1Fee);
  }

  return 0n;
}
