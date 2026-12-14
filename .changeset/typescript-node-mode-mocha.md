---
"@nomicfoundation/hardhat-mocha": patch
---

Stopped loading `tsx` in parallel Mocha workers when the project uses the `"node"` TypeScript mode, and stopped replacing the `NODE_OPTIONS` of the parallel workers.
