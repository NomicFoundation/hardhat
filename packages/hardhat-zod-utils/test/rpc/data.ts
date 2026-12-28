import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { assertThrows } from "@nomicfoundation/hardhat-test-utils";

import { rpcData, rpcTransactionRequest } from "../../src/rpc/index.js";

describe("rpcData", () => {
  it("Should parse 0x as empty bytes", function () {
    assert.deepEqual(rpcData.parse("0x"), new Uint8Array());
  });

  it("Should parse a hex string into its bytes", function () {
    assert.deepEqual(rpcData.parse("0x00"), new Uint8Array([0]));
    assert.deepEqual(rpcData.parse("0xabcd"), new Uint8Array([0xab, 0xcd]));
  });
});

describe("rpcTransactionRequest", () => {
  it("Should parse data 0x as empty calldata", function () {
    const request = rpcTransactionRequest.parse({
      from: "0x0000000000000000000000000000000000000001",
      data: "0x",
    });

    assert.deepEqual(request.data, new Uint8Array());
  });

  it("Should parse input as data", function () {
    const request = rpcTransactionRequest.parse({
      from: "0x0000000000000000000000000000000000000001",
      input: "0x1234",
    });

    assert.deepEqual(request.data, new Uint8Array([0x12, 0x34]));
  });

  it("Should accept data and input when they are equal", function () {
    const request = rpcTransactionRequest.parse({
      from: "0x0000000000000000000000000000000000000001",
      data: "0xABCD",
      input: "0xabcd",
    });

    assert.deepEqual(request.data, new Uint8Array([0xab, 0xcd]));
  });

  it("Should treat a null input as unset", function () {
    const request = rpcTransactionRequest.parse({
      from: "0x0000000000000000000000000000000000000001",
      data: "0x1234",
      input: null,
    });

    assert.deepEqual(request.data, new Uint8Array([0x12, 0x34]));
  });

  it("Should reject data and input when they differ", function () {
    assertThrows(
      () =>
        rpcTransactionRequest.parse({
          from: "0x0000000000000000000000000000000000000001",
          data: "0x",
          input: "0x1234",
        }),
      (error) => error.message.includes("are both set and not equal"),
    );
  });
});
