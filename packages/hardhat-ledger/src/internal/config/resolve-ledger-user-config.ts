import type { HardhatUserConfig } from "hardhat/config";
import type { HardhatConfig } from "hardhat/types/config";

import { defaultDerivationFunction } from "../default-derivation-function.js";

export function resolveLedgerUserConfig(
  userConfig: HardhatUserConfig,
  resolvedConfig: HardhatConfig,
): HardhatConfig {
  const resolvedConfigCopy = { ...resolvedConfig };

  for (const [networkName, network] of Object.entries(
    resolvedConfigCopy.networks,
  )) {
    const userNetwork = userConfig.networks?.[networkName];

    network.ledgerAccounts = userNetwork?.ledgerAccounts ?? [];
    network.ledgerOptions = {
      derivationFunction:
        userNetwork?.ledgerOptions?.derivationFunction ??
        defaultDerivationFunction,
      useRemoteLedgerServices:
        userNetwork?.ledgerOptions?.useRemoteLedgerServices ?? false,
    };
  }

  return resolvedConfigCopy;
}
