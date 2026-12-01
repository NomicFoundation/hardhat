import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchBlockNumberAction: NewUtilsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  const blockNumber = await requestQuantity(
    hre,
    { method: "eth_blockNumber" },
    { readOnly: true },
  );

  console.log(blockNumber.toString());
};

export default fetchBlockNumberAction;
