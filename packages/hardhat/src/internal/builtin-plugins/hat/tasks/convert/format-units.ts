import type { NewToolsTaskActionFunction } from "../../types.js";

import { formatUnits } from "./units.js";

interface FormatUnitsActionArguments {
  value: bigint;
  decimals: number;
}

const formatUnitsAction: NewToolsTaskActionFunction<
  FormatUnitsActionArguments
> = async ({ value, decimals }) => {
  console.log(formatUnits(value, decimals));
};

export default formatUnitsAction;
