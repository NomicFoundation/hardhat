import type { NumberLike } from "../types.js";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import { toBigInt as toBigIntUtil } from "@nomicfoundation/hardhat-utils/bigint";
import {
  isHexString,
  unpadHexString,
} from "@nomicfoundation/hardhat-utils/hex";

export function toNumber(x: NumberLike): number {
  return Number(toRpcQuantity(x));
}

export async function toBigInt(x: NumberLike): Promise<bigint> {
  return toBigIntUtil(toRpcQuantity(x));
}

export function toRpcQuantity(x: NumberLike): string {
  if (typeof x === "number" || typeof x === "bigint") {
    if (x < 0) {
      throw new HardhatError(
        HardhatError.ERRORS.NETWORK_HELPERS.GENERAL
          .CANNOT_CONVERT_NEGATIVE_NUMBER_TO_RPC_QUANTITY,
        {
          value: x,
        },
      );
    }

    if (typeof x === "bigint" || Number.isInteger(x)) {
      return `0x${x.toString(16)}`;
    }
  } else if (typeof x === "string") {
    if (!x.startsWith("0x")) {
      throw new HardhatError(
        HardhatError.ERRORS.NETWORK_HELPERS.GENERAL
          .ONLY_ALLOW_0X_PREFIXED_STRINGS,
      );
    }
    // A quantity needs at least one digit, unlike arbitrary hex data.
    if (x.length > 2 && isHexString(x)) {
      return unpadHexString(x);
    }
  }

  throw new HardhatError(
    HardhatError.ERRORS.NETWORK_HELPERS.GENERAL.CANNOT_CONVERT_TO_RPC_QUANTITY,
    { value: x },
  );
}
