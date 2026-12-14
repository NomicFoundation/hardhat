import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { argumentTypeToString } from "../src/utils/argumentTypeToString.js";

describe("argumentTypeToString", () => {
  it("should format a standalone bigint", () => {
    assert.equal(argumentTypeToString(100n), "<BigInt 100>");
  });

  it("should format bigints in arrays", () => {
    assert.equal(
      argumentTypeToString([1n, 2n]),
      '[\n  "<BigInt 1>",\n  "<BigInt 2>"\n]',
    );
  });

  it("should format bigints in objects", () => {
    assert.equal(
      argumentTypeToString({ amount: 100n }),
      '{\n  "amount": "<BigInt 100>"\n}',
    );
  });

  it("should format bigints in nested arrays", () => {
    assert.equal(
      argumentTypeToString([[1n], [2n]]),
      '[\n  [\n    "<BigInt 1>"\n  ],\n  [\n    "<BigInt 2>"\n  ]\n]',
    );
  });

  it("should preserve the precision of nested bigints", () => {
    assert.equal(
      argumentTypeToString([9007199254740993n]),
      '[\n  "<BigInt 9007199254740993>"\n]',
    );
  });

  it("should format arrays of numbers as JSON", () => {
    assert.equal(argumentTypeToString([1, 2]), "[\n  1,\n  2\n]");
  });
});
