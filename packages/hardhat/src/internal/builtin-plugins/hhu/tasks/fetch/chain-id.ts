import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchChainIdAction: NewUtilsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  console.log(
    await requestQuantity(hre, { method: "eth_chainId" }, { readOnly: true }),
  );
};

export default fetchChainIdAction;
