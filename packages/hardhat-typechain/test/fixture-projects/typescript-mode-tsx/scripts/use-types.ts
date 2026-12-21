import { A__factory, factories } from "../types/ethers-contracts/index.js";

// Calls the generated factories, which need their imports at runtime
const getMessage = A__factory.createInterface().getFunction("getMessage");
const totalSupply =
  factories.tokens.Token__factory.createInterface().getFunction("totalSupply");

console.log(`functions: ${getMessage?.name} ${totalSupply?.name}`);
