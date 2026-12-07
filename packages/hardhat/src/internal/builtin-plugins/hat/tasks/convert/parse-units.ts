import type { NewToolsTaskActionFunction } from "../../types.js";

import { parseUnits } from "./units.js";

interface ParseUnitsActionArguments {
  value: string;
  decimals: number;
}

const parseUnitsAction: NewToolsTaskActionFunction<
  ParseUnitsActionArguments
> = async ({ value, decimals }) => {
  console.log(parseUnits(value, decimals).toString());
};

export default parseUnitsAction;
