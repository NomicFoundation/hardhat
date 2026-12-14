import HardhatSolidityPlugin from "../../../src/internal/builtin-plugins/solidity-test/index.js";
import { HardhatUserConfig } from "../../../src/types/config.js";

const config: HardhatUserConfig = {
  plugins: [HardhatSolidityPlugin],
  solidity: {
    compilers: [{ version: "0.8.0" }, { version: "0.7.6" }],
  },
};

export default config;
