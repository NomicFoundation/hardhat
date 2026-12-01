import type { CallRequestArguments } from "./request.js";
import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

import { buildCallRequest } from "./request.js";

const txEstimateAction: NewUtilsTaskActionFunction<
  CallRequestArguments
> = async (taskArguments, hre) => {
  const { params } = await buildCallRequest(taskArguments);

  const gas = await requestQuantity(hre, { method: "eth_estimateGas", params });

  console.log(gas.toString());
};

export default txEstimateAction;
