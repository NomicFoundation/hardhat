---
"hardhat": patch
---

A test suite compiled with a Solidity version older than `0.8.0` no longer disables inline test configuration and the EIP-712 cheatcodes for the whole run. Such a suite still gets neither and now carries a deprecation warning of its own, while every suite compiled with `0.8.0` or newer keeps both. Needs the EDR release that skips such sources (NomicFoundation/edr#1992).
