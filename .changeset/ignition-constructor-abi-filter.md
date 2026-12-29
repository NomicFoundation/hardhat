---
"@nomicfoundation/ignition-core": patch
---

Filter artifact ABIs to constructor entries when validating constructor argument counts and encoding deployment arguments so unrelated library function fragments (such as interface-typed parameters emitted by solc) do not trigger ethers `Invalid Fragment` warnings.
