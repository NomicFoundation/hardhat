---
# docs: https://github.com/NomicFoundation/hardhat-website/pull/364
"@nomicfoundation/hardhat-errors": patch
"hardhat": minor
---

Changed the EIP-712 cheatcodes to collect every struct a test source reaches through its imports. Breaking: `test.solidity.eip712Types.include` was removed and now fails validation, so use `exclude` to settle a name clash.
