---
"@nomicfoundation/ignition-core": patch
"@nomicfoundation/hardhat-ignition": patch
---

Fixed `ignition transactions` showing no block explorer link for Base Sepolia deployments, and producing a `//tx/` link for explorer URLs that end with a slash (e.g. Base, OP Mainnet).
