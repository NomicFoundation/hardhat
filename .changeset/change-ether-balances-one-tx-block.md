---
"@nomicfoundation/hardhat-ethers-chai-matchers": patch
---

Made `changeEtherBalances` fail when the transaction's block contains other transactions, like `changeEtherBalance` and `changeTokenBalance(s)` do, instead of counting their balance changes too.
