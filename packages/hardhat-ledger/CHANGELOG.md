# @nomicfoundation/hardhat-ledger

## 4.0.0

### Major Changes

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`de689a6`](https://github.com/NomicFoundation/hardhat/commit/de689a6d98f2b066ec6e149b35859eaf0e674710) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Migrated to Ledger's Device Management Kit. Installing the plugin no longer needs native build tools.

### Minor Changes

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`0849023`](https://github.com/NomicFoundation/hardhat/commit/0849023d013cd1a157450b5f0116f2bafd4bddbf) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added clear signing to show token amounts and ENS names on the Ledger screen. It is off by default because it contacts Ledger's servers; enable it with `ledgerOptions.useRemoteLedgerServices`.

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`0849023`](https://github.com/NomicFoundation/hardhat/commit/0849023d013cd1a157450b5f0116f2bafd4bddbf) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added support for signing EIP-7702 transactions with a Ledger.

### Patch Changes

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`0849023`](https://github.com/NomicFoundation/hardhat/commit/0849023d013cd1a157450b5f0116f2bafd4bddbf) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Fixed blob transactions from Ledger accounts being signed without their blobs. They now fail with an error.

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`6130c3f`](https://github.com/NomicFoundation/hardhat/commit/6130c3fee72974283ec992dbbf7389d87f6a3211) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added an error that says the request was rejected when you reject it on the Ledger. viem reports it as `UserRejectedRequestError`.

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`0849023`](https://github.com/NomicFoundation/hardhat/commit/0849023d013cd1a157450b5f0116f2bafd4bddbf) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added an error when the Ledger can't sign `eth_signTypedData_v4` data exactly as provided, for example when a field name contains only digits.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.3.0

## 3.1.2

### Patch Changes

- [#8843](https://github.com/NomicFoundation/hardhat/pull/8843) [`1f080e4`](https://github.com/NomicFoundation/hardhat/commit/1f080e4dcc0e0ca582ef4fd7f113d3ad0b8965f2) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Fixed `data: "0x"` being parsed as one zero byte when an older `@nomicfoundation/hardhat-zod-utils` was installed, by requiring 3.0.9 or later ([#8790](https://github.com/NomicFoundation/hardhat/issues/8790)).

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.2.0

## 3.1.1

### Patch Changes

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.0.0

## 3.1.0

### Minor Changes

- [#8210](https://github.com/NomicFoundation/hardhat/pull/8210) [`eef7ead`](https://github.com/NomicFoundation/hardhat/commit/eef7ead24d915d93cd2c6b7b4c90e7e2ddfec195) Thanks [@renovate](https://github.com/apps/renovate)! - Update the `@ledgerhq/hw-app-eth` dependency to its latest major version.

### Patch Changes

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.2.0

## 3.0.10

### Patch Changes

- [#8339](https://github.com/NomicFoundation/hardhat/pull/8339) [`00720e8`](https://github.com/NomicFoundation/hardhat/commit/00720e848ced4601deb300488beda85491dc7733) Thanks [@alcuadrado](https://github.com/alcuadrado)! - The plugin now uses `definePlugin` from `hardhat/plugins` in its `index.ts`, so it participates in Hardhat's new "imported but unused plugin" warning when omitted from a project's `plugins` array.

- [#8346](https://github.com/NomicFoundation/hardhat/pull/8346) [`9d52b68`](https://github.com/NomicFoundation/hardhat/commit/9d52b68f263def7000b16267a68daee66cc00ad9) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Only load the ledger plugin's internals when at least one account is configured.

- Updated dependencies:
  - hardhat@3.8.0
  - @nomicfoundation/hardhat-errors@3.0.15

## 3.0.9

### Patch Changes

- [#8264](https://github.com/NomicFoundation/hardhat/pull/8264) [`8452f97`](https://github.com/NomicFoundation/hardhat/commit/8452f9726205540e1684d3f8458bfd145e790226) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Export `./package.json` so consumers can import the package's manifest.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.13
  - @nomicfoundation/hardhat-utils@4.1.2
  - @nomicfoundation/hardhat-zod-utils@3.0.5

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
  - @nomicfoundation/hardhat-errors@3.0.12

## 3.0.6

### Patch Changes

- [#8179](https://github.com/NomicFoundation/hardhat/pull/8179) [`d16d82a`](https://github.com/NomicFoundation/hardhat/commit/d16d82abfd5c9fa044cb508468cd4b50a5fcfd8a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Await all returned promises for better debuggability

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.4

## 3.0.5

### Patch Changes

- [#8147](https://github.com/NomicFoundation/hardhat/pull/8147) [`1eca5b2`](https://github.com/NomicFoundation/hardhat/commit/1eca5b2f7a9dd9cc34f1c109c964fb6221adc4ac) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Workaround `@ledgerhq/errors` issue [#15967](https://github.com/NomicFoundation/hardhat/issues/15967)

- [#8096](https://github.com/NomicFoundation/hardhat/pull/8096) [`7fb721b`](https://github.com/NomicFoundation/hardhat/commit/7fb721bb2b1c521d0073a156f361c60a049e8fdf) Thanks [@alcuadrado](https://github.com/alcuadrado)! - [chore] Move to packages/ folder.

- [#8116](https://github.com/NomicFoundation/hardhat/pull/8116) [`88787e1`](https://github.com/NomicFoundation/hardhat/commit/88787e172a3d90652d0ffaf73e31857f6ed875cc) Thanks [@kanej](https://github.com/kanej)! - Deprecate the `hre.network.connect()` method in favour of `hre.network.create()`, exactly the same method but more clearly indicating that it will create a new connection.

- Updated dependencies:
  - hardhat@3.4.0
  - @nomicfoundation/hardhat-errors@3.0.11
  - @nomicfoundation/hardhat-utils@4.0.3
  - @nomicfoundation/hardhat-zod-utils@3.0.4

## 3.0.4

### Patch Changes

- [#8088](https://github.com/NomicFoundation/hardhat/pull/8088) [`3e61d58`](https://github.com/NomicFoundation/hardhat/commit/3e61d586821edc211e0fbeec304e7bedf1b20242) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize imports.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.2
  - @nomicfoundation/hardhat-errors@3.0.10

## 3.0.3

### Patch Changes

- 6674b00: Bump `hardhat-utils` major

## 3.0.2

### Patch Changes

- 228f32c: Fixed reconnection when Ledger device is unplugged/replugged during operations ([#7896](https://github.com/NomicFoundation/hardhat/issues/7896))
- 076895f: Handled locked or the Ethereum App not being opened errors by adding a wait and retry ([#7905](https://github.com/NomicFoundation/hardhat/pull/7905))
- 6afeb03: Fixed the `hardhat-ledger` bug for networks where the `eth_accounts` method is not supported ([#7885](https://github.com/NomicFoundation/hardhat/pull/7885))

## 3.0.1

### Patch Changes

- d053490: Fixed a bug in `hardhat-ledger` where the `derivationFunction` parameter was being ignored ([7682](https://github.com/NomicFoundation/hardhat/pull/7682)).

## 3.0.0

### Major Changes

- a7686bd: Update `hardhat-ledger` to support Hardhat 3 ([#7272](https://github.com/NomicFoundation/hardhat/issues/7272))

## 1.2.1

### Patch Changes

- 558ac5b: Update installation and config instructions
