# @nomicfoundation/hardhat-ethers-chai-matchers

## 3.0.14

### Patch Changes

- [#8913](https://github.com/NomicFoundation/hardhat/pull/8913) [`e71b790`](https://github.com/NomicFoundation/hardhat/commit/e71b7900cecf4c623dc5c5be501588d52c4127b7) Thanks [@takinanton](https://github.com/takinanton)! - Match indexed `bytes` event arguments given as a `Uint8Array` in `.withArgs`.

- [#8908](https://github.com/NomicFoundation/hardhat/pull/8908) [`e1a677a`](https://github.com/NomicFoundation/hardhat/commit/e1a677aacc1758129d1156d0b50818fbf1b64b48) Thanks [@takinanton](https://github.com/takinanton)! - Fixed `changeEtherBalance` and `changeEtherBalances` not adding the L1 data fee back to the sender's balance on OP chains.

- [#8910](https://github.com/NomicFoundation/hardhat/pull/8910) [`049967c`](https://github.com/NomicFoundation/hardhat/commit/049967cc7c8dda0e1e4d728f4fece08728d8dd5d) Thanks [@oeduardoal](https://github.com/oeduardoal)! - Made `changeTokenBalance` and `changeTokenBalances` reject a contract whose `balanceOf` is not the ERC-20 `balanceOf(address)`, such as an ERC-1155 token, with the "not an ERC20 token" error ([#4794](https://github.com/NomicFoundation/hardhat/issues/4794)).

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.4.0

## 3.0.13

### Patch Changes

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.0.0

## 3.0.12

### Patch Changes

- [#8649](https://github.com/NomicFoundation/hardhat/pull/8649) [`b274f5f`](https://github.com/NomicFoundation/hardhat/commit/b274f5f3b20177e04bb4ee75779e25fdf1e8e303) Thanks [@spideydotjs](https://github.com/spideydotjs)! - Added validation for the subject of `changeTokenBalance`, `changeTokenBalances`, `changeEtherBalance`, and `changeEtherBalances` to produce a clear error message when the subject is not a transaction response.

## 3.0.11

### Patch Changes

- [#8250](https://github.com/NomicFoundation/hardhat/pull/8250) [`ee33400`](https://github.com/NomicFoundation/hardhat/commit/ee3340003959ada70801e08820f05a2fa8fbde4c) Thanks [@mmv08](https://github.com/mmv08)! - The broad `.revert(ethers)` matcher now recognizes EVM execution failures that some providers report without revert data, such as invalid opcode and out-of-gas errors. This makes `.revert(ethers)` behave consistently across providers that omit revert data on these failures. Reason-specific matchers like `.revertedWith` are unchanged and still require revert data.

  As a consequence, `.not.to.be.revert(ethers)` now fails for these no-data execution failures, since they are treated as reverts.

- [#8248](https://github.com/NomicFoundation/hardhat/pull/8248) [`a921ed8`](https://github.com/NomicFoundation/hardhat/commit/a921ed80bc1dda4f8548fd309df317ad6a7703b9) Thanks [@mmv08](https://github.com/mmv08)! - Make `revertedWith`, `revertedWithoutReason`, `revertedWithPanic`, and `revertedWithCustomError` wait for transaction receipts before asserting on resolved transaction responses.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.4

## 3.0.10

### Patch Changes

- [#8339](https://github.com/NomicFoundation/hardhat/pull/8339) [`00720e8`](https://github.com/NomicFoundation/hardhat/commit/00720e848ced4601deb300488beda85491dc7733) Thanks [@alcuadrado](https://github.com/alcuadrado)! - The plugin now uses `definePlugin` from `hardhat/plugins` in its `index.ts`, so it participates in Hardhat's new "imported but unused plugin" warning when omitted from a project's `plugins` array.

- Updated dependencies:
  - hardhat@3.8.0

## 3.0.9

### Patch Changes

- [#8264](https://github.com/NomicFoundation/hardhat/pull/8264) [`8452f97`](https://github.com/NomicFoundation/hardhat/commit/8452f9726205540e1684d3f8458bfd145e790226) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Export `./package.json` so consumers can import the package's manifest.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.2

## 3.0.8

### Patch Changes

- [#8191](https://github.com/NomicFoundation/hardhat/pull/8191) [`2a4ae8e`](https://github.com/NomicFoundation/hardhat/commit/2a4ae8e7dc78cabbe8b17bec778952f0124f9759) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Update how type extensions are handled to optimize the bootstrap process of Hardhat.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.1

## 3.0.7

### Patch Changes

- [#8207](https://github.com/NomicFoundation/hardhat/pull/8207) [`d594209`](https://github.com/NomicFoundation/hardhat/commit/d59420968bffca83e1ad2712c6881d19cc7e1a99) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Improved performance by replacing the debug logging library with a lightweight in-tree implementation.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.0

## 3.0.6

### Patch Changes

- [#8179](https://github.com/NomicFoundation/hardhat/pull/8179) [`d16d82a`](https://github.com/NomicFoundation/hardhat/commit/d16d82abfd5c9fa044cb508468cd4b50a5fcfd8a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Await all returned promises for better debuggability

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.4

## 3.0.5

### Patch Changes

- [#8096](https://github.com/NomicFoundation/hardhat/pull/8096) [`7fb721b`](https://github.com/NomicFoundation/hardhat/commit/7fb721bb2b1c521d0073a156f361c60a049e8fdf) Thanks [@alcuadrado](https://github.com/alcuadrado)! - [chore] Move to packages/ folder.

- [#8116](https://github.com/NomicFoundation/hardhat/pull/8116) [`88787e1`](https://github.com/NomicFoundation/hardhat/commit/88787e172a3d90652d0ffaf73e31857f6ed875cc) Thanks [@kanej](https://github.com/kanej)! - Deprecate the `hre.network.connect()` method in favour of `hre.network.create()`, exactly the same method but more clearly indicating that it will create a new connection.

- Updated dependencies:
  - hardhat@3.4.0
  - @nomicfoundation/hardhat-utils@4.0.3

## 3.0.4

### Patch Changes

- [#7997](https://github.com/NomicFoundation/hardhat/pull/7997) [`670fd5b`](https://github.com/NomicFoundation/hardhat/commit/670fd5b08d49084d76779be1a1046c2013bf228a) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added support to `hardhat-ethers-chai-matchers` for networks that do not support `automine` ([7952](https://github.com/NomicFoundation/hardhat/issues/7952)).

- Updated dependencies:
  - @nomicfoundation/hardhat-ethers@4.0.7
  - @nomicfoundation/hardhat-utils@4.0.2

## 3.0.3

### Patch Changes

- 3d03bd6: Upgrade Chai to v6, while keeping compatibility with v5
- 6674b00: Bump `hardhat-utils` major
- 33a3b44: Only use `AssertionError`s within assertion functions [#7993](https://github.com/NomicFoundation/hardhat/pull/7993)

## 3.0.2

### Patch Changes

- a376396: Improved the documentation

## 3.0.1

### Patch Changes

- 558ac5b: Update installation and config instructions

## 3.0.0

### Major Changes

- 29cc141: First release of Hardhat 3!
