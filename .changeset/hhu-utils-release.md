---
"hardhat": minor
---

Added the `hat` binary and the `hardhat tools` tasks, a set of small command-line utilities for ABI encoding, hashing, hex conversion, constants, and network queries. `hat <namespace> <command>` is the same as `npx hardhat tools <namespace> <command>`. Projects or plugins that define their own `tools` task, or a global option named like a `tools` option or argument (such as `block` or `from`), need to rename it.
