---
"@nomicfoundation/hardhat-ethers": patch
---

Fixed `formatBlock` rejecting GoQuorum Raft nanosecond block timestamps that overflow `Number.MAX_SAFE_INTEGER` by converting them to unix seconds ([#7622](https://github.com/NomicFoundation/hardhat/issues/7622)).
