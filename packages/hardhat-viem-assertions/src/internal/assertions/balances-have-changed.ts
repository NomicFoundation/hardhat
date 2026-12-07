import type { HardhatViemHelpers } from "@nomicfoundation/hardhat-viem/types";
import type { ChainType } from "hardhat/types/network";
import type { Address, Hash } from "viem";

import assert from "node:assert/strict";

import { isHash } from "@nomicfoundation/hardhat-utils/eth";

export async function balancesHaveChanged<
  ChainTypeT extends ChainType | string = "generic",
>(
  viem: HardhatViemHelpers<ChainTypeT>,
  txHash: Hash | Promise<Hash>,
  changes: Array<{
    address: Address;
    amount: bigint;
  }>,
): Promise<void> {
  const resolvedTxHash = await txHash;

  assert.ok(
    isHash(resolvedTxHash),
    `txHash must be a transaction hash or a promise resolving to one, but got: ${String(resolvedTxHash)}`,
  );

  const publicClient = await viem.getPublicClient();

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: resolvedTxHash,
  });

  // `receipt.from` is returned lowercased by viem, while the user-provided
  // addresses may be checksummed, so we normalize both sides before comparing.
  const senderAddress = receipt.from.toLowerCase();
  const blockNrAfterTx = receipt.blockNumber;

  const beforeBalances = await Promise.all(
    changes.map(({ address }) =>
      publicClient.getBalance({
        address,
        blockNumber: blockNrAfterTx - 1n,
      }),
    ),
  );

  const afterBalances = await Promise.all(
    changes.map(async ({ address }) => {
      let balance = await publicClient.getBalance({
        address,
        blockNumber: blockNrAfterTx,
      });

      if (address.toLowerCase() === senderAddress) {
        const senderGasFee = receipt.effectiveGasPrice * receipt.gasUsed;
        balance = balance + senderGasFee + getL1Fee(receipt);
      }

      return balance;
    }),
  );

  changes.forEach(({ address, amount }, index) => {
    const balanceBefore = beforeBalances[index];
    const balanceAfter = afterBalances[index];

    const actualChange = balanceAfter - balanceBefore;

    assert.equal(
      actualChange,
      amount,
      `For address "${address}", expected balance to change by ${amount} (from ${balanceBefore} to ${balanceBefore + amount}), but got a change of ${actualChange} instead.`,
    );
  });
}

/**
 * OP Stack chains also charge the sender an L1 data fee, which isn't included
 * in `gasUsed * effectiveGasPrice`.
 */
function getL1Fee(receipt: object): bigint {
  if (
    "l1Fee" in receipt &&
    (typeof receipt.l1Fee === "bigint" || typeof receipt.l1Fee === "string")
  ) {
    return BigInt(receipt.l1Fee);
  }

  return 0n;
}
