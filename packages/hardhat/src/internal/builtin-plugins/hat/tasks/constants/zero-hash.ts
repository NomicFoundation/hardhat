import type { NewToolsTaskActionFunction } from "../../types.js";

const zeroHash =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

const zeroHashAction: NewToolsTaskActionFunction = async () => {
  console.log(zeroHash);
};

export default zeroHashAction;
