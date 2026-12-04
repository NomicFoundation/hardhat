import assert from "node:assert/strict";

import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import { isAddress } from "@nomicfoundation/hardhat-utils/eth";
import { deepEqual, isObject } from "@nomicfoundation/hardhat-utils/lang";

// Lowercases address-shaped strings, also the ones nested in arrays and
// structs, so that they can be compared regardless of their checksum: in an
// EIP-55 address, case carries only checksum info.
function lowercaseAddresses(value: unknown): unknown {
  if (isAddress(value)) {
    return value.toLowerCase();
  }

  if (Array.isArray(value)) {
    return value.map(lowercaseAddresses);
  }

  if (isObject(value) && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        lowercaseAddresses(item),
      ]),
    );
  }

  return value;
}

export function anyValue() {
  return true;
}

export async function isArgumentMatch(
  actualArgs: any[],
  expectedArgs: any[],
): Promise<boolean> {
  assert.ok(
    actualArgs.length === expectedArgs.length,
    `${actualArgs.length} arguments emitted, but ${expectedArgs.length} expected`,
  );

  for (let index = 0; index < actualArgs.length; index++) {
    const emittedArg = actualArgs[index];
    const expectedArg = expectedArgs[index];

    if (typeof expectedArg === "function") {
      try {
        if (expectedArg(emittedArg) !== true) {
          return false;
        }
      } catch (e) {
        ensureError(e);
        assert.fail(
          `The predicate of index ${index} threw when called: ${e.message}`,
        );
      }
    } else if (isAddress(emittedArg) && isAddress(expectedArg)) {
      if (emittedArg === expectedArg) {
        continue;
      }

      if (emittedArg.toLowerCase() !== expectedArg.toLowerCase()) {
        return false;
      }
    } else {
      if (
        !(await deepEqual(
          lowercaseAddresses(emittedArg),
          lowercaseAddresses(expectedArg),
        ))
      ) {
        return false;
      }
    }
  }

  return true;
}
