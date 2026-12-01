import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchChainIdAction: NewUtilsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  const chainId = await requestQuantity(
    hre,
    { method: "eth_chainId" },
    { readOnly: true },
  );

  console.log(chainId.toString());
};

export default fetchChainIdAction;
