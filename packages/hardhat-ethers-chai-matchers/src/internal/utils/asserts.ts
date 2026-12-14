import type { AssertWithSsfi, Ssfi } from "./ssfi.js";
import type { ParamType } from "ethers/abi";
import type { TransactionResponse } from "ethers/providers";

import { ensureError } from "@nomicfoundation/hardhat-utils/error";
import { isObject } from "@nomicfoundation/hardhat-utils/lang";
import { assert as chaiAssert } from "chai";
import { keccak256 } from "ethers/crypto";
import { getBytes, hexlify, isHexString, toUtf8Bytes } from "ethers/utils";

import { ordinal } from "./ordinal.js";

export function assertIsNotNull<T>(
  value: T,
  errorMessage: string,
): asserts value is Exclude<T, null> {
  chaiAssert.notEqual(value, null, errorMessage);
}

export function checkTransactionResponse(
  txResponse: unknown,
  methodName: string,
): asserts txResponse is TransactionResponse {
  if (
    !isObject(txResponse) ||
    !("wait" in txResponse) ||
    typeof txResponse.wait !== "function"
  ) {
    chaiAssert.fail(
      `The subject of "${methodName}" must be a transaction response (or a promise of one)`,
    );
  }
}

export function assertArgsArraysEqual(
  Assertion: Chai.AssertionStatic,
  expectedArgs: any[],
  actualArgs: any[],
  tag: string,
  assertionType: "event" | "error",
  assert: AssertWithSsfi,
  ssfi: Ssfi,
  paramTypes?: readonly ParamType[],
): void {
  try {
    innerAssertArgsArraysEqual(
      Assertion,
      expectedArgs,
      actualArgs,
      assertionType,
      assert,
      ssfi,
      paramTypes,
    );
  } catch (err) {
    ensureError(err);
    err.message = `Error in ${tag}: ${err.message}`;
    throw err;
  }
}

function innerAssertArgsArraysEqual(
  Assertion: Chai.AssertionStatic,
  expectedArgs: any[],
  actualArgs: any[],
  assertionType: "event" | "error",
  assert: AssertWithSsfi,
  ssfi: Ssfi,
  paramTypes?: readonly ParamType[],
) {
  assert(
    actualArgs.length === expectedArgs.length,
    `Expected arguments array to have length ${expectedArgs.length}, but it has ${actualArgs.length}`,
  );
  for (const [index, expectedArg] of expectedArgs.entries()) {
    try {
      innerAssertArgEqual(
        Assertion,
        expectedArg,
        actualArgs[index],
        assertionType,
        assert,
        ssfi,
        paramTypes?.[index],
      );
    } catch (err) {
      ensureError(err);
      err.message = `Error in the ${ordinal(index + 1)} argument assertion: ${
        err.message
      }`;
      throw err;
    }
  }
}

function innerAssertArgEqual(
  Assertion: Chai.AssertionStatic,
  expectedArg: any,
  actualArg: any,
  assertionType: "event" | "error",
  assert: AssertWithSsfi,
  ssfi: Ssfi,
  paramType?: ParamType,
) {
  if (typeof expectedArg === "function") {
    try {
      if (expectedArg(actualArg) === true) return;
    } catch (e) {
      ensureError(e);

      try {
        assert(
          false,
          `The predicate threw when called: ${e.message}`,
          // no need for a negated message, since we disallow mixing .not. with
          // .withArgs
        );
      } catch (assertError) {
        ensureError(assertError);
        assertError.cause = e;
        throw assertError;
      }
    }
    assert(
      false,
      `The predicate did not return true`,
      // no need for a negated message, since we disallow mixing .not. with
      // .withArgs
    );
  } else if (expectedArg instanceof Uint8Array) {
    // Compare it as a hex string, so that indexed bytes are also hashed
    innerAssertArgEqual(
      Assertion,
      hexlify(expectedArg),
      actualArg,
      assertionType,
      assert,
      ssfi,
    );
  } else if (
    expectedArg?.length !== undefined &&
    typeof expectedArg !== "string"
  ) {
    innerAssertArgsArraysEqual(
      Assertion,
      expectedArg,
      actualArg,
      assertionType,
      assert,
      ssfi,
    );
  } else {
    if (actualArg.hash !== undefined && actualArg._isIndexed === true) {
      if (assertionType !== "event") {
        chaiAssert.fail(
          "Should not get an indexed event when the assertion type is not event. Please open an issue about this.",
        );
      }

      new Assertion(actualArg.hash, undefined, ssfi, true).to.not.equal(
        expectedArg,
        "The actual value was an indexed and hashed value of the event argument. The expected value provided to the assertion should be the actual event argument (the pre-image of the hash). You provided the hash itself. Please supply the actual event argument (the pre-image of the hash) instead.",
      );

      // An indexed `string` is logged as the hash of its UTF-8 text, also when
      // the text looks like hex, e.g. "0xdead"
      const expectedArgBytes =
        paramType?.type !== "string" && isHexString(expectedArg)
          ? getBytes(expectedArg)
          : toUtf8Bytes(expectedArg);

      const expectedHash = keccak256(expectedArgBytes);

      new Assertion(actualArg.hash, undefined, ssfi, true).to.equal(
        expectedHash,
        `The actual value was an indexed and hashed value of the event argument. The expected value provided to the assertion was hashed to produce ${expectedHash}. The actual hash and the expected hash ${actualArg.hash} did not match`,
      );
    } else {
      new Assertion(actualArg, undefined, ssfi, true).equal(expectedArg);
    }
  }
}

export function assertCanBeConvertedToBigint(
  value: unknown,
): asserts value is string | number | bigint {
  chaiAssert.ok(
    typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "bigint",
    "value should be of type string, number or bigint",
  );
}
