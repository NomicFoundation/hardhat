---
"@nomicfoundation/hardhat-zod-utils": patch
---

Fixed the `input` field of `eth_sendTransaction` being ignored when signing with local accounts or a Ledger, which sent the transaction without its calldata.
