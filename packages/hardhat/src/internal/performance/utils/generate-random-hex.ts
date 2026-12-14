// NOTE: This module is imported by the CLI's entry point before anything
// else, so it must only import built-in modules and modules with no
// transitive dependencies.

/**
 * Returns `bytes` random bytes as a lowercase hex string, for trace and span
 * ids.
 */
export function generateRandomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  // The global `crypto`, rather than an import of `node:crypto`, keeps this
  // module's imports to a minimum.
  crypto.getRandomValues(buffer);

  let result = "";
  for (const byte of buffer) {
    result += byte.toString(16).padStart(2, "0");
  }

  return result;
}
