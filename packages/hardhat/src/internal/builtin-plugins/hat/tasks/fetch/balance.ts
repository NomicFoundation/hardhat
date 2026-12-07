import type { NewToolsTaskActionFunction } from "../../types.js";

import { parseAddressArgument } from "../address.js";
import { parseBlockArgument } from "../block.js";
import { requestQuantity } from "../connection.js";

interface FetchBalanceActionArguments {
  address: string;
  block: string;
}

const fetchBalanceAction: NewToolsTaskActionFunction<
  FetchBalanceActionArguments
> = async ({ address, block }, hre) => {
  const params = [
    await parseAddressArgument(address, "address"),
    parseBlockArgument(block, "block"),
  ];

  console.log(
    await requestQuantity(
      hre,
      { method: "eth_getBalance", params },
      { readOnly: true },
    ),
  );
};

export default fetchBalanceAction;
