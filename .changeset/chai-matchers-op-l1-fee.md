---
"@nomicfoundation/hardhat-ethers-chai-matchers": patch
---

Fixed `changeEtherBalance` and `changeEtherBalances` not adding the L1 data fee back to the sender's balance on OP chains.
