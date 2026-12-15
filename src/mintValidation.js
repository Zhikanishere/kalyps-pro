/**
 * Validate only the shape of a Solana-style base58 address.
 * This does not confirm that an address exists or is a token Mint.
 * @param {string} value
 */
export function isMintAddressFormat(value) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
}
