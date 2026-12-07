---
"@nomicfoundation/hardhat-ethers-chai-matchers": patch
---

Made `changeTokenBalance` and `changeTokenBalances` reject a contract whose `balanceOf` is not the ERC-20 `balanceOf(address)`, such as an ERC-1155 token, with the "not an ERC20 token" error ([#4794](https://github.com/NomicFoundation/hardhat/issues/4794)).
