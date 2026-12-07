import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { styleText } from "node:util";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  assertThrowsHardhatError,
  captureConsole,
  useFixtureProject,
} from "@nomicfoundation/hardhat-test-utils";
import { isCi } from "@nomicfoundation/hardhat-utils/ci";

import { main, parseHatGlobalOptions } from "../../../src/internal/cli/hat.js";
import { resetGlobalHardhatRuntimeEnvironment } from "../../../src/internal/global-hre-instance.js";
import { createHardhatRuntimeEnvironment } from "../../../src/internal/hre-initialization.js";
import { getHardhatVersion } from "../../../src/internal/utils/package.js";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

async function runHat(command: string): Promise<string[]> {
  const lines: string[] = [];

  const cliArguments = command.split(" ").slice(2);

  await main(cliArguments, {
    print: (message) => {
      lines.push(message);
    },
    rethrowErrors: true,
  });

  return lines;
}

describe("hat", () => {
  describe("main", () => {
    describe("--version", () => {
      it("should print the version and instantly return", async () => {
        const lines = await runHat("npx hat --version");

        assert.deepEqual(lines, [await getHardhatVersion()]);
      });

      it("should take precedence over --help", async () => {
        const lines = await runHat("npx hat --version --help");

        assert.deepEqual(lines, [await getHardhatVersion()]);
      });
    });

    describe("global help", () => {
      it("should print the hat global help with un-prefixed tasks", async () => {
        const help = (await runHat("npx hat")).join("");

        const expected = `Hardhat version ${await getHardhatVersion()}

Usage: hat [GLOBAL OPTIONS] <TASK> [SUBTASK] [TASK OPTIONS] [--] [TASK ARGUMENTS]

AVAILABLE TASKS:

  rpc                              Send a JSON-RPC request and print its result as JSON

AVAILABLE SUBTASKS:

  abi encode-args                  ABI-encode values for a signature, without its selector
  abi encode-calldata              ABI-encode a function call: its selector followed by its values
  abi encode-type                  ABI-encode a single value of a given type
  abi sig                          Print the 4-byte selector of a function or error signature
  abi sig-event                    Print the 32-byte topic of an event signature
  constants max-value              Print the maximum value of an integer type
  constants min-value              Print the minimum value of an integer type
  constants zero-address           Print the zero address
  constants zero-hash              Print the zero hash
  convert format-units             Format an integer as a decimal amount with the given number of decimals
  convert from-hex                 Convert a hex value to a decimal integer
  convert from-wei                 Convert an amount of wei to ether, gwei or wei
  convert pad                      Pad a hex string to a given byte length, to the left unless --right is set
  convert parse-units              Parse a decimal amount into an integer with the given number of decimals
  convert to-checksum-address      Convert an address to its EIP-55 checksummed representation
  convert to-hex                   Convert a non-negative integer to hex
  convert to-wei                   Convert an amount of ether, gwei or wei to wei
  fetch balance                    Print the balance of an address, in wei
  fetch block-number               Print the latest block number
  fetch chain-id                   Print the chain ID
  fetch code                       Print the runtime bytecode of an address
  fetch gas-price                  Print the gas price, in wei
  fetch nonce                      Print the nonce of an address
  fetch storage                    Print the 32-byte value of a storage slot
  hash keccak                      Print the keccak256 hash of 0x-hex bytes or a UTF-8 string
  tx call                          Call a contract without sending a transaction and print what it returns, decoded if the signature includes the return types, like "balanceOf(address)(uint256)"
  tx estimate                      Estimate the gas that a transaction would use

GLOBAL OPTIONS:

  --help, -h                       Show this message, or a task's help if its name is provided
  --network                        The network to connect to
  --show-stack-traces              Show stack traces (always enabled on CI servers)
  --version                        Show the version of hat

To get help for a specific task run: npx hat <TASK> [SUBTASK] --help`;

        assert.equal(help, expected);
      });
    });

    describe("task help", () => {
      it("should print the help for an empty task (namespace)", async () => {
        const help = (await runHat("npx hat constants --help")).join("");

        const expected = `${styleText("bold", "Commonly used Ethereum constants")}

Usage: hat [GLOBAL OPTIONS] constants <SUBTASK> [SUBTASK OPTIONS] [--] [SUBTASK POSITIONAL ARGUMENTS]

AVAILABLE SUBTASKS:

  constants max-value         Print the maximum value of an integer type
  constants min-value         Print the minimum value of an integer type
  constants zero-address      Print the zero address
  constants zero-hash         Print the zero hash

GLOBAL OPTIONS:

  --help, -h                  Show this message, or a task's help if its name is provided
  --network                   The network to connect to
  --show-stack-traces         Show stack traces (always enabled on CI servers)
  --version                   Show the version of hat

To get help for a specific task run: npx hat constants <SUBTASK> --help`;

        assert.equal(help, expected);
      });

      it("should print the help for a task with an action", async () => {
        const help = (
          await runHat("npx hat constants zero-address --help")
        ).join("");

        const expected = `${styleText("bold", "Print the zero address")}

Usage: hat [GLOBAL OPTIONS] constants zero-address

GLOBAL OPTIONS:

  --help, -h               Show this message, or a task's help if its name is provided
  --network                The network to connect to
  --show-stack-traces      Show stack traces (always enabled on CI servers)
  --version                Show the version of hat
`;

        assert.equal(help, expected);
      });
    });

    describe("errors", () => {
      it("should throw when the task does not exist", async () => {
        await assertRejectsWithHardhatError(
          () => runHat("npx hat nonExistentTask"),
          HardhatError.ERRORS.CORE.TASK_DEFINITIONS.TASK_NOT_FOUND,
          { task: "nonExistentTask" },
        );
      });

      it("should throw when the subtask does not exist", async () => {
        await assertRejectsWithHardhatError(
          () => runHat("npx hat constants nonExistentSubtask"),
          HardhatError.ERRORS.CORE.TASK_DEFINITIONS.UNRECOGNIZED_SUBTASK,
          { task: "constants", invalidSubtask: "nonExistentSubtask" },
        );
      });

      // hat deliberately exposes a smaller global-option set than the Hardhat
      // CLI, so Hardhat-only options must be rejected rather than silently
      // accepted.
      it("should reject Hardhat-only global options", async () => {
        await assertRejectsWithHardhatError(
          () => runHat("npx hat --config hardhat.config.ts"),
          HardhatError.ERRORS.CORE.ARGUMENTS.UNRECOGNIZED_OPTION,
          { option: "--config" },
        );

        await assertRejectsWithHardhatError(
          () => runHat("npx hat --init"),
          HardhatError.ERRORS.CORE.ARGUMENTS.UNRECOGNIZED_OPTION,
          { option: "--init" },
        );
      });
    });

    // These run a util end-to-end through the `hat` binary (parsing + the fake
    // HRE). They're not per-util tests — util logic is covered by the task-level
    // tests under `test/.../hat/tasks/`. Add a smoke test here only when a util
    // exercises something the `hat` path hasn't before (e.g. the first use of
    // the network); a plain print-only util needs no entry. See the
    // `add-hat-util` skill's Testing section.
    describe("smoke tests", () => {
      const capture = captureConsole();

      it("`constants zero-address` should print the zero address", async () => {
        await runHat("npx hat constants zero-address");

        assert.deepEqual(capture.lines, [ZERO_ADDRESS]);
      });

      it("`convert pad` should pad to the left by default", async () => {
        await runHat("npx hat convert pad --length 8 ff");

        assert.deepEqual(capture.lines, ["0x00000000000000ff"]);
      });

      it("`convert pad --right` should pad to the right", async () => {
        await runHat("npx hat convert pad --length 4 --right 0xff");

        assert.deepEqual(capture.lines, ["0xff000000"]);
      });

      // This util needs a network, which exercises the fake HRE's `network.create`
      // (it lazily loads Hardhat and creates the real HRE). That requires a real
      // project, so we run it from a fixture project.
      describe("`fetch block-number`", () => {
        useFixtureProject("cli/parsing/base-project");

        afterEach(() => {
          // `network.create` creates the global HRE; reset it so it doesn't leak.
          resetGlobalHardhatRuntimeEnvironment();
        });

        it("should print the latest block number", async () => {
          await runHat("npx hat fetch block-number");

          assert.equal(capture.lines.length, 1);
          assert.match(capture.lines[0], /^\d+$/);
        });
      });
    });
  });

  describe("parseHatGlobalOptions", () => {
    it("should set hat's global options", async () => {
      const command = "npx hat --help --version --show-stack-traces";
      const cliArguments = command.split(" ").slice(2);
      const usedCliArguments = new Array(cliArguments.length).fill(false);

      const hatGlobalOptions = await parseHatGlobalOptions(
        cliArguments,
        usedCliArguments,
      );

      assert.deepEqual(usedCliArguments, [true, true, true]);
      assert.deepEqual(hatGlobalOptions, {
        help: true,
        showStackTraces: true,
        version: true,
        network: undefined,
      });
    });

    it("should not set any of hat's global options", async () => {
      const hatGlobalOptions = await parseHatGlobalOptions([], []);

      assert.deepEqual(hatGlobalOptions, {
        help: false,
        showStackTraces: isCi(),
        version: false,
        network: undefined,
      });
    });

    it("should set the network option to the given value", async () => {
      const command = "npx hat --network sepolia";
      const cliArguments = command.split(" ").slice(2);
      const usedCliArguments = new Array(cliArguments.length).fill(false);

      const hatGlobalOptions = await parseHatGlobalOptions(
        cliArguments,
        usedCliArguments,
      );

      assert.deepEqual(usedCliArguments, [true, true]);
      assert.deepEqual(hatGlobalOptions, {
        help: false,
        showStackTraces: isCi(),
        version: false,
        network: "sepolia",
      });
    });
  });

  describe("tools prefix", () => {
    it("should not be used by hat, while Hardhat does not expose the un-prefixed tasks", async () => {
      // hat must NOT understand the Hardhat-style `tools` prefix.
      await assertRejectsWithHardhatError(
        () => runHat("npx hat tools constants zero-address"),
        HardhatError.ERRORS.CORE.TASK_DEFINITIONS.TASK_NOT_FOUND,
        { task: "tools" },
      );

      // Hardhat must NOT understand the hat-style un-prefixed task.
      const hre = await createHardhatRuntimeEnvironment({}, {}, process.cwd());
      assertThrowsHardhatError(
        () => hre.tasks.getTask(["constants", "zero-address"]),
        HardhatError.ERRORS.CORE.TASK_DEFINITIONS.TASK_NOT_FOUND,
        { task: "constants" },
      );
    });
  });
});
