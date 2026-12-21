import type { HardhatUserConfig } from "hardhat/config";

// Imports the plugin's built JavaScript, as the node fixture does, since
// Node.js can't import its sources. This way, both modes run the same plugin,
// and only the TypeScript mode differs between them.
import hardhatTypechain from "../../../dist/src/index.js";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
  },
  plugins: [hardhatTypechain],
};

export default config;
