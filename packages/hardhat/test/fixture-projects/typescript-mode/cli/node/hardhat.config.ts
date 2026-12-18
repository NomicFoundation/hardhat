// Imports Hardhat's built JavaScript, as Node.js can't import its sources:
// they import `.ts` files with `.js` paths and use enums. The tsx fixture does
// the same, so that both modes run the same Hardhat as the CLI.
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
