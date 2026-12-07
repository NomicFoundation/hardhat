import type { NewToolsTaskActionFunction } from "../../types.js";

import { parseAddressArgument } from "../address.js";
import { parseBlockArgument } from "../block.js";
import { requestHex } from "../connection.js";

interface FetchCodeActionArguments {
  address: string;
  block: string;
}

const fetchCodeAction: NewToolsTaskActionFunction<
  FetchCodeActionArguments
> = async ({ address, block }, hre) => {
  const params = [
    await parseAddressArgument(address, "address"),
    parseBlockArgument(block, "block"),
  ];

  const code = await requestHex(
    hre,
    { method: "eth_getCode", params },
    { readOnly: true },
  );

  console.log(code);
};

export default fetchCodeAction;
