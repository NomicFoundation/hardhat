import type { LocalAccountsHandler } from "./local-accounts.js";
import type { JsonRpcRequest } from "../../../../../../types/providers.js";
import type { RequestHandler } from "../../types.js";

/**
 * Resolves the private keys of a LocalAccountsHandler at the start of an
 * `eth_sendTransaction`, before the gas handlers fetch its fees and gas, and
 * before the LocalAccountsHandler fetches its nonce.
 *
 * Resolving the private keys can prompt the user (e.g. for the keystore
 * password), and those values could be out of date by the time they answer.
 */
export class LocalAccountsPreloadHandler implements RequestHandler {
  readonly #localAccountsHandler: LocalAccountsHandler;

  constructor(localAccountsHandler: LocalAccountsHandler) {
    this.#localAccountsHandler = localAccountsHandler;
  }

  public isSupportedMethod(jsonRpcRequest: JsonRpcRequest): boolean {
    return jsonRpcRequest.method === "eth_sendTransaction";
  }

  public async handle(jsonRpcRequest: JsonRpcRequest): Promise<JsonRpcRequest> {
    if (this.isSupportedMethod(jsonRpcRequest)) {
      await this.#localAccountsHandler.resolvePrivateKeys();
    }

    return jsonRpcRequest;
  }
}
