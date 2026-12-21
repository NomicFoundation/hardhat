import type { HardhatUserConfig } from "hardhat/config";

// Imports the plugin's built JavaScript, as the node fixture does, since
// Node.js can't import its sources. This way, both modes run the same plugin,
// and only the TypeScript mode differs between them.
import HardhatMochaPlugin from "../../../dist/src/index.js";

const config: HardhatUserConfig = {
  plugins: [HardhatMochaPlugin],
  test: {
    mocha: {
      parallel: process.env.HH_MOCHA_PARALLEL === "true",
    },
  },
};

export default config;
