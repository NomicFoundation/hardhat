import type { NewToolsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchGasPriceAction: NewToolsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  console.log(
    await requestQuantity(hre, { method: "eth_gasPrice" }, { readOnly: true }),
  );
};

export default fetchGasPriceAction;
