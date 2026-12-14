---
"@nomicfoundation/hardhat-ethers-chai-matchers": patch
---

Fixed `changeEtherBalance` and `changeEtherBalances` not excluding the transaction fee from the sender's balance change when the sender address is passed in lowercase.
