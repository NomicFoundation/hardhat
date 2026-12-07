import type { NewToolsTaskActionFunction } from "../../types.js";

import {
  getAbiSelector,
  parseAbiFunctionSignature,
} from "@nomicfoundation/hardhat-utils/abi";

import { parseSignatureArgument } from "./arguments.js";

interface SigActionArguments {
  signature: string;
}

const sigAction: NewToolsTaskActionFunction<SigActionArguments> = async ({
  signature,
}) => {
  const parsed = parseSignatureArgument(
    parseAbiFunctionSignature,
    signature,
    "signature",
  );

  console.log(await getAbiSelector(parsed));
};

export default sigAction;
