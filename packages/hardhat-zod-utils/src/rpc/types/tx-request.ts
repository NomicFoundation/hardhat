import type { ZodType } from "zod";

import { equalsBytes } from "@nomicfoundation/hardhat-utils/bytes";
import { z } from "zod";

import { rpcAccessList } from "./access-list.js";
import { nullableRpcAddress, rpcAddress } from "./address.js";
import { rpcAuthorizationList } from "./authorization-list.js";
import { rpcData } from "./data.js";
import { rpcHash } from "./hash.js";
import { rpcQuantity } from "./quantity.js";

const optional = <T extends ZodType<any>>(schema: T) => schema.optional();

export interface RpcTransactionRequest {
  from: Uint8Array;
  to?: Uint8Array | null;
  gas?: bigint;
  gasPrice?: bigint;
  value?: bigint;
  nonce?: bigint;
  data?: Uint8Array;
  accessList?: Array<{ address: Uint8Array; storageKeys: Uint8Array[] | null }>;
  chainId?: bigint;
  maxFeePerGas?: bigint;
  maxPriorityFeePerGas?: bigint;
  blobs?: Uint8Array[];
  blobVersionedHashes?: Uint8Array[];
  authorizationList?: Array<{
    chainId: bigint;
    address: Uint8Array;
    nonce: bigint;
    yParity: Uint8Array;
    r: Uint8Array;
    s: Uint8Array;
  }>;
  type?: bigint;
}

export const rpcTransactionRequest: ZodType<RpcTransactionRequest> = z
  .object({
    from: rpcAddress,
    to: optional(nullableRpcAddress),
    gas: optional(rpcQuantity),
    gasPrice: optional(rpcQuantity),
    value: optional(rpcQuantity),
    nonce: optional(rpcQuantity),
    data: optional(rpcData),
    input: rpcData.nullish(),
    accessList: optional(rpcAccessList),
    chainId: optional(rpcQuantity),
    maxFeePerGas: optional(rpcQuantity),
    maxPriorityFeePerGas: optional(rpcQuantity),
    blobs: optional(z.array(rpcData)),
    blobVersionedHashes: optional(z.array(rpcHash)),
    authorizationList: optional(rpcAuthorizationList),
    type: optional(rpcQuantity),
  })
  .refine(
    ({ data, input }) =>
      data === undefined ||
      input === undefined ||
      input === null ||
      equalsBytes(data, input),
    {
      message:
        '"data" and "input" are both set and not equal. Please use only one of them',
      path: ["input"],
    },
  )
  // The JSON-RPC spec calls the calldata `input`, and `data` is its older name
  .transform(({ input, ...request }) => ({
    ...request,
    data: request.data ?? input ?? undefined,
  }));
