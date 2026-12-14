import type { HardhatEthers } from "@nomicfoundation/hardhat-ethers/types";
import type { Addressable } from "ethers/address";
import type { TransactionResponse } from "ethers/providers";
import type { BigNumberish } from "ethers/utils";

import { assert as chaiAssert } from "chai";
import { toBigInt } from "ethers/utils";

import { CHANGE_ETHER_BALANCE_MATCHER } from "../constants.js";
import { getAddressOf } from "../utils/account.js";
import { assertIsNotNull, checkTransactionResponse } from "../utils/asserts.js";
import {
  getBalances,
  getL1Fee,
  type BalanceChangeOptions,
} from "../utils/balance.js";
import { buildAssert } from "../utils/build-assert.js";
import { preventAsyncMatcherChaining } from "../utils/prevent-chaining.js";

export function supportChangeEtherBalance(
  Assertion: Chai.AssertionStatic,
  chaiUtils: Chai.ChaiUtils,
): void {
  Assertion.addMethod(
    CHANGE_ETHER_BALANCE_MATCHER,
    function (
      this: any,
      ethers: HardhatEthers,
      account: Addressable | string,
      balanceChange: BigNumberish | ((change: bigint) => boolean),
      options?: BalanceChangeOptions,
    ) {
      // capture negated flag before async code executes; see buildAssert's jsdoc
      const negated = this.__flags.negate;
      const subject = this._obj;

      preventAsyncMatcherChaining(
        this,
        CHANGE_ETHER_BALANCE_MATCHER,
        chaiUtils,
      );

      const checkBalanceChange = ([actualChange, address]: [
        bigint,
        string,
      ]) => {
        const assert = buildAssert(negated, checkBalanceChange);

        if (typeof balanceChange === "function") {
          assert(
            balanceChange(actualChange),
            `Expected the ether balance change of "${address}" to satisfy the predicate, but it didn't (balance change: ${actualChange.toString()} wei)`,
            `Expected the ether balance change of "${address}" to NOT satisfy the predicate, but it did (balance change: ${actualChange.toString()} wei)`,
          );
        } else {
          const expectedChange = toBigInt(balanceChange);
          assert(
            actualChange === expectedChange,
            `Expected the ether balance of "${address}" to change by ${balanceChange.toString()} wei, but it changed by ${actualChange.toString()} wei`,
            `Expected the ether balance of "${address}" NOT to change by ${balanceChange.toString()} wei, but it did`,
          );
        }
      };

      const derivedPromise = Promise.all([
        getBalanceChange(ethers, subject, account, options),
        getAddressOf(account),
      ]).then(checkBalanceChange);
      this.then = derivedPromise.then.bind(derivedPromise);
      this.catch = derivedPromise.catch.bind(derivedPromise);
      this.promise = derivedPromise;
      return this;
    },
  );
}

export async function getBalanceChange(
  ethers: HardhatEthers,
  transaction:
    | TransactionResponse
    | Promise<TransactionResponse>
    | (() => Promise<TransactionResponse> | TransactionResponse),
  account: Addressable | string,
  options?: BalanceChangeOptions,
): Promise<bigint> {
  let txResponse: TransactionResponse;

  if (typeof transaction === "function") {
    txResponse = await transaction();
  } else {
    txResponse = await transaction;
  }

  checkTransactionResponse(txResponse, CHANGE_ETHER_BALANCE_MATCHER);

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

  const address = await getAddressOf(account);

  const [balanceAfter] = await getBalances(ethers, [account], txBlockNumber);
  const [balanceBefore] = await getBalances(
    ethers,
    [account],
    txBlockNumber - 1,
  );

  // `txResponse.from` is checksummed, while a user-provided address may be
  // lowercase, so both sides are normalized before comparing.
  if (
    options?.includeFee !== true &&
    address.toLowerCase() === txResponse.from.toLowerCase()
  ) {
    const gasPrice = txReceipt.gasPrice;
    const gasUsed = txReceipt.gasUsed;
    const txFee = gasPrice * gasUsed + (await getL1Fee(ethers, txReceipt.hash));

    return balanceAfter + txFee - balanceBefore;
  } else {
    return balanceAfter - balanceBefore;
  }
}
