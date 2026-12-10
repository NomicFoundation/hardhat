import type { DerivationFunction } from "./types.js";

/**
 * The derivation paths tried when the user doesn't configure a
 * `derivationFunction`: `m/44'/60'/0'/0/0`, `m/44'/60'/1'/0/0`, and so on.
 */
export const defaultDerivationFunction: DerivationFunction = (index) =>
  `m/44'/60'/${index}'/0/0`;
