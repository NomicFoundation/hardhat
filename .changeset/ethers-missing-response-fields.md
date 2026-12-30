---
"@nomicfoundation/hardhat-ethers": patch
---

Fixed blocks, transactions and receipts missing fields that ethers exposes, like `prevRandao`, `stateRoot`, the transaction `index` and the EIP-4844 fields.
