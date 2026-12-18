// Imports Hardhat's built JavaScript, as the node fixture does, since Node.js
// can't import its sources. This way, both modes run the same Hardhat as the
// CLI, and only the TypeScript mode differs between them.
import { task } from "../../../../../dist/src/config.js";

console.log("config imported");

const config: object = {
  tasks: [
    task("js-extension")
      .setAction(() => import("./tasks/js-extension.js"))
      .build(),
  ],
};

export default config;
