---
"hardhat": patch
---

Changed Solidity tests to disable inline configuration and the EIP-712 cheatcodes for the whole run, with a warning, when a selected suite was compiled with a Solidity version older than `0.8.0`.
