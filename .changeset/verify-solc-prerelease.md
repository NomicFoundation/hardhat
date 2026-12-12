---
"@nomicfoundation/hardhat-verify": patch
---

Fixed `hardhat verify` rejecting projects that configure a solc prerelease (e.g. `0.9.0-pre.1`) as not supported by Etherscan, and dropping the prerelease when the deployed bytecode has no metadata.
