/**
 * Returns `bytes` random bytes as a lowercase hex string, for trace and span
 * ids.
 */
export function generateRandomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);

  let result = "";
  for (const byte of buffer) {
    result += byte.toString(16).padStart(2, "0");
  }

  return result;
}
