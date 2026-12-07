import type { ToolsTaskDefinition } from "../../types.js";

import { ArgumentType } from "../../../../../types/arguments.js";
import { emptyTask, task } from "../../../../core/config.js";
import { BLOCK_OPTION } from "../block-option.js";
import { buildToolsTask } from "../tools-task.js";

export function fetch(prefix: string[]): ToolsTaskDefinition[] {
  const fetchTask = emptyTask(
    [...prefix, "fetch"],
    "Fetch on-chain data",
  ).build();

  const balanceTask = buildToolsTask(
    task(
      [...prefix, "fetch", "balance"],
      "Print the balance of an address, in wei",
    )
      .addPositionalArgument({
        name: "address",
        description: "The address to check",
      })
      .addOption(BLOCK_OPTION),
    async () => await import("./balance.js"),
  );

  const blockNumberTask = buildToolsTask(
    task([...prefix, "fetch", "block-number"], "Print the latest block number"),
    async () => await import("./block-number.js"),
  );

  const chainIdTask = buildToolsTask(
    task([...prefix, "fetch", "chain-id"], "Print the chain ID"),
    async () => await import("./chain-id.js"),
  );

  const codeTask = buildToolsTask(
    task(
      [...prefix, "fetch", "code"],
      "Print the runtime bytecode of an address",
    )
      .addPositionalArgument({
        name: "address",
        description: "The address to check",
      })
      .addOption(BLOCK_OPTION),
    async () => await import("./code.js"),
  );

  const gasPriceTask = buildToolsTask(
    task([...prefix, "fetch", "gas-price"], "Print the gas price, in wei"),
    async () => await import("./gas-price.js"),
  );

  const nonceTask = buildToolsTask(
    task([...prefix, "fetch", "nonce"], "Print the nonce of an address")
      .addPositionalArgument({
        name: "address",
        description: "The address to check",
      })
      .addOption(BLOCK_OPTION),
    async () => await import("./nonce.js"),
  );

  const storageTask = buildToolsTask(
    task(
      [...prefix, "fetch", "storage"],
      "Print the 32-byte value of a storage slot",
    )
      .addPositionalArgument({
        name: "address",
        description: "The address to check",
      })
      .addPositionalArgument({
        name: "slot",
        description: "The storage slot, in decimal or 0x-hex",
        type: ArgumentType.BIGINT,
      })
      .addOption(BLOCK_OPTION),
    async () => await import("./storage.js"),
  );

  return [
    fetchTask,
    balanceTask,
    blockNumberTask,
    chainIdTask,
    codeTask,
    gasPriceTask,
    nonceTask,
    storageTask,
  ];
}
