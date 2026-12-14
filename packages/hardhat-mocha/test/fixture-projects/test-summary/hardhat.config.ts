import type { HardhatUserConfig } from "hardhat/config";

import HardhatMochaPlugin from "../../../src/index.js";

const config: HardhatUserConfig = {
  plugins: [HardhatMochaPlugin],
  test: {
    mocha: {
      bail: process.env.HH_MOCHA_BAIL === "true",
      failZero: true,
      jobs: 2,
      parallel: process.env.HH_MOCHA_PARALLEL === "true",
    },
  },
};

export default config;
