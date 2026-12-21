import type { HardhatUserConfig } from "hardhat/config";

// Imports the plugin's built JavaScript, as Node.js can't import its sources:
// they import `.ts` files with `.js` paths. The tsx fixture does the same, so
// that both modes run the same plugin.
import hardhatTypechain from "../../../dist/src/index.js";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
  },
  plugins: [hardhatTypechain],
};

export default config;
