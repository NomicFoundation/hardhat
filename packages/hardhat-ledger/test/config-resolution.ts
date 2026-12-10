import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createHardhatRuntimeEnvironment } from "hardhat/hre";

import hardhatLedger from "../src/index.js";
import { defaultDerivationFunction } from "../src/internal/default-derivation-function.js";

describe("config resolution", () => {
  it("should resolve ledgerOptions to its defaults when not present", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      plugins: [hardhatLedger],
      networks: {
        "test-network": {
          type: "edr-simulated",
        },
      },
    });

    assert.deepEqual(hre.config.networks["test-network"].ledgerAccounts, []);
    assert.deepEqual(hre.config.networks["test-network"].ledgerOptions, {
      derivationFunction: defaultDerivationFunction,
      useRemoteLedgerServices: false,
    });
  });

  it("should resolve ledgerOptions to its defaults for networks not in the user config", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      plugins: [hardhatLedger],
    });

    for (const network of Object.values(hre.config.networks)) {
      assert.deepEqual(network.ledgerAccounts, []);
      assert.deepEqual(network.ledgerOptions, {
        derivationFunction: defaultDerivationFunction,
        useRemoteLedgerServices: false,
      });
    }
  });

  it("should keep the user provided ledgerOptions", async () => {
    const derivationFunction = (index: number) => `m/44'/60'/0'/0/${index}`;

    const hre = await createHardhatRuntimeEnvironment({
      plugins: [hardhatLedger],
      networks: {
        "test-network": {
          type: "edr-simulated",
          ledgerAccounts: ["0xa809931e3b38059adae9bc5455bc567d0509ab92"],
          ledgerOptions: {
            derivationFunction,
            useRemoteLedgerServices: true,
          },
        },
      },
    });

    assert.deepEqual(hre.config.networks["test-network"].ledgerAccounts, [
      "0xa809931e3b38059adae9bc5455bc567d0509ab92",
    ]);
    assert.deepEqual(hre.config.networks["test-network"].ledgerOptions, {
      derivationFunction,
      useRemoteLedgerServices: true,
    });
  });
});
