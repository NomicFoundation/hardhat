# @nomicfoundation/hardhat-errors

## 3.3.0

### Minor Changes

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`6130c3f`](https://github.com/NomicFoundation/hardhat/commit/6130c3fee72974283ec992dbbf7389d87f6a3211) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added an error that says the request was rejected when you reject it on the Ledger. viem reports it as `UserRejectedRequestError`.

### Patch Changes

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`de689a6`](https://github.com/NomicFoundation/hardhat/commit/de689a6d98f2b066ec6e149b35859eaf0e674710) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Migrated to Ledger's Device Management Kit. Installing the plugin no longer needs native build tools.

- [#8706](https://github.com/NomicFoundation/hardhat/pull/8706) [`0849023`](https://github.com/NomicFoundation/hardhat/commit/0849023d013cd1a157450b5f0116f2bafd4bddbf) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added an error when the Ledger can't sign `eth_signTypedData_v4` data exactly as provided, for example when a field name contains only digits.

## 3.2.0

### Minor Changes

- [#8860](https://github.com/NomicFoundation/hardhat/pull/8860) [`9a00d13`](https://github.com/NomicFoundation/hardhat/commit/9a00d1339bea0d82a77a381f1132e0df11cc9bc1) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added the `HHE729` error, thrown when a JSON-RPC request made by a Hardhat util fails.

### Patch Changes

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`f5e0cf0`](https://github.com/NomicFoundation/hardhat/commit/f5e0cf080597b1f6458e369fbeb41a4612ff1e98) Thanks [@Wodann](https://github.com/Wodann)! - Changed the EIP-712 cheatcodes to collect every struct a test source reaches through its imports. Breaking: `test.solidity.eip712Types.include` was removed and now fails validation, so use `exclude` to settle a name clash.

- [#8911](https://github.com/NomicFoundation/hardhat/pull/8911) [`3d84fc4`](https://github.com/NomicFoundation/hardhat/commit/3d84fc40c59996c043d6587bfeef077d147eb71b) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Removed a stray quote from the HHE14 error message.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.4.0

## 3.1.6

### Patch Changes

- [#8888](https://github.com/NomicFoundation/hardhat/pull/8888) [`2be926e`](https://github.com/NomicFoundation/hardhat/commit/2be926eb52b65daa870bdff23ed9e81b1c158805) Thanks [@yash251](https://github.com/yash251)! - Made the `HHE15` invalid config error explain that every task, including `keystore`, requires a valid `hardhat.config.ts` file ([#7122](https://github.com/NomicFoundation/hardhat/issues/7122)).

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.3.0

## 3.1.5

### Patch Changes

- [#8800](https://github.com/NomicFoundation/hardhat/pull/8800) [`4ae2908`](https://github.com/NomicFoundation/hardhat/commit/4ae2908b6fdcdcf95aa58b9f4af59877798c6a90) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Running with the `--coverage` flag when no contracts are instrumented (i.e. `--no-compile`) now throws an error ([#8796](https://github.com/NomicFoundation/hardhat/issues/8796)).

- [#8801](https://github.com/NomicFoundation/hardhat/pull/8801) [`a06ebbe`](https://github.com/NomicFoundation/hardhat/commit/a06ebbe9a60ca5a7ef4dab28f1f5f663256e0a02) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Updated the `HHE11` error to suggest `--init --template <name>` when running `--init` without an interactive shell ([#8797](https://github.com/NomicFoundation/hardhat/issues/8797)).

## 3.1.4

### Patch Changes

- [#8670](https://github.com/NomicFoundation/hardhat/pull/8670) [`1dbf44d`](https://github.com/NomicFoundation/hardhat/commit/1dbf44d5f0c0d5e36226e9fc3789406ae83136ff) Thanks [@schaable](https://github.com/schaable)! - Fixed a cryptic error when a private key in a network's `accounts` is invalid.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.1.0

## 3.1.3

### Patch Changes

- [#8669](https://github.com/NomicFoundation/hardhat/pull/8669) [`257692d`](https://github.com/NomicFoundation/hardhat/commit/257692dae6dd855686a6a76840e58dace963b1ed) Thanks [@schaable](https://github.com/schaable)! - Fixed Hardhat exiting without an error when a prompt, like the keystore password prompt, has no input to read.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.0.0

## 3.1.2

### Patch Changes

- [#8667](https://github.com/NomicFoundation/hardhat/pull/8667) [`5793554`](https://github.com/NomicFoundation/hardhat/commit/5793554131276677b931cd0bc3a34e0607dc6040) Thanks [@schaable](https://github.com/schaable)! - Improved the errors for invalid transactions sent from local accounts.

- [#8666](https://github.com/NomicFoundation/hardhat/pull/8666) [`0295fef`](https://github.com/NomicFoundation/hardhat/commit/0295fefd4d8882afb13f9709f556ab8d78e718e8) Thanks [@schaable](https://github.com/schaable)! - Fixed locally managed accounts silently dropping the blobs of EIP-4844 transactions; sending one now throws an error.

## 3.1.1

### Patch Changes

- [#8632](https://github.com/NomicFoundation/hardhat/pull/8632) [`ad49ec2`](https://github.com/NomicFoundation/hardhat/commit/ad49ec23136c8eb5a88024cb9b211a8b0b20ff11) Thanks [@schaable](https://github.com/schaable)! - Improved the constructor argument errors so `HHE80017` and `HHE80019` name the parameter that could not be encoded.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.4.0

## 3.1.0

### Minor Changes

- [#8624](https://github.com/NomicFoundation/hardhat/pull/8624) [`e50cc73`](https://github.com/NomicFoundation/hardhat/commit/e50cc7336b104311519f6fae1f52f3a359016655) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Updated `mocha` to `^12.0.0`.

### Patch Changes

- [#8601](https://github.com/NomicFoundation/hardhat/pull/8601) [`34087dd`](https://github.com/NomicFoundation/hardhat/commit/34087dd349e40be5bf4d5dbdce557b23b98cfefd) Thanks [@cdesch](https://github.com/cdesch)! - Improved HTTP proxy support.

- [#8616](https://github.com/NomicFoundation/hardhat/pull/8616) [`8b73917`](https://github.com/NomicFoundation/hardhat/commit/8b73917cbf830b58c773ea7580d2d30c4fb11b43) Thanks [@rome-xi](https://github.com/rome-xi)! - Fixed invalid `HTTPS_PROXY`/`HTTP_PROXY` values being reported as unexpected errors instead of a Hardhat error.

- [#8590](https://github.com/NomicFoundation/hardhat/pull/8590) [`e2ebf54`](https://github.com/NomicFoundation/hardhat/commit/e2ebf54801eceffdcce61a705dcd2609807b51d8) Thanks [@schaable](https://github.com/schaable)! - Added Solidity test profiles, allowing test settings to vary across environments such as local development and CI.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.3.0

## 3.0.22

### Patch Changes

- [#8596](https://github.com/NomicFoundation/hardhat/pull/8596) [`0acd737`](https://github.com/NomicFoundation/hardhat/commit/0acd737df2e04781d6f035c79bfdac480e67b703) Thanks [@schaable](https://github.com/schaable)! - Fixed configuration variables to stop printing of values in error messages.

- [#8596](https://github.com/NomicFoundation/hardhat/pull/8596) [`78f613c`](https://github.com/NomicFoundation/hardhat/commit/78f613c1f390cd0d39ef239a387505bc5d5dfdad) Thanks [@schaable](https://github.com/schaable)! - Fixed error shown when an HD key cannot be derived, to only include the derivation path.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.2.0

## 3.0.21

### Patch Changes

- [#8457](https://github.com/NomicFoundation/hardhat/pull/8457) [`48286e0`](https://github.com/NomicFoundation/hardhat/commit/48286e0a69b49d814689073ce9897ac1b007ac19) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Improve compilation speed for Solidity test runs by porting inline configuration parsing to Rust.

## 3.0.20

### Patch Changes

- [#8502](https://github.com/NomicFoundation/hardhat/pull/8502) [`dcce8ef`](https://github.com/NomicFoundation/hardhat/commit/dcce8ef58d2a756fe0ad1fd13365adf8970b7578) Thanks [@kanej](https://github.com/kanej)! - Added `HHE110003` and `HHE110004` for the `hardhat-slang-solx` plugin, raised when the checksum of a solx binary cannot be obtained and when a downloaded solx binary does not match it.

## 3.0.19

### Patch Changes

- [#8490](https://github.com/NomicFoundation/hardhat/pull/8490) [`22667f6`](https://github.com/NomicFoundation/hardhat/commit/22667f6c961f5ab030f2e1c447e1b2e4a6714ee0) Thanks [@kanej](https://github.com/kanej)! - Added detection and custom error for failed native binding loads (`HHE27`) of `@nomicfoundation/edr` or `@nomicfoundation/solidity-analyzer`.

- [#8487](https://github.com/NomicFoundation/hardhat/pull/8487) [`7b7af19`](https://github.com/NomicFoundation/hardhat/commit/7b7af198a19220d3ac4b99f79cdfa9f3e525e59b) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added a `--tolerance` option to `--snapshot-check` in Solidity tests, allowing snapshot values to drift by a given percentage before the check fails.

## 3.0.18

### Patch Changes

- [#8442](https://github.com/NomicFoundation/hardhat/pull/8442) [`4904c72`](https://github.com/NomicFoundation/hardhat/commit/4904c726c3356e904911f8615d8f0b0bf0a76942) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Support test name filter negation (--grep-exclude) for Solidity and Mocha tests.

## 3.0.17

### Patch Changes

- [#8417](https://github.com/NomicFoundation/hardhat/pull/8417) [`eb4826a`](https://github.com/NomicFoundation/hardhat/commit/eb4826af89d5eac02cafc2d3826f3888ea04a80b) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Fix a bug where the EIP-712 collector throws for a struct of the same name in a source file the user didn't include.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.5

## 3.0.16

### Patch Changes

- [#8098](https://github.com/NomicFoundation/hardhat/pull/8098) [`3146838`](https://github.com/NomicFoundation/hardhat/commit/31468384f6f9f3ac5d31e387e926c7325115a133) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Handle mempool lag in nonce validation by retrying before erroring on stale pending counts ([8092](https://github.com/NomicFoundation/hardhat/issues/8092)).

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.4

## 3.0.15

### Patch Changes

- [#8349](https://github.com/NomicFoundation/hardhat/pull/8349) [`af31a41`](https://github.com/NomicFoundation/hardhat/commit/af31a415fddb7531fea240f662bd47e33e33690b) Thanks [@schaable](https://github.com/schaable)! - Improved `hardhat verify` to fail faster when the block explorer reports that the constructor arguments are incorrect.

  Thanks to @gultekinmakif for the original idea and implementation in [#8333](https://github.com/NomicFoundation/hardhat/issues/8333).

## 3.0.14

### Patch Changes

- [#8326](https://github.com/NomicFoundation/hardhat/pull/8326) [`959f2e1`](https://github.com/NomicFoundation/hardhat/commit/959f2e1989c4bcbff05f717b33a2df1098f67616) Thanks [@kanej](https://github.com/kanej)! - Fixed `hardhat flatten` silently producing a misleading output for projects with cyclic Solidity dependencies.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.3

## 3.0.13

### Patch Changes

- [#8243](https://github.com/NomicFoundation/hardhat/pull/8243) [`f2cdddd`](https://github.com/NomicFoundation/hardhat/commit/f2cdddda6b37a4c590309ac01c078492d54d6a98) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Add error descriptor for duplicate EIP-712 struct names surfaced by the Solidity Test cheatcodes.

- [#8264](https://github.com/NomicFoundation/hardhat/pull/8264) [`8452f97`](https://github.com/NomicFoundation/hardhat/commit/8452f9726205540e1684d3f8458bfd145e790226) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Export `./package.json` so consumers can import the package's manifest.

- [#8188](https://github.com/NomicFoundation/hardhat/pull/8188) [`d48bbfd`](https://github.com/NomicFoundation/hardhat/commit/d48bbfd86c22f5dfaaee7e926814ace0db20f320) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add `--init --template <template-name>` to initialize projects in a non-interactive way. Also add `--init --templates` to get the list of template names.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.2

## 3.0.12

### Patch Changes

- [#8196](https://github.com/NomicFoundation/hardhat/pull/8196) [`b669814`](https://github.com/NomicFoundation/hardhat/commit/b6698146abc87aaa6b2b2f18c830a01dba9b6daa) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Improve error messages in common failures

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.0

## 3.0.11

### Patch Changes

- [#8148](https://github.com/NomicFoundation/hardhat/pull/8148) [`49ec5d0`](https://github.com/NomicFoundation/hardhat/commit/49ec5d0cd4ddfaa97ec1fe1838d781cc41e53d72) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Don't report HardhatErrors that aren't bugs

- [#8096](https://github.com/NomicFoundation/hardhat/pull/8096) [`7fb721b`](https://github.com/NomicFoundation/hardhat/commit/7fb721bb2b1c521d0073a156f361c60a049e8fdf) Thanks [@alcuadrado](https://github.com/alcuadrado)! - [chore] Move to packages/ folder.

- [#8116](https://github.com/NomicFoundation/hardhat/pull/8116) [`88787e1`](https://github.com/NomicFoundation/hardhat/commit/88787e172a3d90652d0ffaf73e31857f6ed875cc) Thanks [@kanej](https://github.com/kanej)! - Deprecate the `hre.network.connect()` method in favour of `hre.network.create()`, exactly the same method but more clearly indicating that it will create a new connection.

- [#8127](https://github.com/NomicFoundation/hardhat/pull/8127) [`353cf86`](https://github.com/NomicFoundation/hardhat/commit/353cf86d83f43aba998d63acf646bec5e3355512) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Make the split of contracts and solidity tests compilation optional, and controlled with a new `splitTestsCompilation` config field.

- [#8115](https://github.com/NomicFoundation/hardhat/pull/8115) [`935a043`](https://github.com/NomicFoundation/hardhat/commit/935a043bd34cfb91593b5485c9b672282109c699) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Breaking change: removed `timeout` option for Solidity tests in `hardhat.config.ts` file.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.3

## 3.0.10

### Patch Changes

- [#8073](https://github.com/NomicFoundation/hardhat/pull/8073) [`dfe4ffe`](https://github.com/NomicFoundation/hardhat/commit/dfe4ffeb57b97419ae0cca8929c9bd9c25912dbe) Thanks [@schaable](https://github.com/schaable)! - Add support for per-test inline configuration in solidity tests.

- [#8008](https://github.com/NomicFoundation/hardhat/pull/8008) [`57d1075`](https://github.com/NomicFoundation/hardhat/commit/57d10751c101fc00aeab2b588d23003c597edc40) Thanks [@marianfe](https://github.com/marianfe)! - Introduce the `ConfigHooks#validateResolvedConfig` hook and the `HardhatConfigValidationError` type to be able to run global validations on the resolved config ([#8008](https://github.com/NomicFoundation/hardhat/pull/8008)).

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.2

## 3.0.9

### Patch Changes

- [#8060](https://github.com/NomicFoundation/hardhat/pull/8060) [`0e8abcf`](https://github.com/NomicFoundation/hardhat/commit/0e8abcf376b7b3618261512c98ae5dcfef716216) Thanks [@kanej](https://github.com/kanej)! - Added guard against `http` network configs in `network.createServer(...)`

- [#8064](https://github.com/NomicFoundation/hardhat/pull/8064) [`392fc38`](https://github.com/NomicFoundation/hardhat/commit/392fc388556e9ec3ca1309db0ffb2ded24439ee2) Thanks [@schaable](https://github.com/schaable)! - Add `--gas-stats-json <path>` global option to write gas usage statistics to a JSON file ([#7990](https://github.com/NomicFoundation/hardhat/issues/7990)).

## 3.0.8

### Patch Changes

- 01b41ee: Added support for function gas snapshots and snapshot cheatcodes in Solidity tests with `--snapshot` and `--snapshot-check` flags ([#7769](https://github.com/NomicFoundation/hardhat/issues/7769))

## 3.0.7

### Patch Changes

- 6674b00: Bump `hardhat-utils` major
- 4cd63e9: Introduce the `@nomicfoundation/hardhat-foundry` plugin for Hardhat 3
- f1e9b05: Added support for `inline actions` in tasks [7851](https://github.com/NomicFoundation/hardhat/pull/7851).

## 3.0.6

### Patch Changes

- 6b2ed9a: Add ability for task options to be hidden from the CLI ([#7426](https://github.com/NomicFoundation/hardhat/issues/7426))

## 3.0.5

### Patch Changes

- 03a4539: Export error descriptors for the website
- 95684ac: Full links to documentation replaced by short links with redirects added to the Hardhat website ([#142](https://github.com/NomicFoundation/hardhat-website/issues/142))

## 3.0.4

### Patch Changes

- ce5c22a: Fail when a file isn't built neither as contract nor test

## 3.0.3

### Patch Changes

- a871e3e: Ported the `@nomicfoundation/hardhat-ledger` plugin to Hardhat 3 ([#5646](https://github.com/NomicFoundation/hardhat/issues/5646))

## 3.0.2

### Patch Changes

- be469d6: Display an error message when attempting to use a global hardhat installation in a local repo ([#5362](https://github.com/NomicFoundation/hardhat/issues/5362))
- 8d3b16c: Support for custom compilers ([#7130](https://github.com/NomicFoundation/hardhat/issues/7130))

## 3.0.1

### Patch Changes

- ddefbff: Added guard to stop multiple simultaneous calls to `ignition.deploy(...)` at once ([#6440](https://github.com/NomicFoundation/hardhat/issues/6440))

## 3.0.0

### Major Changes

- 29cc141: First release of Hardhat 3!
