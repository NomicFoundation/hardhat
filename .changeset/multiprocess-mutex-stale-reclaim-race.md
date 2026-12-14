---
"@nomicfoundation/hardhat-utils": patch
---

Fixed a race where reclaiming a stale multi-process mutex could delete another process's lock if that process acquired the mutex between the staleness check and the unlock ([#7270](https://github.com/NomicFoundation/hardhat/issues/7270)).
