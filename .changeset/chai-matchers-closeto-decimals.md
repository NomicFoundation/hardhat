---
"@nomicfoundation/hardhat-ethers-chai-matchers": patch
---

Fixed `closeTo` and `approximately` throwing an error when all their arguments are plain numbers and one of them isn't an integer.
