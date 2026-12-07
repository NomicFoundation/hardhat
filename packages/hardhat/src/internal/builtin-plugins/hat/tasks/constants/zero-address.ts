import type { NewToolsTaskActionFunction } from "../../types.js";

const zeroAddress = "0x0000000000000000000000000000000000000000";

const zeroAddressAction: NewToolsTaskActionFunction = async () => {
  console.log(zeroAddress);
};

export default zeroAddressAction;
