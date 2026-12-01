import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

const fetchGasPriceAction: NewUtilsTaskActionFunction = async (
  _taskArguments,
  hre,
) => {
  const gasPrice = await requestQuantity(
    hre,
    { method: "eth_gasPrice" },
    { readOnly: true },
  );

  console.log(gasPrice.toString());
};

export default fetchGasPriceAction;
