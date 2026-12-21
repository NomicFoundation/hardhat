---
"hardhat": minor
"@nomicfoundation/hardhat-errors": patch
---

Added an opt-in `"hardhat": { "typescript": "node" }` setting in `package.json` that runs TypeScript with Node.js type stripping instead of `tsx`. It requires Node.js 22.18.0 or later, or 24.3.0 or later.
