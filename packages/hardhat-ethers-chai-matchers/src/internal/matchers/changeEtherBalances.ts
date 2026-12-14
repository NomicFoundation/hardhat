import type { BalanceChangeOptions } from "../utils/balance.js";
import type { HardhatEthers } from "@nomicfoundation/hardhat-ethers/types";
import type { Addressable } from "ethers/address";
import type { TransactionResponse } from "ethers/providers";

import { assert as chaiAssert } from "chai";
import { toBigInt } from "ethers/utils";

import { CHANGE_ETHER_BALANCES_MATCHER } from "../constants.js";
import { getAddressOf } from "../utils/account.js";
import { assertIsNotNull, checkTransactionResponse } from "../utils/asserts.js";
import { getAddresses, getBalances, getL1Fee } from "../utils/balance.js";
import { buildAssert } from "../utils/build-assert.js";
import { ordinal } from "../utils/ordinal.js";
import { preventAsyncMatcherChaining } from "../utils/prevent-chaining.js";

export function supportChangeEtherBalances(
  Assertion: Chai.AssertionStatic,
  chaiUtils: Chai.ChaiUtils,
): void {
  Assertion.addMethod(
    CHANGE_ETHER_BALANCES_MATCHER,
    function (
      this: any,
      ethers: HardhatEthers,
      accounts: Array<Addressable | string>,
      balanceChanges: bigint[] | ((changes: bigint[]) => boolean),
      options?: BalanceChangeOptions,
    ) {
      // capture negated flag before async code executes; see buildAssert's jsdoc
      const negated = this.__flags.negate;

      let subject = this._obj;
      if (typeof subject === "function") {
        subject = subject();
      }

      preventAsyncMatcherChaining(
        this,
        CHANGE_ETHER_BALANCES_MATCHER,
        chaiUtils,
      );

      validateInput(this._obj, accounts, balanceChanges);

      const checkBalanceChanges = ([actualChanges, accountAddresses]: [
        bigint[],
        string[],
      ]) => {
        const assert = buildAssert(negated, checkBalanceChanges);

        if (typeof balanceChanges === "function") {
          assert(
            balanceChanges(actualChanges),
            "Expected the balance changes of the accounts to satisfy the predicate, but they didn't",
            "Expected the balance changes of the accounts to NOT satisfy the predicate, but they did",
          );
        } else {
          assert(
            actualChanges.every(
              (change, ind) => change === toBigInt(balanceChanges[ind]),
            ),
            () => {
              const lines: string[] = [];
              actualChanges.forEach((change: bigint, i) => {
                if (change !== toBigInt(balanceChanges[i])) {
                  lines.push(
                    `Expected the ether balance of ${
                      accountAddresses[i]
                    } (the ${ordinal(
                      i + 1,
                    )} address in the list) to change by ${balanceChanges[
                      i
                    ].toString()} wei, but it changed by ${change.toString()} wei`,
                  );
                }
              });
              return lines.join("\n");
            },
            () => {
              const lines: string[] = [];
              actualChanges.forEach((change: bigint, i) => {
                if (change === toBigInt(balanceChanges[i])) {
                  lines.push(
                    `Expected the ether balance of ${
                      accountAddresses[i]
                    } (the ${ordinal(
                      i + 1,
                    )} address in the list) NOT to change by ${balanceChanges[
                      i
                    ].toString()} wei, but it did`,
                  );
                }
              });
              return lines.join("\n");
            },
          );
        }
      };

      const derivedPromise = Promise.all([
        getBalanceChanges(ethers, subject, accounts, options),
        getAddresses(accounts),
      ]).then(checkBalanceChanges);
      this.then = derivedPromise.then.bind(derivedPromise);
      this.catch = derivedPromise.catch.bind(derivedPromise);
      this.promise = derivedPromise;
      return this;
    },
  );
}

function validateInput(
  obj: any,
  accounts: Array<Addressable | string>,
  balanceChanges: bigint[] | ((changes: bigint[]) => boolean),
) {
  try {
    if (
      Array.isArray(balanceChanges) &&
      accounts.length !== balanceChanges.length
    ) {
      chaiAssert.fail(
        `The number of accounts (${accounts.length}) is different than the number of expected balance changes (${balanceChanges.length})`,
      );
    }
  } catch (e) {
    // if the input validation fails, we discard the subject since it could
    // potentially be a rejected promise
    Promise.resolve(obj).catch(() => {});
    throw e;
  }
}

export async function getBalanceChanges(
  ethers: HardhatEthers,
  transaction: TransactionResponse | Promise<TransactionResponse>,
  accounts: Array<Addressable | string>,
  options?: BalanceChangeOptions,
): Promise<bigint[]> {
  const txResponse = await transaction;

  checkTransactionResponse(txResponse, CHANGE_ETHER_BALANCES_MATCHER);

  const txReceipt = await txResponse.wait();
  assertIsNotNull(
    txReceipt,
    "Transaction's receipt cannot be fetched from the network",
  );
  const txBlockNumber = txReceipt.blockNumber;

  const block = await ethers.provider.getBlock(txReceipt.blockHash, false);

  assertIsNotNull(
    block,
    "The transaction's block cannot be fetched from the network",
  );

  chaiAssert.equal(
    block.transactions.length,
    1,
    "There should be only 1 transaction in the block",
  );

  const balancesAfter = await getBalances(ethers, accounts, txBlockNumber);
  const balancesBefore = await getBalances(ethers, accounts, txBlockNumber - 1);

  const txFees = await getTxFees(ethers, accounts, txResponse, options);

  return balancesAfter.map(
    (balance, ind) => balance + txFees[ind] - balancesBefore[ind],
  );
}

async function getTxFees(
  ethers: HardhatEthers,
  accounts: Array<Addressable | string>,
  txResponse: TransactionResponse,
  options?: BalanceChangeOptions,
): Promise<bigint[]> {
  return await Promise.all(
    accounts.map(async (account) => {
      if (
        options?.includeFee !== true &&
        (await getAddressOf(account)) === txResponse.from
      ) {
        const txReceipt = await txResponse.wait();
        assertIsNotNull(
          txReceipt,
          "Transaction's receipt cannot be fetched from the network",
        );
        const gasPrice = txReceipt.gasPrice ?? txResponse.gasPrice;
        const gasUsed = txReceipt.gasUsed;
        const txFee =
          gasPrice * gasUsed + (await getL1Fee(ethers, txReceipt.hash));

        return txFee;
      }

      return 0n;
    }),
  );
}
