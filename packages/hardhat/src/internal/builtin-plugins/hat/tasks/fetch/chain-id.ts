import type { NewToolsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchChainIdAction: NewToolsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  console.log(
    await requestQuantity(hre, { method: "eth_chainId" }, { readOnly: true }),
  );
};

export default fetchChainIdAction;
