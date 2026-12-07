import type { CallRequestArguments } from "./request.js";
import type { NewUtilsTaskActionFunction } from "../../types.js";

import { requestQuantity } from "../connection.js";

import { buildCallRequest } from "./request.js";

const txEstimateAction: NewUtilsTaskActionFunction<
  CallRequestArguments
> = async (taskArguments, hre) => {
  const { params } = await buildCallRequest(taskArguments);

  console.log(
    await requestQuantity(
      hre,
      { method: "eth_estimateGas", params },
      // Read-only: the sender is --from, so the network's accounts are never resolved
      { readOnly: true },
    ),
  );
};

export default txEstimateAction;
