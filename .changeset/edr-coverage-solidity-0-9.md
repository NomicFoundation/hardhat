---
"hardhat": patch
---

Fixed `test --coverage` failing on projects compiled with Solidity 0.9, as the coverage library's pragma excluded it.
