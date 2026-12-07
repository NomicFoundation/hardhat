import type { ToolsTaskDefinition } from "../types.js";

import { emptyTask } from "../../../core/config.js";

import { abi } from "./abi/index.js";
import { constants } from "./constants/index.js";
import { convert } from "./convert/index.js";
import { fetch } from "./fetch/index.js";
import { hash } from "./hash/index.js";
import { rpc } from "./rpc/index.js";
import { tx } from "./tx/index.js";

export interface GenerateTasksOptions {
  /**
   * Whether to nest every task under a top-level `tools` task. Used by the
   * Hardhat CLI (`hardhat tools constants ...`) but not by the standalone hat
   * binary (`hat constants ...`).
   */
  prefixWithTools: boolean;
}

/**
 * The category builders that contribute the tools tasks. Each one receives the
 * id prefix to nest its tasks under and returns its task definitions. Adding a
 * new category is a single entry here.
 */
const CATEGORIES = [abi, constants, convert, fetch, hash, rpc, tx];

export function generateTasks(
  options: GenerateTasksOptions,
): ToolsTaskDefinition[] {
  const prefix = options.prefixWithTools ? ["tools"] : [];

  return [
    ...(prefix.length > 0
      ? [emptyTask(prefix, "Utilities for common Ethereum tasks").build()]
      : []),
    ...CATEGORIES.flatMap((category) => category(prefix)),
  ];
}
