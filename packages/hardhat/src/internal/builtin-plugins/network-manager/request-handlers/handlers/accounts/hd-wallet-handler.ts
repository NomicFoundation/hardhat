import type { HttpNetworkHDAccountsConfig } from "../../../../../../types/config.js";
import type { EthereumProvider } from "../../../../../../types/providers.js";

import { derivePrivateKeys } from "../../../accounts/derive-private-keys.js";

import { LocalAccountsHandler } from "./local-accounts.js";

/**
 * A LocalAccountsHandler whose accounts are derived from an HD wallet. The
 * mnemonic and passphrase are only resolved when a request needs the accounts.
 */
export class HDWalletHandler extends LocalAccountsHandler {
  constructor(
    provider: EthereumProvider,
    accountsConfig: HttpNetworkHDAccountsConfig,
  ) {
    super(
      provider,
      async () =>
        await derivePrivateKeys(
          await accountsConfig.mnemonic.get(),
          accountsConfig.path,
          accountsConfig.initialIndex,
          accountsConfig.count,
          await accountsConfig.passphrase.get(),
        ),
    );
  }
}
