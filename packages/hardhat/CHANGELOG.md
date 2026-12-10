# hardhat

## 3.25.0

### Minor Changes

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`f5e0cf0`](https://github.com/NomicFoundation/hardhat/commit/f5e0cf080597b1f6458e369fbeb41a4612ff1e98) Thanks [@Wodann](https://github.com/Wodann)! - Changed the EIP-712 cheatcodes to collect every struct a test source reaches through its imports. Breaking: `test.solidity.eip712Types.include` was removed and now fails validation, so use `exclude` to settle a name clash.

- [#8860](https://github.com/NomicFoundation/hardhat/pull/8860) [`9a00d13`](https://github.com/NomicFoundation/hardhat/commit/9a00d1339bea0d82a77a381f1132e0df11cc9bc1) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added the `hhu` binary and the `hardhat utils` tasks, a set of small command-line utilities for ABI encoding, hashing, hex conversion, constants, and network queries. `hhu <namespace> <command>` is the same as `npx hardhat utils <namespace> <command>`. Projects or plugins that define their own `utils` task, or a global option named like a `utils` option or argument (such as `block` or `from`), need to rename it.

### Patch Changes

- [#8904](https://github.com/NomicFoundation/hardhat/pull/8904) [`87b091b`](https://github.com/NomicFoundation/hardhat/commit/87b091b5a7320cbe8c157e96b305f7e5b3c2a7b8) Thanks [@kanej](https://github.com/kanej)! - Widened the pragma of `hardhat/console.sol` to `<0.10.0`, so it can be imported from projects compiling with Solidity 0.9.

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`f619028`](https://github.com/NomicFoundation/hardhat/commit/f6190284f2b2cc133e8f5ea450fa51fff8745782) Thanks [@Wodann](https://github.com/Wodann)! - Fixed `test --coverage` failing on projects compiled with Solidity 0.9, as the coverage library's pragma excluded it.

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`05d29fd`](https://github.com/NomicFoundation/hardhat/commit/05d29fd33bca56d89f6cd8827ded6281e8303845) - Thanks @anaPerezGhiglia! Added the Amsterdam hardfork activation on Hoodi, so it is inferred from the block timestamp when forking.

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`05d29fd`](https://github.com/NomicFoundation/hardhat/commit/05d29fd33bca56d89f6cd8827ded6281e8303845) - Thanks @anaPerezGhiglia! Removed the built-in chain configurations of the sunset OP Stack chains: Automata Mainnet, Lisk, Lisk Sepolia Testnet, Mint Mainnet, Polynomial, Redstone, Superseed and Xterio Chain (ETH).

- [#8650](https://github.com/NomicFoundation/hardhat/pull/8650) [`05d29fd`](https://github.com/NomicFoundation/hardhat/commit/05d29fd33bca56d89f6cd8827ded6281e8303845) Thanks [@Wodann](https://github.com/Wodann)! - Changed Solidity tests to disable inline configuration and the EIP-712 cheatcodes for the whole run, with a warning, when a selected suite was compiled with a Solidity version older than `0.8.0`.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.4.0
  - @nomicfoundation/hardhat-errors@3.2.0

## 3.24.0

### Minor Changes

- [#8887](https://github.com/NomicFoundation/hardhat/pull/8887) [`8df3b12`](https://github.com/NomicFoundation/hardhat/commit/8df3b12e634f2238fa08e49264082af0c013ac8e) Thanks [@Amxx](https://github.com/Amxx)! - Added support for solc prereleases (e.g. `0.9.0-pre.1`). A prerelease is only used when its full version is set explicitly in the Solidity config, and is matched against version pragmas the same way solc does: as lower than the release it precedes.

### Patch Changes

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.3.0

## 3.23.0

### Minor Changes

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! BREAKING CHANGE: Removed the `failurePersistFile` Solidity fuzz option, and setting it is now a config error. When `failurePersistDir` is set, failures are persisted under `failures`.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! BREAKING CHANGE: `maxTestRejects: 0` now disables the `vm.assume` reject limit in Solidity fuzz tests, instead of failing on the first rejected input, and requires a fuzz `timeout`.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! Support parallel workers for Solidity fuzz tests.

- [#8856](https://github.com/NomicFoundation/hardhat/pull/8856) [`382a84b`](https://github.com/NomicFoundation/hardhat/commit/382a84b5362a3908644a7c80608a2800bf305e3d) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - The project templates have been updated to Solidity 0.8.39.

### Patch Changes

- [#8866](https://github.com/NomicFoundation/hardhat/pull/8866) [`3a4f851`](https://github.com/NomicFoundation/hardhat/commit/3a4f85177391be038db0498567747c156eb91918) Thanks [@hehuanlu](https://github.com/hehuanlu)! - Fixed built-in CLI options after `--` being interpreted by Hardhat instead of being passed to a task as positional arguments.

- [#8847](https://github.com/NomicFoundation/hardhat/pull/8847) [`047d824`](https://github.com/NomicFoundation/hardhat/commit/047d8243a6c9d3c6b4159dc20691977ad3adb2fa) Thanks [@unixglo](https://github.com/unixglo)! - Fixed JSON-RPC server shutdown hanging when WebSocket clients remain connected.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) Thanks [@kanej](https://github.com/kanej)! - Upgraded EDR to v0.26.0.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @anaPerezGhiglia! Fixed `eth_estimateGas` over-estimating at historical blocks on forked chains whose hardfork differs from the configured one.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @anaPerezGhiglia! Fixed blocks mined on a fork using default blob and base fee parameters instead of the forked chain's when the configured `chainId` differs from the remote chain's.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! Changed Solidity fuzz inputs rejected by `vm.assume` to no longer count towards `runs`.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! Changed Solidity fuzz tests to report the logs of the failing run even without `showLogs`.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! Changed Solidity fuzz failures to persist as one JSON counterexample per test, which is replayed first on the next run.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @popescuoctavian! Fixed the `vm.random*` cheatcodes repeating the same sequence in every fuzz run under a fixed `seed`.

- [#8879](https://github.com/NomicFoundation/hardhat/pull/8879) [`130d561`](https://github.com/NomicFoundation/hardhat/commit/130d561d93c8b5a7521248848d982ae80909ddb3) - Thanks @nebasuke! Added coverage support for Solidity 0.8.36, 0.8.37 and 0.8.38.

- [#8843](https://github.com/NomicFoundation/hardhat/pull/8843) [`1f080e4`](https://github.com/NomicFoundation/hardhat/commit/1f080e4dcc0e0ca582ef4fd7f113d3ad0b8965f2) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Fixed local accounts signing `"0x"` data and messages as the byte `0x00` when an older `@nomicfoundation/hardhat-zod-utils` was installed ([#8790](https://github.com/NomicFoundation/hardhat/issues/8790)).

- [#8861](https://github.com/NomicFoundation/hardhat/pull/8861) [`07daa72`](https://github.com/NomicFoundation/hardhat/commit/07daa72ef9e3c21d89a4d6886ed65f392cc5aee7) Thanks [@WillXing](https://github.com/WillXing)! - Fixed Solidity files that define no contract, like a file with only a pragma, being recompiled on every build.

- [#8836](https://github.com/NomicFoundation/hardhat/pull/8836) [`7a57fa3`](https://github.com/NomicFoundation/hardhat/commit/7a57fa3dff0c11c8d162c45d9ba14e405055d287) Thanks [@Iamsohungrynow](https://github.com/Iamsohungrynow)! - Fixed `paths.tests.solidity` not being validated, so a value that isn't a string is now reported as an `HHE15` config error.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.2.0

## 3.22.0

### Minor Changes

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Changed the experimental EIP-2780 support in the Amsterdam hardfork: contract-creation transactions no longer pay a value charge.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @popescuoctavian! Added the `rollSlot(uint64)` and `getSlotNumber()` cheatcodes, which set and read `block.slotnum` (EIP-7843) in Solidity tests without changing the block number or timestamp; both revert on EVM versions before Amsterdam.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Added the EIP-8037 gas dimensions to `debug_traceTransaction` and `debug_traceCall` from the Amsterdam hardfork: the default tracer's top-level frame and the `callTracer`'s root call frame report `executionGasUsed`, `stateGasUsed` and `gasRefund`, and each `structLogs` entry reports `stateGasReservoir`, plus a signed `stateGasCost` on the steps that charge or refill state gas.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Added experimental EIP-8038 support to the Amsterdam hardfork: state-access operations are repriced.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @popescuoctavian! Added the `isIsolateMode()` cheatcode, which returns whether the running Solidity test is run with `isolate`.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Added the `stateGasTracer` to `debug_traceTransaction` and `debug_traceCall`, which reports a transaction's gas in both EIP-8037 dimensions on every hardfork, with zero state gas before Amsterdam.

### Patch Changes

- [#8800](https://github.com/NomicFoundation/hardhat/pull/8800) [`4ae2908`](https://github.com/NomicFoundation/hardhat/commit/4ae2908b6fdcdcf95aa58b9f4af59877798c6a90) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Running with the `--coverage` flag when no contracts are instrumented (i.e. `--no-compile`) now throws an error ([#8796](https://github.com/NomicFoundation/hardhat/issues/8796)).

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) Thanks [@kanej](https://github.com/kanej)! - Upgraded EDR to v0.25.1.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Reduced the memory simulated networks use to record the call traces of executed transactions and calls.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @popescuoctavian! Fixed `block.slotnum` returning 0 in forked Solidity tests instead of the forked block's slot number.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @anaPerezGhiglia! Fixed missing EIP-8037 state gas for repeated contract deployments in Solidity tests on the Amsterdam hardfork.

- [#8832](https://github.com/NomicFoundation/hardhat/pull/8832) [`4f6bcf5`](https://github.com/NomicFoundation/hardhat/commit/4f6bcf56b17fe7fa04af7cbdde6dc526da1e9663) - Thanks @popescuoctavian! Fixed Solidity tests switching to the default hardfork after `vm.createSelectFork`, `vm.selectFork` or `vm.rollFork`, instead of keeping the configured hardfork or inline `evm_version`.

- [#8787](https://github.com/NomicFoundation/hardhat/pull/8787) [`4aa8b87`](https://github.com/NomicFoundation/hardhat/commit/4aa8b87c3cd1cf7f3cb93df9c41513c415e2cb50) Thanks [@Revinand](https://github.com/Revinand)! - Fixed `--snapshot-check` failing with `HHE803` when `.gas-snapshot` has CRLF line endings, as in Windows checkouts.

- [#8812](https://github.com/NomicFoundation/hardhat/pull/8812) [`c47ee42`](https://github.com/NomicFoundation/hardhat/commit/c47ee4230f18990ffeff595047cf9065f19408f9) Thanks [@AliBaig-xD](https://github.com/AliBaig-xD)! - Fixed `hardhat node --fork` sending the configured forking `httpHeaders` to the URL passed on the command line.

- [#8712](https://github.com/NomicFoundation/hardhat/pull/8712) [`81fc983`](https://github.com/NomicFoundation/hardhat/commit/81fc98396a5635d0d491c320506c29302dd5b677) Thanks [@schaable](https://github.com/schaable)! - Fixed `HHE905` errors on brief network failures by retrying the solc version list download.

- [#8824](https://github.com/NomicFoundation/hardhat/pull/8824) [`197263c`](https://github.com/NomicFoundation/hardhat/commit/197263c756104c3e3a7e66992e04f605da297094) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Added a hidden `includeTraces` option to `test solidity` so plugins can collect call traces regardless of the verbosity ([#8737](https://github.com/NomicFoundation/hardhat/issues/8737)).

## 3.21.2

### Patch Changes

- [#8732](https://github.com/NomicFoundation/hardhat/pull/8732) [`44ff2b5`](https://github.com/NomicFoundation/hardhat/commit/44ff2b524302b05ed218164dfa16b921ab6b76f8) Thanks [@kanej](https://github.com/kanej)! - Updated the project templates to forge-std v1.17.0.

## 3.21.1

### Patch Changes

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Upgraded EDR to v0.25.0.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed cheatcodes added in forge-std v1.17.0 being reported by their raw selector instead of their name when they are not yet supported.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed calls and gas estimates at the fork block and earlier blocks of a forked network being checked against the transaction gas cap of the local network instead of the cap of the remote chain's hardfork at that block; replays by `debug_traceCall` and `debug_traceTransaction` at those blocks use it too.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Removed the Amsterdam hardfork activation on Hoodi, because the upgrade was postponed without a new date, so forking Hoodi no longer uses `amsterdam` for blocks after the previously scheduled time.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed a crash on macOS when the EDR native addon is loaded from two different paths in one process.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed consecutive `startSnapshotGas` regions in one Solidity test function including the cheatcode overhead of the previous region in their value.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed calls in Solidity tests run with `isolate` reverting when the gas forwarded to them is below the EIP-7623 floor of their calldata, while the same call succeeds without `isolate`.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed calls and creates in Solidity tests run with `isolate` being checked against the transaction gas cap and the block gas limit, which the enclosing test transaction already satisfies.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Changed `Vm.Gas.gasTotalUsed` in Solidity tests run with `isolate` to report the regular gas of the transaction before refunds, with `gasRefunded` reported separately.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed calls and creates in Solidity tests run with `isolate` paying a flat 21,000 intrinsic gas instead of the real intrinsic gas of their transaction, which ignored calldata, access lists, authorizations and init code on every hardfork.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed calls and creates in Solidity tests run with `isolate` reporting zero gas and returning the forwarded gas to the caller when their intrinsic gas or calldata floor exceeded it; they now consume their whole budget.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Changed `snapshotGasLastCall`, `snapshotGasLastFrame` and `startSnapshotGas`/`stopSnapshotGas` in Solidity tests run with `isolate` to report the receipt gas of the transaction, so the value no longer depends on the gas forwarded to the call or on refunds.

- [#8753](https://github.com/NomicFoundation/hardhat/pull/8753) [`cd4766d`](https://github.com/NomicFoundation/hardhat/commit/cd4766da7f58681a48720ce66880d921dde34a5b) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed EIP-8037 state gas not being accounted for in Solidity tests running on the Amsterdam hardfork, so `Vm.Gas.gasStateUsed` is now reported, and `Vm.Gas.gasTotalUsed` excludes state gas that spilled past the reservoir.

- [#8765](https://github.com/NomicFoundation/hardhat/pull/8765) [`7de90f0`](https://github.com/NomicFoundation/hardhat/commit/7de90f062be9997e68992232a681ba7803766443) Thanks [@schaable](https://github.com/schaable)! - Fixed local accounts signing `data: "0x"` as calldata `0x00`, and `personal_sign` of `0x` as a one-byte message.

## 3.21.0

### Minor Changes

- [#8747](https://github.com/NomicFoundation/hardhat/pull/8747) [`5309dcd`](https://github.com/NomicFoundation/hardhat/commit/5309dcd8f60df2d51ab7ef70a56c102e174f912d) Thanks [@kanej](https://github.com/kanej)! - Added experimental EIP-7954 support to the Amsterdam hardfork: deployment transactions may carry up to 128 KiB of init code and deploy up to 64 KiB of contract code.

### Patch Changes

- [#8670](https://github.com/NomicFoundation/hardhat/pull/8670) [`1dbf44d`](https://github.com/NomicFoundation/hardhat/commit/1dbf44d5f0c0d5e36226e9fc3789406ae83136ff) Thanks [@schaable](https://github.com/schaable)! - Fixed a cryptic error when a private key in a network's `accounts` is invalid.

- [#8708](https://github.com/NomicFoundation/hardhat/pull/8708) [`c8e13d7`](https://github.com/NomicFoundation/hardhat/commit/c8e13d79ffa04e86e092916c5b511f1223d05202) Thanks [@Kropiunig](https://github.com/Kropiunig)! - Fixed `--coverage` crashing when generating the report if Hardhat is run from a directory other than the project root (e.g. a subdirectory, or with `--config`).

- [#8747](https://github.com/NomicFoundation/hardhat/pull/8747) [`5309dcd`](https://github.com/NomicFoundation/hardhat/commit/5309dcd8f60df2d51ab7ef70a56c102e174f912d) Thanks [@kanej](https://github.com/kanej)! - Upgraded EDR to v0.24.0.

- [#8747](https://github.com/NomicFoundation/hardhat/pull/8747) [`5309dcd`](https://github.com/NomicFoundation/hardhat/commit/5309dcd8f60df2d51ab7ef70a56c102e174f912d) Thanks [@kanej](https://github.com/kanej)! - Fixed the `GASLIMIT` opcode returning `1_000_000` while the block gas limit is disabled; it now returns the parent block's gas limit, which the mined block's header already carried.

- [#8747](https://github.com/NomicFoundation/hardhat/pull/8747) [`5309dcd`](https://github.com/NomicFoundation/hardhat/commit/5309dcd8f60df2d51ab7ef70a56c102e174f912d) Thanks [@kanej](https://github.com/kanej)! - Added the Amsterdam hardfork activation on Hoodi, so forking Hoodi uses `amsterdam` for blocks after it activates.

- [#8747](https://github.com/NomicFoundation/hardhat/pull/8747) [`5309dcd`](https://github.com/NomicFoundation/hardhat/commit/5309dcd8f60df2d51ab7ef70a56c102e174f912d) Thanks [@kanej](https://github.com/kanej)! - Fixed simulated OP networks not charging the L1 data fee, so transactions now pay it and their receipts report it.

- [#8734](https://github.com/NomicFoundation/hardhat/pull/8734) [`4c2a07c`](https://github.com/NomicFoundation/hardhat/commit/4c2a07c7a1065671e7327163d6ee0a65dcc568a4) Thanks [@mikeua](https://github.com/mikeua)! - Fixed the `node:test` link in the `node:test` + viem project template README.

- [#8655](https://github.com/NomicFoundation/hardhat/pull/8655) [`de7c792`](https://github.com/NomicFoundation/hardhat/commit/de7c79207a28ff20b2e525effa47189a2745f930) Thanks [@aelmanaa](https://github.com/aelmanaa)! - Fixed prompts only receiving the first line when input is piped (e.g. `printf 'password\npassword\nvalue\n' | npx hardhat keystore set KEY`); later prompts now read the following lines instead of the process exiting with an unsettled top-level await.

- [#8743](https://github.com/NomicFoundation/hardhat/pull/8743) [`ac2776f`](https://github.com/NomicFoundation/hardhat/commit/ac2776f4297431da42daa725fb1fe919db47159d) Thanks [@clippytool](https://github.com/clippytool)! - Fixed the solc compiler list cache not refreshing when it only contains a prerelease build for a requested stable version.

- [#8751](https://github.com/NomicFoundation/hardhat/pull/8751) [`0a2a248`](https://github.com/NomicFoundation/hardhat/commit/0a2a248bd5dd23bf04ea4c3e1d6941e5ba278c5d) Thanks [@clippytool](https://github.com/clippytool)! - Fixed peer dependency detection during project initialization when npm's `legacy-peer-deps` or pnpm's `auto-install-peers` is explicitly configured.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.1.0

## 3.20.0

### Minor Changes

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Added experimental EIP-2780 support to the Amsterdam hardfork: intrinsic transaction gas is priced per resource instead of a flat 21,000.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Added experimental EIP-8246 support to the Amsterdam hardfork: a contract that self-destructs in the transaction that created it keeps its balance instead of burning it.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Added the `lastFrameGas` and `snapshotGasLastFrame` cheatcodes, which also record `CREATE` and `CREATE2` frames, and deprecated `lastCallGas` and `snapshotGasLastCall` in their favour.

### Patch Changes

- [#8697](https://github.com/NomicFoundation/hardhat/pull/8697) [`8c4d435`](https://github.com/NomicFoundation/hardhat/commit/8c4d43540907e7d93153e14d9a176e433ee03476) Thanks [@kediyalua](https://github.com/kediyalua)! - Fixed the CORS headers of `hardhat node`'s JSON-RPC server to list the methods it actually serves.

- [#8690](https://github.com/NomicFoundation/hardhat/pull/8690) [`0058149`](https://github.com/NomicFoundation/hardhat/commit/0058149a39f2ac9063f140e85a7949bd7e42fff2) Thanks [@schaable](https://github.com/schaable)! - Sped up compilation by reading and writing solc's output with `JSON.parse` and `JSON.stringify` when memory allows ([#8565](https://github.com/NomicFoundation/hardhat/issues/8565)).

- [#8705](https://github.com/NomicFoundation/hardhat/pull/8705) [`5f5991b`](https://github.com/NomicFoundation/hardhat/commit/5f5991bdc39e408b76da60181aa4758b41a24553) Thanks [@izzetemredemir](https://github.com/izzetemredemir)! - Fixed config values containing "$$", "$&", "$`" or "$'" being altered when resolved, including inline values. An HD account passphrase with one of these will now derive different accounts than before.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Upgraded EDR to v0.23.0.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed Solidity stack traces not recognising `console.log` calls made through the Hardhat console address.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed the transaction `Value` in the `hardhat node` logs dropping leading zeros of the fractional part (`0.01 ETH` was logged as `0.1 ETH`) and whole amounts ending with a trailing dot.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed JSON-RPC call traces to include calls to precompiles.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed Solidity stack traces after a precompile call, so a failing precompile call is reported as a precompile error and later calls in the same function point at the right line.

- [#8710](https://github.com/NomicFoundation/hardhat/pull/8710) [`065c858`](https://github.com/NomicFoundation/hardhat/commit/065c85844a64c1199d69ef839800a51c0ee5db1e) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Fixed the default gas limit of Solidity test transactions being lowered to the EIP-7825 cap from the Amsterdam hardfork, where the cap bounds execution gas only.

- [#8669](https://github.com/NomicFoundation/hardhat/pull/8669) [`257692d`](https://github.com/NomicFoundation/hardhat/commit/257692dae6dd855686a6a76840e58dace963b1ed) Thanks [@schaable](https://github.com/schaable)! - Fixed Hardhat exiting without an error when a prompt, like the keystore password prompt, has no input to read.

- [#8572](https://github.com/NomicFoundation/hardhat/pull/8572) [`a0a52b9`](https://github.com/NomicFoundation/hardhat/commit/a0a52b9768fd861628baecc50bfeb34de03e36ba) Thanks [@sanskar717](https://github.com/sanskar717)! - Fixed a race condition in the solc downloader that would show as `spawn ... EACCES`.

- [#8642](https://github.com/NomicFoundation/hardhat/pull/8642) [`7f75efb`](https://github.com/NomicFoundation/hardhat/commit/7f75efbef5e76575418e948a2ef9f898adb513ef) Thanks [@spideydotjs](https://github.com/spideydotjs)! - Improved the error for bare-filename imports of local files (e.g. import "Token.sol"), which now suggests the equivalent relative import instead of reporting invalid npm import syntax.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@5.0.0

## 3.19.0

### Minor Changes

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`0e51fa2`](https://github.com/NomicFoundation/hardhat/commit/0e51fa2f1023894a79e62d0e11d9528f7ea75dd7) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Added experimental EIP-7976 support to the Amsterdam hardfork: the calldata floor cost rises to 64 gas per byte.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`b52d2eb`](https://github.com/NomicFoundation/hardhat/commit/b52d2ebd98677b430f42503ca9cf008de0725823) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Added experimental EIP-7981 support to the Amsterdam hardfork: access list data costs an extra 64 gas per byte.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`bb62bf6`](https://github.com/NomicFoundation/hardhat/commit/bb62bf65e3124304d905b5912b55cc1d61a214d7) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Added experimental EIP-7997 support to the Amsterdam hardfork: the deterministic `CREATE2` factory is now part of the genesis state.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`0e51fa2`](https://github.com/NomicFoundation/hardhat/commit/0e51fa2f1023894a79e62d0e11d9528f7ea75dd7) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Added experimental EIP-8024 support to the Amsterdam hardfork: the `DUPN`, `SWAPN` and `EXCHANGE` opcodes reach stack items beyond `DUP16` and `SWAP16`.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`bb62bf6`](https://github.com/NomicFoundation/hardhat/commit/bb62bf65e3124304d905b5912b55cc1d61a214d7) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Added experimental EIP-8037 support to the Amsterdam hardfork: execution gas and state gas are metered separately, and a block's `gasUsed` reports the larger.

### Patch Changes

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`bb62bf6`](https://github.com/NomicFoundation/hardhat/commit/bb62bf65e3124304d905b5912b55cc1d61a214d7) Thanks [@anaPerezGhiglia](https://github.com/kanej)! - Upgraded EDR to v0.22.2.

- [#8679](https://github.com/NomicFoundation/hardhat/pull/8679) [`63fb54a`](https://github.com/NomicFoundation/hardhat/commit/63fb54aec02a60bad1314f3946f5749dc05051e9) Thanks [@Wodann](https://github.com/Wodann)! - Excluded the templates' `node_modules` folders from the published package, which broke installation with Yarn classic.

- [#8667](https://github.com/NomicFoundation/hardhat/pull/8667) [`5793554`](https://github.com/NomicFoundation/hardhat/commit/5793554131276677b931cd0bc3a34e0607dc6040) Thanks [@schaable](https://github.com/schaable)! - Improved the errors for invalid transactions sent from local accounts.

- [#8666](https://github.com/NomicFoundation/hardhat/pull/8666) [`0295fef`](https://github.com/NomicFoundation/hardhat/commit/0295fefd4d8882afb13f9709f556ab8d78e718e8) Thanks [@schaable](https://github.com/schaable)! - Fixed locally managed accounts silently dropping the blobs of EIP-4844 transactions; sending one now throws an error.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`17133ce`](https://github.com/NomicFoundation/hardhat/commit/17133ce6f3e65ec8ab08d6129f64ab7d4afccd5e) Thanks [@kanej](https://github.com/kanej)! - Removed the remaining built-in Holesky (chain ID `17000`) hardfork history, as the network has been shut down.

- [#8680](https://github.com/NomicFoundation/hardhat/pull/8680) [`17133ce`](https://github.com/NomicFoundation/hardhat/commit/17133ce6f3e65ec8ab08d6129f64ab7d4afccd5e) Thanks [@kanej](https://github.com/kanej)! - Added the Amsterdam hardfork activation on Sepolia, so forking Sepolia uses `amsterdam` for blocks after it activates.

## 3.18.1

### Patch Changes

- [#8631](https://github.com/NomicFoundation/hardhat/pull/8631) [`d014d43`](https://github.com/NomicFoundation/hardhat/commit/d014d43b157ab8c54d1ed4d94e24e2dd98cdf68b) Thanks [@Kropiunig](https://github.com/Kropiunig)! - Fixed `edr-simulated` networks with `forking.enabled: false` starting without the chain's predeploys (e.g. OP's `GasPriceOracle` and `L1Block`, or the L1 beacon roots and history storage contracts).

- [#8636](https://github.com/NomicFoundation/hardhat/pull/8636) [`8b24451`](https://github.com/NomicFoundation/hardhat/commit/8b2445190330a18851c6deda682d0d11efd214e8) Thanks [@schaable](https://github.com/schaable)! - Fixed the formatting of errors reported while running Solidity tests.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.4.0

## 3.18.0

### Minor Changes

- [#8574](https://github.com/NomicFoundation/hardhat/pull/8574) [`e28e4f5`](https://github.com/NomicFoundation/hardhat/commit/e28e4f5ccb952913046ac4c14b09fb0db45f5b25) Thanks [@anaPerezGhiglia](https://github.com/anaPerezGhiglia)! - Removed the pre-Byzantium hardforks (`chainstart`, `homestead`, `dao`, `tangerineWhistle`, `spuriousDragon`) from the accepted `hardfork` and `hardforkHistory` values, as EDR cannot execute them.

- [#8595](https://github.com/NomicFoundation/hardhat/pull/8595) [`562cc0b`](https://github.com/NomicFoundation/hardhat/commit/562cc0b0bed2eb98822f5e302a940f9d20cccb53) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Made ethers derive secp256k1 public keys with EDR's native implementation instead of its pure-JS one, speeding up `new Wallet(secretKey)`, `Wallet.createRandom()`, HD wallet derivation and `computeAddress`.

- [#8590](https://github.com/NomicFoundation/hardhat/pull/8590) [`e2ebf54`](https://github.com/NomicFoundation/hardhat/commit/e2ebf54801eceffdcce61a705dcd2609807b51d8) Thanks [@schaable](https://github.com/schaable)! - Added Solidity test profiles, allowing test settings to vary across environments such as local development and CI.

### Patch Changes

- [#8635](https://github.com/NomicFoundation/hardhat/pull/8635) [`ad92657`](https://github.com/NomicFoundation/hardhat/commit/ad92657292c160cd7bdf8cc80a2386a0ebf83d43) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Upgraded EDR to v0.22.0.

- [#8601](https://github.com/NomicFoundation/hardhat/pull/8601) [`34087dd`](https://github.com/NomicFoundation/hardhat/commit/34087dd349e40be5bf4d5dbdce557b23b98cfefd) Thanks [@cdesch](https://github.com/cdesch)! - Improved HTTP proxy support.

- [#8616](https://github.com/NomicFoundation/hardhat/pull/8616) [`8b73917`](https://github.com/NomicFoundation/hardhat/commit/8b73917cbf830b58c773ea7580d2d30c4fb11b43) Thanks [@rome-xi](https://github.com/rome-xi)! - Fixed invalid `HTTPS_PROXY`/`HTTP_PROXY` values being reported as unexpected errors instead of a Hardhat error.

- [#8624](https://github.com/NomicFoundation/hardhat/pull/8624) [`1377eb0`](https://github.com/NomicFoundation/hardhat/commit/1377eb049a54f0b1bcb911141729356c2a2958da) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Updated `mocha` to `^12.0.0` in the `hardhat --init` mocha-ethers template project.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.1.0
  - @nomicfoundation/hardhat-utils@4.3.0

## 3.17.0

### Minor Changes

- [#8501](https://github.com/NomicFoundation/hardhat/pull/8501) [`5faee42`](https://github.com/NomicFoundation/hardhat/commit/5faee42584ec0a27454914aadf08fee6057dfd23) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Add `gasEstimationMode` config option to EDR networks, featuring a `"noInternalOutOfGas"` mode to prevent misleading `eth_estimateGas` results when internal calls run out of gas.

- [#8580](https://github.com/NomicFoundation/hardhat/pull/8580) [`8583e24`](https://github.com/NomicFoundation/hardhat/commit/8583e24c13e5fecd238734f8698867c945541f5d) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Made ethers use EDR's native Keccak-256 instead of its pure-JS one.

- [#8210](https://github.com/NomicFoundation/hardhat/pull/8210) [`024b422`](https://github.com/NomicFoundation/hardhat/commit/024b422340705f1ff5fc14b9dcc6a1f143487d86) Thanks [@renovate](https://github.com/apps/renovate)! - Update the cryptography dependencies to their latest major versions: `@noble/hashes` and `@noble/ciphers` to 2, `ethereum-cryptography` to 3, and `micro-eth-signer` to 0.19.

### Patch Changes

- [#8596](https://github.com/NomicFoundation/hardhat/pull/8596) [`0acd737`](https://github.com/NomicFoundation/hardhat/commit/0acd737df2e04781d6f035c79bfdac480e67b703) Thanks [@schaable](https://github.com/schaable)! - Fixed configuration variables to stop printing of values in error messages.

- [#8596](https://github.com/NomicFoundation/hardhat/pull/8596) [`78f613c`](https://github.com/NomicFoundation/hardhat/commit/78f613c1f390cd0d39ef239a387505bc5d5dfdad) Thanks [@schaable](https://github.com/schaable)! - Fixed error shown when an HD key cannot be derived, to only include the derivation path.

- [#8594](https://github.com/NomicFoundation/hardhat/pull/8594) [`0fc2dca`](https://github.com/NomicFoundation/hardhat/commit/0fc2dca0e12b3ed1a7491ea9e7ac934b861b31c6) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Upgrade to EDR v0.20.0.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.2.0

## 3.16.0

### Minor Changes

- [#8597](https://github.com/NomicFoundation/hardhat/pull/8597) [`6684224`](https://github.com/NomicFoundation/hardhat/commit/6684224124c48fe84904797f3c2d0c715014e64c) Thanks [@kanej](https://github.com/kanej)! - Added slang-solx compiler support as a Hardhat plugin.

## 3.15.0

### Minor Changes

- [#8457](https://github.com/NomicFoundation/hardhat/pull/8457) [`48286e0`](https://github.com/NomicFoundation/hardhat/commit/48286e0a69b49d814689073ce9897ac1b007ac19) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Improve compilation speed for Solidity test runs by porting inline configuration parsing to Rust.

- [#8541](https://github.com/NomicFoundation/hardhat/pull/8541) [`ec737a2`](https://github.com/NomicFoundation/hardhat/commit/ec737a2894162b4e59aa22dc95518deba4027003) Thanks [@kanej](https://github.com/kanej)! - The project templates have been updated to Solidity 0.8.34 and forge-std v1.16.2.

### Patch Changes

- [#8578](https://github.com/NomicFoundation/hardhat/pull/8578) [`d88f769`](https://github.com/NomicFoundation/hardhat/commit/d88f76989e90987a5e454c23f0c5f3fa2e07af6d) Thanks [@kanej](https://github.com/kanej)! - Support hyphens in compiler type names.

## 3.14.0

### Minor Changes

- [#8540](https://github.com/NomicFoundation/hardhat/pull/8540) [`99306ea`](https://github.com/NomicFoundation/hardhat/commit/99306ea3112ac97577cfdacc98f027ff3a261669) Thanks [@kanej](https://github.com/kanej)! - EDR now uses platform specific `optionalDependencies`, reducing Hardhat's install size.

### Patch Changes

- [#8514](https://github.com/NomicFoundation/hardhat/pull/8514) [`f7c6228`](https://github.com/NomicFoundation/hardhat/commit/f7c6228b057ce95309834714697c2164c14d1cd4) Thanks [@questfever](https://github.com/questfever)! - Fixed Solidity resolver containment checks for paths whose names share a prefix with the project root, a package source-name root, or `node_modules`.

- [#8540](https://github.com/NomicFoundation/hardhat/pull/8540) [`99306ea`](https://github.com/NomicFoundation/hardhat/commit/99306ea3112ac97577cfdacc98f027ff3a261669) Thanks [@kanej](https://github.com/kanej)! - Fixed missing Solidity test stack trace when `setUp()` fails and stack traces are collected with `CollectStackTraces::Always`.

- [#8500](https://github.com/NomicFoundation/hardhat/pull/8500) [`54973b2`](https://github.com/NomicFoundation/hardhat/commit/54973b2e0a10a1ba734c9eeda5ffe0aeae54fb83) Thanks [@SnowingFox](https://github.com/SnowingFox)! - Fixed the format of fuzz test counterexamples: byte array values such as `calldata`, `sender` and `address` are now printed as hexadecimal strings (e.g. `0x3e2033b3...`) instead of comma-separated byte lists.

- [#8522](https://github.com/NomicFoundation/hardhat/pull/8522) [`8640b4b`](https://github.com/NomicFoundation/hardhat/commit/8640b4b9b7938e539cb35158445da1cd7d5bd92d) Thanks [@JasonColapietro](https://github.com/JasonColapietro)! - Remove Holesky testnet (chain id 17000) as a supported chain as it has been shut down.

- [#8488](https://github.com/NomicFoundation/hardhat/pull/8488) [`edd1069`](https://github.com/NomicFoundation/hardhat/commit/edd1069ad5d2f17e164eb0e8871457a88855cb94) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Stores gas snapshot cheatcode values as raw strings and calculates diffs using BigInt.

## 3.13.0

### Minor Changes

- [#8453](https://github.com/NomicFoundation/hardhat/pull/8453) [`38b9f2d`](https://github.com/NomicFoundation/hardhat/commit/38b9f2d909563d7f37d0eb528e995bf7d1c577f5) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Add a fallback value for `configVariable`.

- [#8487](https://github.com/NomicFoundation/hardhat/pull/8487) [`7b7af19`](https://github.com/NomicFoundation/hardhat/commit/7b7af198a19220d3ac4b99f79cdfa9f3e525e59b) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added a `--tolerance` option to `--snapshot-check` in Solidity tests, allowing snapshot values to drift by a given percentage before the check fails.

### Patch Changes

- [#8486](https://github.com/NomicFoundation/hardhat/pull/8486) [`2ccd059`](https://github.com/NomicFoundation/hardhat/commit/2ccd0594df6f4202d8e4bc0200924acc9c8cd21c) Thanks [@Kropiunig](https://github.com/Kropiunig)! - Fixed the EDR network config validation rejecting `mining.interval: 0`, a valid value which disables interval mining.

- [#8490](https://github.com/NomicFoundation/hardhat/pull/8490) [`22667f6`](https://github.com/NomicFoundation/hardhat/commit/22667f6c961f5ab030f2e1c447e1b2e4a6714ee0) Thanks [@kanej](https://github.com/kanej)! - Added detection and custom error for failed native binding loads (`HHE27`) of `@nomicfoundation/edr` or `@nomicfoundation/solidity-analyzer`.

- [#8454](https://github.com/NomicFoundation/hardhat/pull/8454) [`47793de`](https://github.com/NomicFoundation/hardhat/commit/47793de9fe0326ac1c29b5daca4653f3f5770de6) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Only collect Solidity test stack traces at verbosity level 5 (-vvvvv) and above, fixing excessive memory usage when running large test suites with -vvv/-vvvv.

## 3.12.0

### Minor Changes

- [#8442](https://github.com/NomicFoundation/hardhat/pull/8442) [`4904c72`](https://github.com/NomicFoundation/hardhat/commit/4904c726c3356e904911f8615d8f0b0bf0a76942) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Support test name filter negation (--grep-exclude) for Solidity and Mocha tests.

- [#8472](https://github.com/NomicFoundation/hardhat/pull/8472) [`2a66c2e`](https://github.com/NomicFoundation/hardhat/commit/2a66c2e9f436dbef2e5cae4d25f0fe8756f45062) Thanks [@kanej](https://github.com/kanej)! - Added experimental EIP-7843 support to the Amsterdam hardfork: blocks now include the `slotNumber` header field, and the `SLOTNUM` (`0x4b`) opcode returns it. EDR has no consensus layer, so the value is simulated: it increments by one per mined block, starting at 0 on a new chain, or from the forked block's slot number when forking.

### Patch Changes

- [#8464](https://github.com/NomicFoundation/hardhat/pull/8464) [`b2b69f7`](https://github.com/NomicFoundation/hardhat/commit/b2b69f75651af9bcee3de492e760bb5a15058f09) Thanks [@nishant-uxs](https://github.com/nishant-uxs)! - Prefer environment variables over configurationVariables hooks when resolving config vars.

- [#8474](https://github.com/NomicFoundation/hardhat/pull/8474) [`49cc2f0`](https://github.com/NomicFoundation/hardhat/commit/49cc2f085aeb402c3bfe10a1c7fadf5325535128) Thanks [@Wodann](https://github.com/Wodann)! - Report chain type to Google Analytics

- [#8458](https://github.com/NomicFoundation/hardhat/pull/8458) [`0c60e08`](https://github.com/NomicFoundation/hardhat/commit/0c60e08bec545460ced3aac1ce702a23c5e18a31) Thanks [@schaable](https://github.com/schaable)! - Fixed project initialization so that compilation and build output directories are never copied from a template into a new project.

- [#8472](https://github.com/NomicFoundation/hardhat/pull/8472) [`2a66c2e`](https://github.com/NomicFoundation/hardhat/commit/2a66c2e9f436dbef2e5cae4d25f0fe8756f45062) Thanks [@kanej](https://github.com/kanej)! - Fixed empty stack traces on Solidity test failures when running with `-vvv` or above.

- [#8472](https://github.com/NomicFoundation/hardhat/pull/8472) [`2a66c2e`](https://github.com/NomicFoundation/hardhat/commit/2a66c2e9f436dbef2e5cae4d25f0fe8756f45062) Thanks [@kanej](https://github.com/kanej)! - Fixed missing stack traces when an invariant already fails on its initial check, when running with `-vvv` or above.

- [#8470](https://github.com/NomicFoundation/hardhat/pull/8470) [`341807c`](https://github.com/NomicFoundation/hardhat/commit/341807ca0d5cb480abf360f264829c43aad053c2) Thanks [@kanej](https://github.com/kanej)! - Update the `chokidar` runtime dependency to its latest major version.

- [#8470](https://github.com/NomicFoundation/hardhat/pull/8470) [`4a71543`](https://github.com/NomicFoundation/hardhat/commit/4a715439373bc3fe5ebe3f62d4b16366432a6e8e) Thanks [@kanej](https://github.com/kanej)! - Update the `p-map` dependency.

- [#8461](https://github.com/NomicFoundation/hardhat/pull/8461) [`841423a`](https://github.com/NomicFoundation/hardhat/commit/841423a913e25591a83458b39738e3e8aa5b81bc) Thanks [@kanej](https://github.com/kanej)! - Reduce installation warnings with updated dependencies.

## 3.11.1

### Patch Changes

- [#8451](https://github.com/NomicFoundation/hardhat/pull/8451) [`5c9d4a4`](https://github.com/NomicFoundation/hardhat/commit/5c9d4a4e0fd6c53a4c39b3629d635888da467d72) Thanks [@kanej](https://github.com/kanej)! - Remove Hardhat 2 option from init process

- [#8452](https://github.com/NomicFoundation/hardhat/pull/8452) [`724b7cd`](https://github.com/NomicFoundation/hardhat/commit/724b7cd281411b3d995cda754747c7f508e56e5b) Thanks [@kanej](https://github.com/kanej)! - Fixed Solidity source classification so that a directory listed in both `paths.sources.solidity` and `paths.tests.solidity` is treated as a source.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.6

## 3.11.0

### Minor Changes

- [#8447](https://github.com/NomicFoundation/hardhat/pull/8447) [`dff401d`](https://github.com/NomicFoundation/hardhat/commit/dff401dea894eeb7c6a59f1d2aaea7158c106ea8) Thanks [@kanej](https://github.com/kanej)! - Added experimental EIP-7778 support to the Amsterdam hardfork: a block's `gasUsed` excludes gas refunds; transaction receipts are unchanged.

- [#8447](https://github.com/NomicFoundation/hardhat/pull/8447) [`dff401d`](https://github.com/NomicFoundation/hardhat/commit/dff401dea894eeb7c6a59f1d2aaea7158c106ea8) Thanks [@kanej](https://github.com/kanej)! - Added experimental EIP-7928 support to the Amsterdam hardfork: blocks on Amsterdam now include the `blockAccessListHash` header field. The value is simulated, not the real `keccak256(rlp(blockAccessList))`.

### Patch Changes

- [#8447](https://github.com/NomicFoundation/hardhat/pull/8447) [`dff401d`](https://github.com/NomicFoundation/hardhat/commit/dff401dea894eeb7c6a59f1d2aaea7158c106ea8) Thanks [@kanej](https://github.com/kanej)! - Fixed JSON-RPC provider call traces omitting event logs (https://github.com/NomicFoundation/edr/issues/1542)

## 3.10.0

### Minor Changes

- [#8431](https://github.com/NomicFoundation/hardhat/pull/8431) [`39c93e4`](https://github.com/NomicFoundation/hardhat/commit/39c93e4cabbbdefc1184a426757318f370f93930) Thanks [@anaPerezGhiglia](https://github.com/anaPerezGhiglia)! - Add support for the new experimental `amsterdam` L1 hardfork, which currently implements EIP-7708 (ETH transfers emit logs).

### Patch Changes

- [#8421](https://github.com/NomicFoundation/hardhat/pull/8421) [`1ab0408`](https://github.com/NomicFoundation/hardhat/commit/1ab04089c2eca31e611bbb3170bfdee7ced27533) Thanks [@BROCCOLO1D](https://github.com/BROCCOLO1D)! - Fix `SolidityBuildSystem#compileBuildInfo` so build infos produced by non-solc compiler types are replayed through the Solidity compiler hooks.

- [#8414](https://github.com/NomicFoundation/hardhat/pull/8414) [`6ba2bf3`](https://github.com/NomicFoundation/hardhat/commit/6ba2bf38b5d3b7cfd9f081b61dba50503694ce0e) Thanks [@goutamadwant](https://github.com/goutamadwant)! - Fixed Solidity tests failing to run in projects with very large compilation outputs.

- [#8438](https://github.com/NomicFoundation/hardhat/pull/8438) [`d8d2eb7`](https://github.com/NomicFoundation/hardhat/commit/d8d2eb7088584d57eb607523e554702dfe6f1fc6) Thanks [@kanej](https://github.com/kanej)! - Fixed the `hardhat node` task so the `--chain-id`, `--fork`, and `--fork-block-number` CLI options are applied to the network again.

- [#8417](https://github.com/NomicFoundation/hardhat/pull/8417) [`eb4826a`](https://github.com/NomicFoundation/hardhat/commit/eb4826af89d5eac02cafc2d3826f3888ea04a80b) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Fix a bug where the EIP-712 collector throws for a struct of the same name in a source file the user didn't include.

- [#8443](https://github.com/NomicFoundation/hardhat/pull/8443) [`b5674ea`](https://github.com/NomicFoundation/hardhat/commit/b5674ea544361ff221b123e3d2ca95bb8432c27f) Thanks [@Kropiunig](https://github.com/Kropiunig)! - Fixed the HD wallet derivation-path validator so malformed paths containing stray colons (e.g. `m:/44'/60'/0'/0`) are rejected with the `INVALID_HD_PATH` error.

- [#8411](https://github.com/NomicFoundation/hardhat/pull/8411) [`5eb4f0e`](https://github.com/NomicFoundation/hardhat/commit/5eb4f0e1184e85c4e0d640f00a724bb525dfd139) Thanks [@BROCCOLO1D](https://github.com/BROCCOLO1D)! - Support Solidity test `memoryLimit` and fuzz/invariant `timeout` config options.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.5
  - @nomicfoundation/hardhat-errors@3.0.17

## 3.9.1

### Patch Changes

- [#8234](https://github.com/NomicFoundation/hardhat/pull/8234) [`81871fd`](https://github.com/NomicFoundation/hardhat/commit/81871fd838c75b136c3a88813b06ac1d59a8c200) Thanks [@tenderdeve](https://github.com/tenderdeve)! - Explain the unsupported cheatcode `eip712HashType(string,string)` and point to the documentation for the alternative instead.

- [#8400](https://github.com/NomicFoundation/hardhat/pull/8400) [`2f48724`](https://github.com/NomicFoundation/hardhat/commit/2f487248346364b235f5546df9a033b7dca8f395) Thanks [@kanej](https://github.com/kanej)! - Support setting the transaction gas cap in Solidity Tests

- [#8367](https://github.com/NomicFoundation/hardhat/pull/8367) [`82d00fc`](https://github.com/NomicFoundation/hardhat/commit/82d00fcc7d5d3539e6dd123d893e645e42bd3645) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Lazy load dependencies to optimize bootstrap time

- [#8391](https://github.com/NomicFoundation/hardhat/pull/8391) [`f3c5727`](https://github.com/NomicFoundation/hardhat/commit/f3c5727d9df507135a37e782ea1c032fdc31c588) Thanks [@schaable](https://github.com/schaable)! - Make `hardhat test solidity --snapshot-check` read-only. It no longer rewrites or deletes `.gas-snapshot` or `snapshots/*.json` files, and instead reports differences. The command now fails when a stored gas value differs from the current one, or when no baseline exists, with a hint to run `--snapshot`.

- [#8332](https://github.com/NomicFoundation/hardhat/pull/8332) [`e542a48`](https://github.com/NomicFoundation/hardhat/commit/e542a4850833ab1a583021bb0ee8a78530cb0be5) Thanks [@gultekinmakif](https://github.com/gultekinmakif)! - Fixed a crash that could occur when a network returned an unexpected response while resolving the default sender account

- [#8385](https://github.com/NomicFoundation/hardhat/pull/8385) [`946e379`](https://github.com/NomicFoundation/hardhat/commit/946e379e47c1a65f95126720a80fece22fe5fd72) Thanks [@BROCCOLO1D](https://github.com/BROCCOLO1D)! - When a Hardhat 2 plugin calls an API that no longer exists in Hardhat 3, the error now names the specific API that was used and explains how to migrate it to Hardhat 3.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.16
  - @nomicfoundation/hardhat-utils@4.1.4

## 3.9.0

### Minor Changes

- [#8380](https://github.com/NomicFoundation/hardhat/pull/8380) [`0fd498d`](https://github.com/NomicFoundation/hardhat/commit/0fd498df67fbdefe5ca16c77019f94715bf0401f) Thanks [@kanej](https://github.com/kanej)! - Added support for `coverage.skipFiles`, a list of globs of Solidity files to exclude from coverage instrumentation and reporting during a `--coverage` run.

### Patch Changes

- [#8383](https://github.com/NomicFoundation/hardhat/pull/8383) [`1660f1e`](https://github.com/NomicFoundation/hardhat/commit/1660f1e8078a1eca1de27b9256b5adcb6deb37b3) Thanks [@schaable](https://github.com/schaable)! - Fixed an intermittent "Provider for provided chain type does not exist" error that could occur when multiple network connections were created concurrently.

- [#8371](https://github.com/NomicFoundation/hardhat/pull/8371) [`287620e`](https://github.com/NomicFoundation/hardhat/commit/287620efca6d5459cbccd5df020e08f830df8449) Thanks [@gultekinmakif](https://github.com/gultekinmakif)! - Account overrides that share an address with the network's built-in genesis accounts are now correctly merged into a single genesis entry.

- [#8375](https://github.com/NomicFoundation/hardhat/pull/8375) [`931a5f0`](https://github.com/NomicFoundation/hardhat/commit/931a5f0699d310965b338a773f5a69c1dbcb2ec3) Thanks [@schaable](https://github.com/schaable)! - Suppressed the solc initcode size warning for Solidity test contracts and when running under `--coverage`.

- [#8372](https://github.com/NomicFoundation/hardhat/pull/8372) [`5f6aff2`](https://github.com/NomicFoundation/hardhat/commit/5f6aff268841e947a2dd32a72a18885adf3d78de) Thanks [@gultekinmakif](https://github.com/gultekinmakif)! - Improved validation for `initialDate` network configuration. Invalid `Date` objects and unparseable date `string`s are now rejected during config loading rather than causing a runtime error later.

## 3.8.0

### Minor Changes

- [#8339](https://github.com/NomicFoundation/hardhat/pull/8339) [`f21390f`](https://github.com/NomicFoundation/hardhat/commit/f21390fe78773d8ba514cd4a64954220437293e3) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Added `definePlugin`, a new helper exported from `hardhat/plugins`. Plugin authors should wrap their plugin literal with it so the default export of their `index` module becomes:

  ```ts
  import type { HardhatPlugin } from "hardhat/types/plugins";

  import { definePlugin } from "hardhat/plugins";

  const hardhatPlugin: HardhatPlugin = definePlugin({
    id: "my-plugin",
    // ...
  });

  export default hardhatPlugin;
  ```

  `definePlugin` returns its argument unchanged and, as a side effect, registers the plugin's id in a process-wide registry of loaded plugins. Hardhat's CLI uses that registry to warn when a plugin is imported but missing from the user's `plugins` array.

- [#8339](https://github.com/NomicFoundation/hardhat/pull/8339) [`19c6927`](https://github.com/NomicFoundation/hardhat/commit/19c6927372fb39c4c4f0afe37895c738abbde237) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Hardhat now warns when a plugin is imported in your Hardhat config file but missing from the `plugins` array. The warning is printed to stderr after the runtime environment is created, listing the offending plugins and pointing the user at the fix.

  If your Hardhat config file is written in TypeScript, for the warning to be reliable your project's `tsconfig.json` must enable `verbatimModuleSyntax: true`. Without it, TypeScript deletes unused default-value imports, so an unused plugin can't be detected.

### Patch Changes

- [#8336](https://github.com/NomicFoundation/hardhat/pull/8336) [`86bfe66`](https://github.com/NomicFoundation/hardhat/commit/86bfe66b9b73c52649be2207b00b315a3b758f25) Thanks [@Wodann](https://github.com/Wodann)! - - Fixed default gas limit of Solidity test runner when a custom transaction gas cap (EIP-7825) or block gas limit is specified

  - Fixed process deadlock/hang when dropping a provider with interval mining and logging enabled
  - Print more detailed error descriptions for EVM, invariant fuzz, and cheatcode errors

- [#8345](https://github.com/NomicFoundation/hardhat/pull/8345) [`9d5b96c`](https://github.com/NomicFoundation/hardhat/commit/9d5b96c59b4b84db549fff18144e6d0c8b129901) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add `.solidityStack` property to the `SolidityError` exceptions generated by EDR

- [#8365](https://github.com/NomicFoundation/hardhat/pull/8365) [`dbb689b`](https://github.com/NomicFoundation/hardhat/commit/dbb689b94925a949c554708d7ded2d9dde074270) Thanks [@kanej](https://github.com/kanej)! - Suppress the solc contract size warning for Solidity test files.

- [#8368](https://github.com/NomicFoundation/hardhat/pull/8368) [`2e2ba99`](https://github.com/NomicFoundation/hardhat/commit/2e2ba996cc7c8a3056da3352defeb9cc9eba0cb2) Thanks [@kanej](https://github.com/kanej)! - Fixed the `build` task attempting to download a compiler even though a `path` to a local compiler is configured.

- [#8339](https://github.com/NomicFoundation/hardhat/pull/8339) [`25cea9f`](https://github.com/NomicFoundation/hardhat/commit/25cea9f9789c56d3e43f1cc8f0f7a34adde89605) Thanks [@alcuadrado](https://github.com/alcuadrado)! - The sample projects initialized with `hardhat --init` now set `verbatimModuleSyntax: true` in their `tsconfig.json`. This ensures that plugin imports in `hardhat.config.ts` are actually evaluated at runtime, which is required for the new "imported but unused plugin" warning to work reliably.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.15

## 3.7.0

### Minor Changes

- [#8200](https://github.com/NomicFoundation/hardhat/pull/8200) [`ce430ac`](https://github.com/NomicFoundation/hardhat/commit/ce430ac97113e743ff6b2d34105f1ebde90d0d91) Thanks [@tenderdeve](https://github.com/tenderdeve)! - Hardhat 3 is now stable, the "Beta" wording is being dropped from the `hardhat --init` process and project templates.

## 3.6.0

### Minor Changes

- [#8327](https://github.com/NomicFoundation/hardhat/pull/8327) [`dee44f6`](https://github.com/NomicFoundation/hardhat/commit/dee44f69cafb9a11b702abe73e6215a954f16937) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add a `cleanupArtifacts` option to `SolidityBuildSystem#build`. When `true`, the build system runs `cleanupArtifacts` against the build's root file paths after a successful build, deleting orphan artifacts and unreachable build-info files for the scope.

- [#8327](https://github.com/NomicFoundation/hardhat/pull/8327) [`dee44f6`](https://github.com/NomicFoundation/hardhat/commit/dee44f69cafb9a11b702abe73e6215a954f16937) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Deprecate the following `SolidityHooks`: `getCompiler`, `onCleanUpArtifacts`, `preprocessProjectFileBeforeBuilding`, `preprocessSolcInputBeforeBuilding`, `readSourceFile`, `invokeSolc`, and `readNpmPackageRemappings`. They will be removed in a future release.

  Use `processArtifactsAfterSuccessfulBuild` instead of `onCleanUpArtifacts`, and `getCompilationJobErrors` instead of `invokeSolc`.

- [#8327](https://github.com/NomicFoundation/hardhat/pull/8327) [`dee44f6`](https://github.com/NomicFoundation/hardhat/commit/dee44f69cafb9a11b702abe73e6215a954f16937) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add `SolidityHooks#getCompilationJobErrors` hook, which lets plugins process the compiler output errors of a compilation job before they are reported to the user.

- [#8327](https://github.com/NomicFoundation/hardhat/pull/8327) [`dee44f6`](https://github.com/NomicFoundation/hardhat/commit/dee44f69cafb9a11b702abe73e6215a954f16937) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add `SolidityHooks#processArtifactsAfterSuccessfulBuild` hook to let plugins post-process the artifacts. The hook receives the resolved build options as a new exported `ResolvedBuildOptions` type.

### Patch Changes

- [#8327](https://github.com/NomicFoundation/hardhat/pull/8327) [`dee44f6`](https://github.com/NomicFoundation/hardhat/commit/dee44f69cafb9a11b702abe73e6215a954f16937) Thanks [@alcuadrado](https://github.com/alcuadrado)! - `SolidityBuildSystem#cleanupArtifacts` now returns the list of artifact paths that remain after the cleanup.

- [#8335](https://github.com/NomicFoundation/hardhat/pull/8335) [`a4bf547`](https://github.com/NomicFoundation/hardhat/commit/a4bf547bd7bc7d60e63fc31efc3dd27edb197b78) Thanks [@gultekinmakif](https://github.com/gultekinmakif)! - Allow STRING_WITHOUT_DEFAULT and FILE_WITHOUT_DEFAULT as positional arguments

- [#8326](https://github.com/NomicFoundation/hardhat/pull/8326) [`959f2e1`](https://github.com/NomicFoundation/hardhat/commit/959f2e1989c4bcbff05f717b33a2df1098f67616) Thanks [@kanej](https://github.com/kanej)! - Fixed `hardhat flatten` silently producing a misleading output for projects with cyclic Solidity dependencies.

- [#8262](https://github.com/NomicFoundation/hardhat/pull/8262) [`d3ba170`](https://github.com/NomicFoundation/hardhat/commit/d3ba17006874715de86194c6a136cd0b7afb9bc4) Thanks [@fvictorio](https://github.com/fvictorio)! - Add AGENTS.md and agentic skills to sample projects

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.3
  - @nomicfoundation/hardhat-errors@3.0.14

## 3.5.1

### Patch Changes

- [#8316](https://github.com/NomicFoundation/hardhat/pull/8316) [`971a135`](https://github.com/NomicFoundation/hardhat/commit/971a135becc86dea7a3039148b55d0774c7c26a0) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Fix `hardhat --init` when used with pnpm 11

- [#8302](https://github.com/NomicFoundation/hardhat/pull/8302) [`fb99caa`](https://github.com/NomicFoundation/hardhat/commit/fb99caa5b9bf75ffa70d2488112755b8de94e7a3) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Suppress solc warnings that are direct side effects of `--coverage` instrumentation.

- [#8315](https://github.com/NomicFoundation/hardhat/pull/8315) [`90650fd`](https://github.com/NomicFoundation/hardhat/commit/90650fd841a800adecdae011c196c8ec83a1a053) Thanks [@schaable](https://github.com/schaable)! - Improved error messages for common migration errors.

## 3.5.0

### Minor Changes

- [#8301](https://github.com/NomicFoundation/hardhat/pull/8301) [`793cc84`](https://github.com/NomicFoundation/hardhat/commit/793cc84d311ff96b1725f5b83a0063b9a28e3d19) Thanks [@kanej](https://github.com/kanej)! - Disable transaction gas cap and block gas limit when running tests under `--coverage`.

- [#8270](https://github.com/NomicFoundation/hardhat/pull/8270) [`cf2823b`](https://github.com/NomicFoundation/hardhat/commit/cf2823b5ec9b5e6427c874636393a5ffcb70f412) Thanks [@schaable](https://github.com/schaable)! - Solidity test configuration now also accepts `{ profiles: { default: ... } }`. Only the `default` profile is currently supported, other profile names will be supported in a future release. The previous flat shape continues to work unchanged.

  The resolved `HardhatConfig.test.solidity` is now profile-keyed: read per-profile fields at `hre.config.test.solidity.profiles.default.*` instead of `hre.config.test.solidity.*`. Plugins that read the resolved Solidity test config need to be updated.

### Patch Changes

- [#8298](https://github.com/NomicFoundation/hardhat/pull/8298) [`83b1ae1`](https://github.com/NomicFoundation/hardhat/commit/83b1ae1bdc3b941f9e15f9d2d92cadf88f7a8747) Thanks [@Wodann](https://github.com/Wodann)! - - Fixed a bug when using a test filter where the `setUp` function would be run for empty test suites

  - Fixed a bug where snapshot cheatcodes would throw an error if names were invalid
  - Fixed coverage instrumentation interfering with the single-call `vm.prank` cheatcode
  - Added support for instrumentation of Solidity 0.8.35

- [#8264](https://github.com/NomicFoundation/hardhat/pull/8264) [`8452f97`](https://github.com/NomicFoundation/hardhat/commit/8452f9726205540e1684d3f8458bfd145e790226) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Export `./package.json` so consumers can import the package's manifest.

- [#8310](https://github.com/NomicFoundation/hardhat/pull/8310) [`9f394ec`](https://github.com/NomicFoundation/hardhat/commit/9f394ec7547cf7dd3392aeb826fca96b9c0aca28) Thanks [@js360000](https://github.com/js360000)! - Fix JSON-RPC `error.data` shape for revert errors (code 3): return the raw revert hex string directly instead of a `{ message, txHash, data }` wrapper object. This matches the geth/anvil/EVM-node convention that client tooling (viem, ethers, web3.js) relies on when decoding custom errors. Closes [#8075](https://github.com/NomicFoundation/hardhat/issues/8075).

- [#8269](https://github.com/NomicFoundation/hardhat/pull/8269) [`045cb8d`](https://github.com/NomicFoundation/hardhat/commit/045cb8d46162f07b51cc08e91395a196ee42d07c) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Always load the builtin plugins' type extensions

- [#8243](https://github.com/NomicFoundation/hardhat/pull/8243) [`08805db`](https://github.com/NomicFoundation/hardhat/commit/08805db44549f1ee2175854a456d94a849e7a839) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Support EIP-712 cheatcodes in Solidity Test.

- [#8301](https://github.com/NomicFoundation/hardhat/pull/8301) [`793cc84`](https://github.com/NomicFoundation/hardhat/commit/793cc84d311ff96b1725f5b83a0063b9a28e3d19) Thanks [@kanej](https://github.com/kanej)! - Respect user config for `allowUnlimitedContractSize` when running under `--coverage`.

- [#8259](https://github.com/NomicFoundation/hardhat/pull/8259) [`1d1204f`](https://github.com/NomicFoundation/hardhat/commit/1d1204fe9baa8221d6c32025ffb2d51b67745b19) Thanks [@kanej](https://github.com/kanej)! - Fixed build overrides not being respected when running `compile`

- [#8188](https://github.com/NomicFoundation/hardhat/pull/8188) [`d48bbfd`](https://github.com/NomicFoundation/hardhat/commit/d48bbfd86c22f5dfaaee7e926814ace0db20f320) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add `--init --template <template-name>` to initialize projects in a non-interactive way. Also add `--init --templates` to get the list of template names.

- [#8290](https://github.com/NomicFoundation/hardhat/pull/8290) [`3a15b11`](https://github.com/NomicFoundation/hardhat/commit/3a15b11b4f4f4987b60ea09d2252dfddbe2f430a) Thanks [@gultekinmakif](https://github.com/gultekinmakif)! - Fixed `abstract` contracts being picked up as test suites by the Solidity test runner ([#8203](https://github.com/NomicFoundation/hardhat/issues/8203)).

- [#8266](https://github.com/NomicFoundation/hardhat/pull/8266) [`325bae1`](https://github.com/NomicFoundation/hardhat/commit/325bae178dd5278f995d591516e3937d5590de4d) Thanks [@schaable](https://github.com/schaable)! - Sanitized snapshot cheatcode group names to avoid issues when persisting them to disk. A warning is shown when a group is renamed suggesting the user to update their snapshot group names to match the on-disk names.

- [#8312](https://github.com/NomicFoundation/hardhat/pull/8312) [`76c15ff`](https://github.com/NomicFoundation/hardhat/commit/76c15ffb080978aea82a198b990b34a2d9d91c99) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Update the Hardhat 3 TypeScript project templates for TypeScript 6.

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.13
  - @nomicfoundation/hardhat-utils@4.1.2
  - @nomicfoundation/hardhat-vendored@3.0.4
  - @nomicfoundation/hardhat-zod-utils@3.0.5

## 3.4.5

### Patch Changes

- [#8253](https://github.com/NomicFoundation/hardhat/pull/8253) [`4aeed16`](https://github.com/NomicFoundation/hardhat/commit/4aeed168afeeb3305a0841605cf2ff5ed20d54a4) Thanks [@schaable](https://github.com/schaable)! - Fix compilation artifacts accidentally being deleted when their path contains an intermediate directory whose name ends in `.sol`.

- [#8191](https://github.com/NomicFoundation/hardhat/pull/8191) [`2a4ae8e`](https://github.com/NomicFoundation/hardhat/commit/2a4ae8e7dc78cabbe8b17bec778952f0124f9759) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Update how type extensions are handled to optimize the bootstrap process of Hardhat.

- [#8190](https://github.com/NomicFoundation/hardhat/pull/8190) [`2443073`](https://github.com/NomicFoundation/hardhat/commit/24430736fdec068d29895156d7789c4e91b6c678) Thanks [@anaPerezGhiglia](https://github.com/anaPerezGhiglia)! - Bump EDR version to `0.12.0-next.32`.

- [#8228](https://github.com/NomicFoundation/hardhat/pull/8228) [`417bbf9`](https://github.com/NomicFoundation/hardhat/commit/417bbf9f5d8ee4f9e19788aa40571452d36086d2) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Small performance optimizations

- [#8229](https://github.com/NomicFoundation/hardhat/pull/8229) [`a4d106e`](https://github.com/NomicFoundation/hardhat/commit/a4d106e78faf6278747ff526a31d9c26ec92a2ec) Thanks [@schaable](https://github.com/schaable)! - Add `isolate` and `evmVersion` to the Solidity test inline configuration.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.1

## 3.4.4

### Patch Changes

- [#8213](https://github.com/NomicFoundation/hardhat/pull/8213) [`448da88`](https://github.com/NomicFoundation/hardhat/commit/448da88c9a221576c212d3a7e8eb5cc124087d70) Thanks [@kanej](https://github.com/kanej)! - Reduced internal memory usage during coverage test runs ([#8213](https://github.com/NomicFoundation/hardhat/pull/8213))

- [#8197](https://github.com/NomicFoundation/hardhat/pull/8197) [`d3cb008`](https://github.com/NomicFoundation/hardhat/commit/d3cb0080e1a7a44cbfddfae879aa8bc23cfe818b) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Update the error reporting logic to reduce noise

## 3.4.3

### Patch Changes

- [#8196](https://github.com/NomicFoundation/hardhat/pull/8196) [`b669814`](https://github.com/NomicFoundation/hardhat/commit/b6698146abc87aaa6b2b2f18c830a01dba9b6daa) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Improve error messages in common failures

- [#8196](https://github.com/NomicFoundation/hardhat/pull/8196) [`73436aa`](https://github.com/NomicFoundation/hardhat/commit/73436aaa1ddac805f8d855627b5b40ad69cf7d2e) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Export missing error types

- [#8195](https://github.com/NomicFoundation/hardhat/pull/8195) [`79205cc`](https://github.com/NomicFoundation/hardhat/commit/79205cc7dc5c89e88438ac0db8fd812720d07df2) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Replace `chalk` with `util.styleText`.

- [#8224](https://github.com/NomicFoundation/hardhat/pull/8224) [`3614c02`](https://github.com/NomicFoundation/hardhat/commit/3614c0241250ad210a1eb608e9a39482d34b6ce7) Thanks [@schaable](https://github.com/schaable)! - Add a `fuzz.showLogs` option to the Solidity test config to display `console.log` output from fuzz tests.

- [#8218](https://github.com/NomicFoundation/hardhat/pull/8218) [`32f2b59`](https://github.com/NomicFoundation/hardhat/commit/32f2b5970e870a38db5e4e5b184038faf6052a0f) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Fix `hardhat test solidity --no-compile` failing with `SELECTED_TEST_FILES_NOT_COMPILED` when no test files are specified.

- [#8139](https://github.com/NomicFoundation/hardhat/pull/8139) [`536b745`](https://github.com/NomicFoundation/hardhat/commit/536b745d041a252601d6feebdbf7d9473accd78c) Thanks [@anaPerezGhiglia](https://github.com/anaPerezGhiglia)! - Bumped EDR version to [`0.12.0-next.31`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.31)

- [#8199](https://github.com/NomicFoundation/hardhat/pull/8199) [`2cb91f1`](https://github.com/NomicFoundation/hardhat/commit/2cb91f12e7a43e9f883a3451fafc7b7283511c05) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add LPT scheduling to the Solidity build system

- [#8219](https://github.com/NomicFoundation/hardhat/pull/8219) [`2cad309`](https://github.com/NomicFoundation/hardhat/commit/2cad309eb8d35fcc5d2aba5d75a5af4d63d50508) Thanks [@schaable](https://github.com/schaable)! - Improved performance by replacing the semver dependency with a lightweight in-tree implementation.

- [#8207](https://github.com/NomicFoundation/hardhat/pull/8207) [`d594209`](https://github.com/NomicFoundation/hardhat/commit/d59420968bffca83e1ad2712c6881d19cc7e1a99) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Improved performance by replacing the debug logging library with a lightweight in-tree implementation.

- [#8189](https://github.com/NomicFoundation/hardhat/pull/8189) [`b5ca1ae`](https://github.com/NomicFoundation/hardhat/commit/b5ca1aee1eb2571ec23f54ac8a9b2c39a90361c6) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Introduce a TrueCasePathResolver class to optimize repeated filesystem casing resolution

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.1.0
  - @nomicfoundation/hardhat-errors@3.0.12
  - @nomicfoundation/hardhat-vendored@3.0.3

## 3.4.2

### Patch Changes

- [#8177](https://github.com/NomicFoundation/hardhat/pull/8177) [`7cab964`](https://github.com/NomicFoundation/hardhat/commit/7cab96452b81d0f96053ec26a038f3bc13e62d1b) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize the `HookManager` and the `coverage` plugin

- [#8187](https://github.com/NomicFoundation/hardhat/pull/8187) [`8f6a418`](https://github.com/NomicFoundation/hardhat/commit/8f6a418203e78b699ca1a4d9b498d13a428e71f6) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Improved the logic for handling `Node.js` versions that fall below the minimum requirement.

- [#8183](https://github.com/NomicFoundation/hardhat/pull/8183) [`88f8d59`](https://github.com/NomicFoundation/hardhat/commit/88f8d59a947bd0a2045effd84d518d9e5a109e6d) Thanks [@schaable](https://github.com/schaable)! - Speed up startup by loading the coverage manager only when --coverage is set.

- [#8183](https://github.com/NomicFoundation/hardhat/pull/8183) [`82208ba`](https://github.com/NomicFoundation/hardhat/commit/82208baeba7847820810b1d3c7b2aa149f9688c0) Thanks [@schaable](https://github.com/schaable)! - Speed up HRE creation by loading user-interruption support only when it's first used.

- [#8175](https://github.com/NomicFoundation/hardhat/pull/8175) [`eeea0aa`](https://github.com/NomicFoundation/hardhat/commit/eeea0aa3ebde0eca139bcdf74794252cad68500d) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Restructure the imports of the network-manager.

- [#8183](https://github.com/NomicFoundation/hardhat/pull/8183) [`baa9c9a`](https://github.com/NomicFoundation/hardhat/commit/baa9c9a5f9fc1a18afc23cb0bf1c5831dccd13c5) Thanks [@schaable](https://github.com/schaable)! - Speed up startup by loading the gas-analytics manager only when --gas-stats or --gas-stats-json is set.

- [#8180](https://github.com/NomicFoundation/hardhat/pull/8180) [`4122faa`](https://github.com/NomicFoundation/hardhat/commit/4122faa3da2b588d83f2c94574f04ae2abd2e723) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize file system traversal helpers

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.5

## 3.4.1

### Patch Changes

- [#8142](https://github.com/NomicFoundation/hardhat/pull/8142) [`a997091`](https://github.com/NomicFoundation/hardhat/commit/a997091fe104cc4c96abadae8895d8068cff0201) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Make `node:test` sequential by default and run test files in the same process (`isolation: "none"`).

- [#8173](https://github.com/NomicFoundation/hardhat/pull/8173) [`1a01f9b`](https://github.com/NomicFoundation/hardhat/commit/1a01f9ba842311bec890c1e59e4b52345b1ef74f) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Improve error reporter

- [#8176](https://github.com/NomicFoundation/hardhat/pull/8176) [`13e46b2`](https://github.com/NomicFoundation/hardhat/commit/13e46b2e5a481a964dfd88041277e026308208b7) Thanks [@kanej](https://github.com/kanej)! - Fixed compilation error check to ignore ambiguous warnings ([#8176](https://github.com/NomicFoundation/hardhat/pull/8176))

- [#8179](https://github.com/NomicFoundation/hardhat/pull/8179) [`d16d82a`](https://github.com/NomicFoundation/hardhat/commit/d16d82abfd5c9fa044cb508468cd4b50a5fcfd8a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Await all returned promises for better debuggability

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.4

## 3.4.0

### Minor Changes

- [#8116](https://github.com/NomicFoundation/hardhat/pull/8116) [`88787e1`](https://github.com/NomicFoundation/hardhat/commit/88787e172a3d90652d0ffaf73e31857f6ed875cc) Thanks [@kanej](https://github.com/kanej)! - Add `getOrCreate` to the network API

- [#8127](https://github.com/NomicFoundation/hardhat/pull/8127) [`353cf86`](https://github.com/NomicFoundation/hardhat/commit/353cf86d83f43aba998d63acf646bec5e3355512) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Make the split of contracts and solidity tests compilation optional, and controlled with a new `splitTestsCompilation` config field.

### Patch Changes

- [#8105](https://github.com/NomicFoundation/hardhat/pull/8105) [`00e9695`](https://github.com/NomicFoundation/hardhat/commit/00e9695909deef9b08105bc44549f98571df7ef3) Thanks [@marianfe](https://github.com/marianfe)! - Add Solidity 0.8.34 to the default EVM targets table (osaka) ([#8105](https://github.com/NomicFoundation/hardhat/pull/8105))

- [#8108](https://github.com/NomicFoundation/hardhat/pull/8108) [`5404ac8`](https://github.com/NomicFoundation/hardhat/commit/5404ac83fc3d04bfadca9ffad412dff955ee5035) Thanks [@schaable](https://github.com/schaable)! - Display contract runtime bytecode size in the gas stats table and JSON output

- [#8104](https://github.com/NomicFoundation/hardhat/pull/8104) [`e27a7ad`](https://github.com/NomicFoundation/hardhat/commit/e27a7ad584b01392afc9294f739d731ab6e78f06) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Use code 3 for JSON-RPC revert error codes to align with standard node behavior and preserve error causes in viem/ethers.

- [#8103](https://github.com/NomicFoundation/hardhat/pull/8103) [`14b335a`](https://github.com/NomicFoundation/hardhat/commit/14b335a06a10caf4149b6a40241c0eab8d1788c4) Thanks [@kanej](https://github.com/kanej)! - Improved network handler performance through additional metadata to allow early skipping ([#8103](https://github.com/NomicFoundation/hardhat/pull/8103))

- [#8148](https://github.com/NomicFoundation/hardhat/pull/8148) [`49ec5d0`](https://github.com/NomicFoundation/hardhat/commit/49ec5d0cd4ddfaa97ec1fe1838d781cc41e53d72) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Don't report HardhatErrors that aren't bugs

- [#8102](https://github.com/NomicFoundation/hardhat/pull/8102) [`d5f8394`](https://github.com/NomicFoundation/hardhat/commit/d5f8394aaabe4f2bd083264d15419d26235f51f2) Thanks [@kanej](https://github.com/kanej)! - Improved performance of network handler initialization ([#8102](https://github.com/NomicFoundation/hardhat/pull/8102))

- [#8141](https://github.com/NomicFoundation/hardhat/pull/8141) [`63c68c1`](https://github.com/NomicFoundation/hardhat/commit/63c68c1968209731fcac636bcd336fecf4e444c5) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added support for EDR structured Solidity test cheatcode errors.

- [#8123](https://github.com/NomicFoundation/hardhat/pull/8123) [`cf3933b`](https://github.com/NomicFoundation/hardhat/commit/cf3933bbc7bee5f34cf5b480d9f20820362b1d23) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Add a `toolVersionsInBuildInfo` setting to the Solidity config, which is `true` by default in the `production` build profile. When enabled, the version of Hardhat is included in the Build Info files.

  NOTE: This change can lead to build info ids changing despite the compilation output's bytecodes being identical, especially when using the `production` build profile.

- [#8143](https://github.com/NomicFoundation/hardhat/pull/8143) [`f74cec9`](https://github.com/NomicFoundation/hardhat/commit/f74cec9451958b85c9702ef77ee7eb6d963cd84b) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Update `.gitignore` files in the sample projects to ignore snapshots and env files.

- [#8096](https://github.com/NomicFoundation/hardhat/pull/8096) [`7fb721b`](https://github.com/NomicFoundation/hardhat/commit/7fb721bb2b1c521d0073a156f361c60a049e8fdf) Thanks [@alcuadrado](https://github.com/alcuadrado)! - [chore] Move to packages/ folder.

- [#8116](https://github.com/NomicFoundation/hardhat/pull/8116) [`88787e1`](https://github.com/NomicFoundation/hardhat/commit/88787e172a3d90652d0ffaf73e31857f6ed875cc) Thanks [@kanej](https://github.com/kanej)! - Deprecate the `hre.network.connect()` method in favour of `hre.network.create()`, exactly the same method but more clearly indicating that it will create a new connection.

- [#8119](https://github.com/NomicFoundation/hardhat/pull/8119) [`ff5a97e`](https://github.com/NomicFoundation/hardhat/commit/ff5a97e32468b0f841dc8a530ba8c2aac91a5c22) Thanks [@schaable](https://github.com/schaable)! - Show proxy chain information in --gas-stats and --gas-stats-json output

- [#8114](https://github.com/NomicFoundation/hardhat/pull/8114) [`6eeb144`](https://github.com/NomicFoundation/hardhat/commit/6eeb144c6aa47c46322798762422560896bb65a1) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Updated forking configurations to support number and bigint.

- [#8121](https://github.com/NomicFoundation/hardhat/pull/8121) [`0f1038c`](https://github.com/NomicFoundation/hardhat/commit/0f1038c9b91b0e5f61ecc402837d003fa9baf07f) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Update the default outputSelection setting of solc to decrease the artifacts size.

  NOTE: This change can lead to build info ids changing, despite compilation output's bytecodes being identical.

- [#8122](https://github.com/NomicFoundation/hardhat/pull/8122) [`edfa548`](https://github.com/NomicFoundation/hardhat/commit/edfa548e48076d7f127523354c173b48ed9494a7) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize `hre.artifacts.artifactExists()`

- [#8115](https://github.com/NomicFoundation/hardhat/pull/8115) [`935a043`](https://github.com/NomicFoundation/hardhat/commit/935a043bd34cfb91593b5485c9b672282109c699) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Breaking change: removed `timeout` option for Solidity tests in `hardhat.config.ts` file.

- [#8120](https://github.com/NomicFoundation/hardhat/pull/8120) [`688870c`](https://github.com/NomicFoundation/hardhat/commit/688870c7900ba729f27af563d0c2d03f4f70146e) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Fix remappings duplication

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.11
  - @nomicfoundation/hardhat-utils@4.0.3
  - @nomicfoundation/hardhat-vendored@3.0.2
  - @nomicfoundation/hardhat-zod-utils@3.0.4

## 3.3.0

### Minor Changes

- [#8073](https://github.com/NomicFoundation/hardhat/pull/8073) [`dfe4ffe`](https://github.com/NomicFoundation/hardhat/commit/dfe4ffeb57b97419ae0cca8929c9bd9c25912dbe) Thanks [@schaable](https://github.com/schaable)! - Add support for per-test inline configuration in solidity tests.

### Patch Changes

- [#8008](https://github.com/NomicFoundation/hardhat/pull/8008) [`6fb3c27`](https://github.com/NomicFoundation/hardhat/commit/6fb3c27c58ece8cf2ba30ff9664cd00f4c925502) Thanks [@marianfe](https://github.com/marianfe)! - Introduce multi-compiler abstraction that allows plugins to define new Solidity compiler types ([#8008](https://github.com/NomicFoundation/hardhat/pull/8008)).

- [#8077](https://github.com/NomicFoundation/hardhat/pull/8077) [`4581395`](https://github.com/NomicFoundation/hardhat/commit/45813957cb9220e9d781c5344f3829801a64359a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize the initialization of EDR Network Connections by caching their genesis state.

- [#7983](https://github.com/NomicFoundation/hardhat/pull/7983) [`8e194d0`](https://github.com/NomicFoundation/hardhat/commit/8e194d0899bf9a74d9cacf84e289e41ed3966c14) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Added `--verbosity` (and `-v`, `-vv`, and the other shorthands) to all tasks, including TypeScript tests ([7983](https://github.com/NomicFoundation/hardhat/pull/7983)), ([7963](https://github.com/NomicFoundation/hardhat/issues/7963)).

- [#8077](https://github.com/NomicFoundation/hardhat/pull/8077) [`4581395`](https://github.com/NomicFoundation/hardhat/commit/45813957cb9220e9d781c5344f3829801a64359a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Fix a bug where `network.connect()` re-resolved the config when not needed.

- [#8009](https://github.com/NomicFoundation/hardhat/pull/8009) [`83b412e`](https://github.com/NomicFoundation/hardhat/commit/83b412ef7d0e09261855185d0967e4da827fbaad) Thanks [@marianfe](https://github.com/marianfe)! - Add `SolidityHooks#downloadCompilers` and `SolidityHooks#getCompiler` hooks for extensible custom compiler support ([#8009](https://github.com/NomicFoundation/hardhat/pull/8009))

- [#8091](https://github.com/NomicFoundation/hardhat/pull/8091) [`c89cb91`](https://github.com/NomicFoundation/hardhat/commit/c89cb9183a684040a6a5ebbf1446db513f1ca95f) Thanks [@kanej](https://github.com/kanej)! - Improved performance of the network stack by removing a clone of the http request ([#8046](https://github.com/NomicFoundation/hardhat/issues/8046))

- [#8088](https://github.com/NomicFoundation/hardhat/pull/8088) [`23c0d36`](https://github.com/NomicFoundation/hardhat/commit/23c0d3658f29305bf0adbbce4644a54d7ef22550) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize imports.

- [#8074](https://github.com/NomicFoundation/hardhat/pull/8074) [`8984862`](https://github.com/NomicFoundation/hardhat/commit/89848629d9d139ad8a3cb23077c97557beab421a) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize the initialization of EDR Network Connections by only processing the build outputs once.

- [#8082](https://github.com/NomicFoundation/hardhat/pull/8082) [`72a033d`](https://github.com/NomicFoundation/hardhat/commit/72a033dc163a6f4b8a9cd87eb918084f4bafe5b6) Thanks [@popescuoctavian](https://github.com/popescuoctavian)! - Bumped EDR version to [`0.12.0-next.29`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.29)

- [#8008](https://github.com/NomicFoundation/hardhat/pull/8008) [`57d1075`](https://github.com/NomicFoundation/hardhat/commit/57d10751c101fc00aeab2b588d23003c597edc40) Thanks [@marianfe](https://github.com/marianfe)! - Introduce the `ConfigHooks#validateResolvedConfig` hook and the `HardhatConfigValidationError` type to be able to run global validations on the resolved config ([#8008](https://github.com/NomicFoundation/hardhat/pull/8008)).

- [#8079](https://github.com/NomicFoundation/hardhat/pull/8079) [`759983b`](https://github.com/NomicFoundation/hardhat/commit/759983be975c043e963ca8b3d7874467e8b078d2) Thanks [@alcuadrado](https://github.com/alcuadrado)! - Optimize the network connections to prevent memory leaks.

- Updated dependencies:
  - @nomicfoundation/hardhat-utils@4.0.2
  - @nomicfoundation/hardhat-errors@3.0.10

## 3.2.0

### Minor Changes

- [#8064](https://github.com/NomicFoundation/hardhat/pull/8064) [`392fc38`](https://github.com/NomicFoundation/hardhat/commit/392fc388556e9ec3ca1309db0ffb2ded24439ee2) Thanks [@schaable](https://github.com/schaable)! - Add `--gas-stats-json <path>` global option to write gas usage statistics to a JSON file ([#7990](https://github.com/NomicFoundation/hardhat/issues/7990)).

### Patch Changes

- [#8061](https://github.com/NomicFoundation/hardhat/pull/8061) [`c03f647`](https://github.com/NomicFoundation/hardhat/commit/c03f6476cc62ae31e745e0e1a72371d3cba8e9dc) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Fixed bug to preserve revert data in JSON-RPC responses for non-ProviderErrors ([8061](https://github.com/NomicFoundation/hardhat/pull/8061)).

- [#8060](https://github.com/NomicFoundation/hardhat/pull/8060) [`4461d1e`](https://github.com/NomicFoundation/hardhat/commit/4461d1e760c42e186c4b64e4332ca2c6333b86bf) Thanks [@kanej](https://github.com/kanej)! - Updated `network.createServer` signature to type non-generic chainTypes

- [#8038](https://github.com/NomicFoundation/hardhat/pull/8038) [`465d00d`](https://github.com/NomicFoundation/hardhat/commit/465d00d6f67b72752ffa54a88ee90027667f0030) Thanks [@schaable](https://github.com/schaable)! - Aggregate deployment gas statistics (min, avg, median, max, count) instead of showing only the last deployment cost and size ([#8037](https://github.com/NomicFoundation/hardhat/issues/8037))

- [#8060](https://github.com/NomicFoundation/hardhat/pull/8060) [`0e8abcf`](https://github.com/NomicFoundation/hardhat/commit/0e8abcf376b7b3618261512c98ae5dcfef716216) Thanks [@kanej](https://github.com/kanej)! - Added guard against `http` network configs in `network.createServer(...)`

- [#8036](https://github.com/NomicFoundation/hardhat/pull/8036) [`954825a`](https://github.com/NomicFoundation/hardhat/commit/954825a35f5813625c4a72d8e887895d7a71e78b) Thanks [@schaable](https://github.com/schaable)! - Aggregate `--gas-stats` output when using multiple test runners, printing a single consolidated table at the end instead of separate tables per runner ([#7500](https://github.com/NomicFoundation/hardhat/issues/7500)).

- [#8062](https://github.com/NomicFoundation/hardhat/pull/8062) [`45963d4`](https://github.com/NomicFoundation/hardhat/commit/45963d4ef98f505e7f1e40414ead94baaa566d79) Thanks [@ChristopherDedominici](https://github.com/ChristopherDedominici)! - Fixed compiler download for old versions in ARM64 ([8062](https://github.com/NomicFoundation/hardhat/pull/8062)).

- Updated dependencies:
  - @nomicfoundation/hardhat-errors@3.0.9

## 3.1.12

### Patch Changes

- 01b41ee: Added support for function gas snapshots and snapshot cheatcodes in Solidity tests with `--snapshot` and `--snapshot-check` flags ([#7769](https://github.com/NomicFoundation/hardhat/issues/7769))
- e37f96c: Add `TestRunResult` type that wraps `TestSummary`, allowing plugins to extend test results with additional data
- bda5a0a: Bumped EDR version to [`0.12.0-next.28`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.28)

## 3.1.11

### Patch Changes

- 2cbf218: Bumped EDR version to [`0.12.0-next.27`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.27)

  BREAKING CHANGE: Memory capture used to be enabled by default on geth, but has since been flipped https://github.com/ethereum/go-ethereum/pull/23558 and is now disabled by default. We have followed suit and disabled it by default as well. If you were relying on memory capture, you will need to explicitly enable it by setting the `enableMemory` option to true in your tracer configuration.

- bc193be: Use concrete value types for contract names in hardhat-viem and hardhat-ethers
- 2cbf218: Make SolidityBuildSystem easier to work with ([#7988](https://github.com/NomicFoundation/hardhat/pull/7988))
- 19b691d: Fix typo in assertion message [#8028](https://github.com/NomicFoundation/hardhat/pull/8028)
- 2cbf218: Expose `Result` type for task action success/failure signaling.
- 2cbf218: Fixed the acceptance of relative paths to `node_modules` in npm remappings ([#8007](https://github.com/NomicFoundation/hardhat/pull/8007))
- 2cbf218: Implement a global banner logic in Hardhat 3 [#8021](https://github.com/NomicFoundation/hardhat/pull/8021)
- 4ff11c1: Return typed `Result` from test runners and telemetry tasks ([#8015](https://github.com/NomicFoundation/hardhat/pull/8015)).
- 2cbf218: Show fs paths and better error messages when a Solidity file can't be compiled with any configured compiler ([#7988](https://github.com/NomicFoundation/hardhat/pull/7988))
- 2cbf218: Add `onTestRunStart`, `onTestWorkerDone`, and `onTestRunDone` test hooks ([#8001](https://github.com/NomicFoundation/hardhat/pull/8001))

## 3.1.10

### Patch Changes

- ca26adb: Update `hardhat node` to always use the new `node` network (#7989)[https://github.com/NomicFoundation/hardhat/pull/7989]
- 87623db: Introduce new inter-process mutex implementation ([7942](https://github.com/NomicFoundation/hardhat/pull/7942)).
- 88e9cb5: Add a `SolidityHooks#readNpmPackageRemappings` hook
- ec03a01: Allow overriding the type of the network configs `default` and `localhost` [#7805](https://github.com/NomicFoundation/hardhat/pull/7805)
- 2c2e1f5: Throw better error messages when trying to use a Hardhat 2 plugin with Hardhat 3 [#7991](https://github.com/NomicFoundation/hardhat/pull/7991).
- 90b5eec: Suggest installing hardhat-foundry when appropriate
- 87623db: Make the solc downloader safe when run by multiple processes ([7946](https://github.com/NomicFoundation/hardhat/pull/7946)).
- 726ff37: Update the `--coverage` table output to match the style used by `--gas-stats`. Thanks @jose-blockchain! ([#7733](https://github.com/NomicFoundation/hardhat/issues/7733))
- f1e9b05: Added support for `inline actions` in tasks [7851](https://github.com/NomicFoundation/hardhat/pull/7851).
- 73cb725: Expose `gasLimit` configuration for Solidity tests [#7996](https://github.com/NomicFoundation/hardhat/pull/7996)

## 3.1.9

### Patch Changes

- 621d07e: Make the coverage work with versions of Solidity that aren't fully supported by EDR [#7982 ](https://github.com/NomicFoundation/hardhat/pull/7982)
- 3e39a06: Round average and median gas usage in the gas analytics output
- 78af2ed: Allow multiple parallel downloads of different compilers ([7946](https://github.com/NomicFoundation/hardhat/pull/7946)).

## 3.1.8

### Patch Changes

- a6947fb: Use the official Linux ARM64 builds of solc in the `production` profile when available ([#7917](https://github.com/NomicFoundation/hardhat/pull/7917)).
- fd42744: Fixed missing EIP-7212 precompile in Solidity Tests ([#7872](https://github.com/NomicFoundation/hardhat/issues/7872)).

## 3.1.7

### Patch Changes

- 4995121: Suppressed pragma and license warnings in Solidity test files ([7894](https://github.com/NomicFoundation/hardhat/issues/7894)).
- 22adbcb: Added support for `eth_getProof` ([3345](https://github.com/NomicFoundation/hardhat/issues/3345)).

## 3.1.6

### Patch Changes

- 98fbf44: Implemented `SolidityBuildSystemImplementation#compileBuildInfo` ([#7891](https://github.com/NomicFoundation/hardhat/pull/7891))
- a9445c9: Added ArtifactManager#getAllArtifactPaths ([#7902](https://github.com/NomicFoundation/hardhat/pull/7902))
- a9445c9: Fixed typechain type generation when compiling a subset of the Solidity files ([#7902](https://github.com/NomicFoundation/hardhat/pull/7902))
- 127ce88: Suppress Hardhat console.sol memory-safe-assembly warning [#7862](https://github.com/NomicFoundation/hardhat/pull/7862).
- c40697b: Added a Solidity#build hook ([#7890](https://github.com/NomicFoundation/hardhat/pull/7890))
- 8e5610f: Fixed a bug where nested folders were not created during the HTML coverage report generation ([#7889](https://github.com/NomicFoundation/hardhat/pull/7889))
- 13a1e4b: Multiple internal fixes to the solidity build system ([#7900](https://github.com/NomicFoundation/hardhat/pull/7900))
- 0c47a69: Added compiler downloader retry in case of failure ([#7031](https://github.com/NomicFoundation/hardhat/issues/7031))

## 3.1.5

### Patch Changes

- 346f92a: Improve how solidity tests are displayed, making it more consistent with the js reporters.
- 2bc18b2: Bumped `viem` version across all packages [7861](https://github.com/NomicFoundation/hardhat/pull/7861).
- 865e346: Updated the incorrect JSDOC against the `preprocessProjectFileBeforeBuilding` Solidity Hook ([#7870](https://github.com/NomicFoundation/hardhat/pull/7870))
- c9bdbd0: Added `invokeSolc` in `SolidityHooks` to allow plugins to respond to the input/output from solc ([#7646](https://github.com/NomicFoundation/hardhat/issues/7646))

## 3.1.4

### Patch Changes

- d7c13fa: Fixes a bug in how code coverage for Solidity tests is calculated ([7767](https://github.com/NomicFoundation/hardhat/pull/7767)).
- b6a9d5a: Hardhat tries to use the latest Solidity version supported by Slang in case the a newer, unsupported version is selected ([7846](https://github.com/NomicFoundation/hardhat/pull/7846)).
- 268acbf: Added HTML coverage report for solidity tests ([7787](https://github.com/NomicFoundation/hardhat/pull/7787)).

## 3.1.3

### Patch Changes

- 12d7468: Add mocha results to test summary numbers ([#7791](https://github.com/NomicFoundation/hardhat/pull/7791))
- 25155b5: Add support for the official builds of `solc` for ARM64 Linux ([#7752](https://github.com/NomicFoundation/hardhat/issues/7752))
- 065df38: Bumped EDR version to [`0.12.0-next.22`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.22).
  - NomicFoundation/edr@b5a7b75: Added an API that reports the latest supported Solidity version for source instrumentation
- 5abcee6: Use Osaka as the default EVM target for solc 0.8.31+ and increase the gas limit per EIP-7935. Thanks @Amxx! ([#7813](https://github.com/NomicFoundation/hardhat/pull/7813))

## 3.1.2

### Patch Changes

- 3575a52: Bumped EDR version to [`0.12.0-next.21`](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.12.0-next.21).

  ### Minor Changes
  - NomicFoundation/edr@44e779c: Added function-level configuration overrides for Solidity tests

  ### Patch Changes
  - NomicFoundation/edr@b5ad15c: Added support for instrumentation of Solidity `0.8.32` and `0.8.33`

- fd70728: Bumped EDR version to [`0.12.0-next.20`](https://www.npmjs.com/package/@nomicfoundation/edr/v/0.12.0-next.20).

  Patch Changes

  - NomicFoundation/edr@34e1ab4: Updated base mainnet eip1559 parameters after SystemConfig update on 2025-12-18
  - NomicFoundation/edr@2272bc0: Fixed excess_blob_gas calculation after Osaka

## 3.1.1

### Patch Changes

- b3bde25: Disable test summary when mocha is included in runners ([#7781](https://github.com/NomicFoundation/hardhat/issues/7781))
- 88fcf8b: Bumped EDR version to [`0.12.0-next.19`](https://www.npmjs.com/package/@nomicfoundation/edr/v/0.12.0-next.19).

  - [faef065](https://github.com/NomicFoundation/edr/commit/faef0656f8c86c6f92c7c309d2373bbca89cbff7): Added support for EIP-7892 (Blob Parameter Only hardforks)

## 3.1.0

### Minor Changes

- 7b851f3: Bumped EDR version to [`0.12.0-next.17`](https://www.npmjs.com/package/@nomicfoundation/edr/v/0.12.0-next.17)
  - Changed default L1 hardfork to Osaka
  - Changed default OP stack hardfork to Isthmus
  - Fixed default transaction gas limit for post-Osaka hardforks in OP stack and generic chains

### Patch Changes

- 7697451: Test summaries are now merged when running multiple test tasks ([#7053](https://github.com/NomicFoundation/hardhat/issues/7053))
- a3bf244: Fixed the download of solc, which broke for v0.8.31

## 3.0.17

### Patch Changes

- 9f4020b: - Update template projects to ignore local `.env` files but still allow committing `.env.example` files, thanks @KonstantinosChonas! ([7702](https://github.com/NomicFoundation/hardhat/issues/7702))
- a9a47e5: Fixed hex validation patterns, thanks @Bilogweb3 ([#7719](https://github.com/NomicFoundation/hardhat/pull/7719))
- b0f37e1: Fixed the network config to re-validate and re-resolve `chainType` on `connect()` ([#7700](https://github.com/NomicFoundation/hardhat/issues/7700)).

## 3.0.16

### Patch Changes

- 478ee07: Bumped EDR version to [`0.12.0-next.16`](https://www.npmjs.com/package/@nomicfoundation/edr/v/0.12.0-next.16)
  - Added support for Osaka hardfork
  - Added full support for OP stack Isthmus hardfork
- 806ee5a: Fixed an issue caused by networks that don't implement `eth_feeHistory` correctly (https://github.com/NomicFoundation/hardhat/pull/7678)
- f4b7f7e: Fix: use user config provided value for `defaultChainType` ([#7700](https://github.com/NomicFoundation/hardhat/issues/7700))
- 6b2ed9a: Add ability for task options to be hidden from the CLI ([#7426](https://github.com/NomicFoundation/hardhat/issues/7426))
- 6d10d05: Update `hardfork` validation and resolution to use `defaultChainType` when `chainType` is undefined ([#7700](https://github.com/NomicFoundation/hardhat/issues/7700))

## 3.0.15

### Patch Changes

- 9fb054a: Fix the initialization of the Mocha and Ethers sample project when using pnpm

## 3.0.14

### Patch Changes

- 3d42a6f: Remove the compilation spinner when the compilation fails
- 52e1eb4: Fix the `test solidity` task's compilation process
- ce5c22a: Fail when a file isn't built neither as contract nor test

## 3.0.13

### Patch Changes

- 6e4ad6d: Fixed unexpected test failure when running in isolate/gas stats mode ([#1146](https://github.com/NomicFoundation/edr/issues/1146))
- 6e4ad6d: Added latest dynamic base fee parameters to Base Mainnet chain config ([#1141](https://github.com/NomicFoundation/edr/pull/1141))

## 3.0.12

### Patch Changes

- 147f8a6: Improved the look and feel of compilation output ([#7669](https://github.com/NomicFoundation/hardhat/pull/7669))
- 50ce3e0: Fix a bug that could lead to different builds having the same build id. Note that this version will change how every build id is computed.
- 31f0b03: Don't compile solidity tests files when not needed ([#7669](https://github.com/NomicFoundation/hardhat/pull/7669))
- a77c06a: Added a new minimal sample project

## 3.0.11

### Patch Changes

- a4733f6: Add `defineConfig` in `hardhat/config`
- 52d9902: Fix package manager detection
- d45234d: Fixed Etherscan verification failures by removing hardcoded v1 API URLs from chain descriptors ([#7623](https://github.com/NomicFoundation/hardhat/issues/7623)). Also enhanced config resolution to support partial overrides in block explorer configurations for future extensibility.

## 3.0.10

### Patch Changes

- fe28daf: Added support for showing gas statistics after running tests ([#7472](https://github.com/NomicFoundation/hardhat/issues/7428) and [#7503](https://github.com/NomicFoundation/hardhat/issues/7503))
- 1ab6b75: Optimism ISTHMUS hardfork support added to Hardhat ([#7517](https://github.com/NomicFoundation/hardhat/issues/7517))
- 5e64246: Improved JS/TS test tasks to not compile Solidity tests ([#7626](https://github.com/NomicFoundation/hardhat/pull/7626))
- 217a1a8: Fix arbitrum sepolia chain id in chain descriptors (thanks @aelmanaa!)
- 8a03bd0: Fixed gas calculation for EIP-7702 refunds ([#7606](https://github.com/NomicFoundation/hardhat/pull/7606))
- 8a03bd0: Make all parameters of `eth_feeHistory` rpc call required ([#7606](https://github.com/NomicFoundation/hardhat/pull/7606))

## 3.0.9

### Patch Changes

- 0ee442d: All test runners now set NODE_ENV to "test" in case it is not set before the tests start ([#7511](https://github.com/NomicFoundation/hardhat/issues/7511))
- b27b924: Fix bug in flatten task where ordering was incorrect ([#7586](https://github.com/NomicFoundation/hardhat/issues/7586))

## 3.0.8

### Patch Changes

- d2c9a7f: Don't swallow the original error when trying to improve installation error messages ([#7569](https://github.com/NomicFoundation/hardhat/pull/7569))
- ec50793: Validate `initialBaseFeePerGas` against hardfork only for L1 chain type ([#6181](https://github.com/NomicFoundation/hardhat/issues/6181))

## 3.0.7

### Patch Changes

- 138d673: Added `network.createServer(...)` to spawn a Hardhat node programmatically ([#6472](https://github.com/NomicFoundation/hardhat/issues/6472))
- d414eda: Added support for conditional dependencies on plugins ([#7424](https://github.com/NomicFoundation/hardhat/issues/7424))
- 138d673: Added support for compiling solidity tests separately from contracts ([#6474](https://github.com/NomicFoundation/hardhat/issues/6474))
- e17972f: Added `hre.versions` with Hardhat and EDR package versions.
- 34add2d: Added configVariable support for test.solidity.forking config
- b13620a: Added compilation progress spinner to show build progress ([#7460](https://github.com/NomicFoundation/hardhat/pull/7460))
- 4c65d3e: Automatically add compilation results to a running `npx hardhat node` on recompilation ([#6040](https://github.com/NomicFoundation/hardhat/issues/6040))
- 138d673: Updated EDR to version [`0.12.0-next.7`](https://www.npmjs.com/package/@nomicfoundation/edr/v/0.12.0-next.7)
- d821a0a: Fixed npm artifact cleanup on windows ([#7459](https://github.com/NomicFoundation/hardhat/issues/7459))
- 138d673: Fixed creation of network connections to include config extensions from plugins ([#7106](https://github.com/NomicFoundation/hardhat/pull/7106))

## 3.0.6

### Patch Changes

- 609d05c: Add deprecation warning for `testFail_*` test functions
- 8c1cb1e: Fixed dependencies for Hardhat so `rpc` utils can be loaded ([#7415](https://github.com/NomicFoundation/hardhat/issues/7415))

## 3.0.5

### Patch Changes

- bebf87c: Added support for Linea network verification, thanks @kyzooghost ([#7357](https://github.com/NomicFoundation/hardhat/issues/7357))
- 0bfe6ac: Fixed coverage report when loading data from large test suites ([#7385](https://github.com/NomicFoundation/hardhat/issues/7385))
- be469d6: Display an error message when attempting to use a global hardhat installation in a local repo ([#5362](https://github.com/NomicFoundation/hardhat/issues/5362))
- 49cc9ba: Load resolved global options into environment variables during tests ([#7305](https://github.com/NomicFoundation/hardhat/pull/7305))
- 8d3b16c: Support for custom compilers ([#7130](https://github.com/NomicFoundation/hardhat/issues/7130))
- a475780: Added automatic proxy detection for `hardhat-verify` and fixed case-insensitive proxy environment variables for network requests ([#7407](https://github.com/NomicFoundation/hardhat/pull/7407))
- 3996886: Fixed `getBuildInfoPath` and `getBuildInfoOutputPath` to correctly return undefined when build info files are missing [7052](https://github.com/NomicFoundation/hardhat/issues/7052)

## 3.0.4

### Patch Changes

- af301a8: Update validation for solidity test config ([#7205](https://github.com/NomicFoundation/hardhat/pull/7205))

## 3.0.3

### Patch Changes

- 34a5bc9: Fixed an issue when making historical calls in a forked network ([#7271](https://github.com/NomicFoundation/hardhat/issues/7271))
- e0e658a: Upgraded EDR to 0.12.0-next.5. This brings a fix for `expectEmit` cheatcode stack traces and performance improvements from upgrading to REVM 27 ([#1063](https://github.com/NomicFoundation/edr/issues/1063))

## 3.0.2

### Patch Changes

- d45d544: Fixed passing global network options to node:test and mocha subprocesses ([#7248](https://github.com/NomicFoundation/hardhat/issues/7248))
- 003e72c: Help message phrasing unified
- 0120e67: Added warning when running with a non-LTS Node version ([#7167](https://github.com/NomicFoundation/hardhat/issues/7167))
- 9261714: Update npm module regex to include versions in solidity imports ([#7308](https://github.com/NomicFoundation/hardhat/issues/7308))

## 3.0.1

### Patch Changes

- a3bd239: Add Yarn support for Hardhat v3 ([#7192](https://github.com/NomicFoundation/hardhat/issues/7192))
- 617254e: Move extraneous dependency to peer ([#7231](https://github.com/NomicFoundation/hardhat/issues/7231))
- 6446a38: Add temporary fix for incorrect error message ([#7168](https://github.com/NomicFoundation/hardhat/issues/7168))
- 6361ea4: Fixed an issue with compiling a Hardhat project after switching OS users (#7161)
- 5c9ee7f: Warn the user if they are not using the latest version of Hardhat
- 0fc1f3f: Remove full stops from help message descriptions ([#7185](https://github.com/NomicFoundation/hardhat/issues/7185))
- 8acf48f: Improved exception filtering for Sentry telemetry ([#7246](https://github.com/NomicFoundation/hardhat/issues/7246))
- e7d2f80: Added missing Solidity test config option `allowInternalExpectRevert`.

## 3.0.0

### Major Changes

- 29cc141: First release of Hardhat 3!

## 2.26.3

### Patch Changes

- 5b2be3d: Make the resolver more robust ([#7073](https://github.com/NomicFoundation/hardhat/pull/7073))

## 2.26.2

### Patch Changes

- 11ee260: Don't use `undici`'s global dispatcher, making Hardhat more stable across Node.js versions

## 2.26.1

### Patch Changes

- 896c4ea: Revert `micro-eth-signer` to `^0.14.0` to fix compatibility with earlier Node 20 versions ([#7026](https://github.com/NomicFoundation/hardhat/issues/7026))

## 2.26.0

### Minor Changes

- 14b3042: Updated the minimal supported version of Node to v20 ([#6982](https://github.com/NomicFoundation/hardhat/pull/6982))

### Patch Changes

- 69acece: Upgraded EDR to [v0.11.3](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.11.3) which includes:
  - fixes for stack trace generation and RIP-7212 support.
  - Removed copying of account code for provider accounts in forked networks. Code was previously ignored for default accounts only, now also for user accounts.
- 84fff85: Remove unneeded type dependencies, thanks @reallesee ([#6990](https://github.com/NomicFoundation/hardhat/pull/6990))
- e139cf3: Update the version of micro-eth-signer ([#6950](https://github.com/NomicFoundation/hardhat/issues/6950))

## 2.25.0

### Minor Changes

- 94b36b0: Upgrade hardhat-gas-reporter to v2 on both toolboxes ([#6886](https://github.com/NomicFoundation/hardhat/pull/6886))

## 2.24.3

### Patch Changes

- 6be5c13: Upgraded EDR to [v0.11.1](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.11.1), which fixed a bug when sending ETH to the testing accounts in forked networks. Now testing accounts are automatically undelegated.

## 2.24.2

### Patch Changes

- 2bbb705: Wrap eth_accounts usage on http provider to handle method deprecation ([#6632](https://github.com/NomicFoundation/hardhat/issues/6632))

## 2.24.1

### Patch Changes

- 9b75f5d: Fix a few potential errors that could happen when compiling Solidity in a subprocess
- a8ad44c: Added support for Node v24.

## 2.24.0

### Minor Changes

- 82feaae: Set prague as the default hardfork in Hardhat network

### Patch Changes

- a7aa6d6: Upgraded EDR to [v0.11.0](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.11.0):
  - Replaced const enums with non-const enums in \*.d.ts files
- 2ab8103: Relax validations for transaction signing introduced in the previous version by disabling strict mode in `Transaction.prepare`.
- 67f1e95: Support chainId values above 2^32 - 1 for local account transactions

## 2.23.0

### Minor Changes

- aa09462: Add support for the Prague hardfork

### Patch Changes

- a5419a7: Use `npm_config_user_agent` to determine what package manager to use for project creation
- 4ad0bc0: Upgraded EDR to [v0.9.0](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.9.0):
  - Added support for the Prague hardfork
- 9d6f713: Upgraded EDR to [v0.10.0](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.10.0):
  - Add Prague hardfork to the list of supported `SpecId`s
- b61cdd8: Add hardfork activation history for avalanche network
- 2f27ee8: Display configurable banner on project creation and task execution

## 2.22.19

### Patch Changes

- 5d79fca: Fix heuristic to detect that an ESM project doesn't have a Hardhat config with an explicit `.cjs` extension.
- 00d542a: Update EDR to `v0.8.0`:
  - fix: improved provider initialization performance
  - fix: ignore unknown opcodes in source maps
  - fix: crash when loading EDR on Windows without a C Runtime library installed
  - fix: improved stack trace generation performance

## 2.22.18

### Patch Changes

- 25f45b0: Improve solidity stack traces performance by getting them from the EDR response
- 0e5c8d7: Restored the message linking to the 2024 solidity survey

## 2.22.17

### Patch Changes

- c6efe1d: fix: don't panic when a precompile errors
- 56d127b: Make totalDifficulty field optional, as spec has changed.
- e47b495: Added support for solc versions 0.8.28
- 9ad82f5: Added an optional `--output` param to the flatten task

## 2.22.16

### Patch Changes

- fcece65: Replaced `chalk` with `picocolors`, `glob` with `tinyglob`, and upgraded `find-up`

## 2.22.15

### Patch Changes

- ede1cde: Fixed custom HTTP headers for forked configurations

## 2.22.14

### Patch Changes

- 09ead48: Fixed error when remote nodes are not returning total difficulty from the eth.getBlock RPC API, by adding fallback value

## 2.22.13

### Patch Changes

- bf92f4c: Fixed more bugs in the newly ported Solidity tracing logic
- 3df95d3: Remove support for `console.log` selectors that wrongly use "(u)int" type aliases in the selector calculation
- 4c1bcfc: Fixed minor bugs in the newly ported Solidity tracing logic

## 2.22.12

### Patch Changes

- 5fb3095: Adapted Hardhat to trace Solidity logic on EDR. This resulted in a 10% performance improvement for most workloads.

## 2.22.11

### Patch Changes

- 601d543: Fixed a problem with provider events when `provider.init` was explicitly called before the first request.
- 224159e: Added support for solc versions 0.8.25, 0.8.26, and 0.8.27
- b43ed78: Added link to Ignition docs in sample projects
- 07e0a9c: Hardhat node can now handle large response objects by streaming them.
- 12d1980: Upgrade chokidar

## 2.22.10

### Patch Changes

- 409e99f: Fixed `debug` logs in Hardhat Network initialization process.
- 46cd7a1: Removed the experimentalAddHardhatNetworkMessageTraceHook API

## 2.22.9

### Patch Changes

- 6771f00: Do not send `http_setLedgerOutputEnabled` messages beyond the HTTP Provider to prevent unwanted warnings in the logs of the local hardhat node

## 2.22.8

### Patch Changes

- f5d5d15: Fixed an issue with `debug_traceTransaction` when large responses were generated
- 31d9d77: Upgraded EDR to v0.5.2

## 2.22.7

### Patch Changes

- f944cd5: Added an `enableRip7212` optional flag to the Hardhat Network config that enables [RIP-7212 (Precompile for secp256r1 Curve Support)](https://github.com/ethereum/RIPs/blob/master/RIPS/rip-7212.md).
- f6ddc92: Add `debug` logs to Hardhat Network initialization process.
- 6c943bb: Fix message for error HH206
- f944cd5: Bumped EDR to [v0.5.0](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.5.0).

## 2.22.6

### Patch Changes

- cdf0160: Upgrade bundled solcjs
- 3c66da2: Add support for Node v22
- 9fadc22: Bump EDR to [v0.4.1](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.4.1).
- 095faa4: Added hardfork histories for Optimism and Arbitrum chains

## 2.22.5

### Patch Changes

- f65dc7c: Improved the validation of network and forking URLs (thanks @kshyun28!)
- 5d46baa: Internal changes to allow `hardhat-tracer` to be re-enabled with Hardhat after the EDR upgrade
- 6e36f3f: Bump EDR to v0.4.0. This adds support for `eth_maxPriorityFeePerGas`, limited support for blob transactions, improves performance and fixes some bugs. Check out the [v0.4.0 EDR release](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.4.0) and [v0.3.8 EDR release](https://github.com/NomicFoundation/edr/releases/tag/%40nomicfoundation%2Fedr%400.3.8) for more details.

## 2.22.4

### Patch Changes

- 22bcbf5: Added BigInt task argument type
- 2c533f0: Bumped EDR dependency to 0.3.7
- 3203639: Fixed an issue in the solidity source map decoding module
- 5d7a604: Fixed an issue with solc version selection
- 3c6de8f: Now solcjs is run in a subprocess, which leads to better error reporting and allows it to run multiple compilation jobs at the same time
- 6447e80: Improved performance by reducing back-and-forth with EDR when it's not necessary

## 2.22.3

### Patch Changes

- 6466e3a: A proper error is now thrown when requiring EDR fails
- ae62841: Upgrade EDR to version [0.3.5](https://github.com/NomicFoundation/hardhat/blob/3b36d76a88915de6bb5efd0eb110cc1782c461ca/crates/edr_napi/CHANGELOG.md#035)
- 679d8a5: Report [HH18](https://hardhat.org/hardhat-runner/docs/errors#HH18) to Sentry.

## 2.22.2

### Patch Changes

- 7876104: Initialize the Hardhat Runtime Environment before passing the command line arguments.

## 2.22.1

### Patch Changes

- 92d140f: Include Hardhat Ignition in the toolboxes of the starter projects
- cfec932: Upgraded hardhat-toolbox-viem to support viem@2 in the viem sample project

## 2.22.0

### Minor Changes

- bcce371: Set cancun as the default hardfork in Hardhat network

## 2.21.0

### Minor Changes

- 837350e: Dropped support for node v16
- 3df5d29: Refactored Hardhat Network to use EDR instead of ethereumjs

### Patch Changes

- 6b6f447: Fixes a bug in Hardhat where Post-Cancun genesis blocks did not use the mandated 0x0 parent beacon block root (https://eips.ethereum.org/EIPS/eip-4788)

## 2.20.1

### Patch Changes

- b519239: Fixed a bug when `hardhat_setStorageAt` was used in untouched addresses

## 2.20.0

### Minor Changes

- 6ff0b20: Add support for the Cancun hardfork

### Patch Changes

- 4250635: Added support for solc 0.8.24

## 2.19.5

### Patch Changes

- 125cbad3d: Added a notification when a new Hardhat version is available
- ffb301f14: Improved loading performance
- 1c6373a5b: Fixed a bug during project initialization when using yarn or pnpm
- 15a0d2e6c: Fixed a race condition that occurred when multiple Hardhat processes ran a compilation at the same time.
- 8f677ea9f: Added a fix to prevent submitting transactions with 0 priority fee (thanks @itsdevbear!)

## 2.19.4

### Patch Changes

- 7aea77e49: Report telemetry consent response to Google Analytics

## 2.19.3

### Patch Changes

- 3f282db50: Added support for solc 0.8.23
- fa2f0fba7: Added a temporary message about the 2023 Solidtiy Developer Survey

## 2.19.2

### Patch Changes

- b475fc49c: Modified the artifacts cleanup logic to avoid removing a `package.json` file under the artifacts directory
- c3aad2c55: Added support for scopes in hh autocomplete.
- 4bc6a2726: Added experimental support for using ESM modules with TypeScript

## 2.19.1

### Patch Changes

- 23665f399: Upgraded toolboxes versions used in project initialization
- 106235cb0: Fixed an issue in low-traffic chains that resulted in txs using a `maxPriorityFeePerGas` of 0
- c52a5d653: Added logic to avoid downloading the same compiler version multiple times
- b46ccf46d: Updated the `.gitignore` files generated during project initialization to use relative paths

## 2.19.0

### Minor Changes

- 27f3d6355: Added support for configuration variables management

### Patch Changes

- f2f67df3c: Added support for solc 0.8.22

## 2.18.3

### Patch Changes

- bddfcff8d: Send GA hits for `ignition deploy` tasks

## 2.18.2

### Patch Changes

- abca5abaf: Fixed the compiler download, which broke with the latest version of undici

## 2.18.1

### Patch Changes

- b77b665fd: Added a viem option to the project initialization
- 03edea678: Updated the compilation logs to include the targeted EVM versions.

## 2.18.0

### Minor Changes

- 9412419b8: Added support for scoped tasks

### Patch Changes

- e95e954b4: Report issues from `@nomicfoundation` npm scope

## 2.17.4

### Patch Changes

- 11e58f67c: Added an explicit command `hardhat init` to initialize projects, and deprecated project initialization with just `hardhat`.
- 8388720ea: Added support for the RPC method debug_traceCall.

## 2.17.3

### Patch Changes

- c03c710ad: Set the default evmVersion to paris for solc versions that are greater than or equal to 0.8.20.

## 2.17.2

### Patch Changes

- ee9d2ff06: Added support for state overrides in the RPC Method eth_call
- c00c689ae: Removed the superfluous zeros that were returned in the `memory` property when calling the `debug_traceTransaction` method.
- 7084d32e2: Deprecated the `TASK_COMPILE_TRANSFORM_IMPORT_NAME` subtask, added a new `TASK_COMPILE_GET_REMAPPINGS` subtask, and added support for remappings in the resolver.
- fa41db82b: Added an `enableTransientStorage` option to enable EIP-1153 opcodes
- 8ae64478d: Fixed an issue where artifactExists would throw an error for missing artifacts.
- 45f49ae20: Improved error message displayed when importing a directory instead of a file.
- 3ea6c5237: Fixed a problem with receipts of remote transactions returning the wrong tx type when fetched through a fork.

## 2.17.1

### Patch Changes

- 8f50ab814: Removed the `abort-controller` dependency as it's not longer needed. Thanks @orlandoortegajr!
- 951906da2: Improved the flatten task to handle SPDX licenses and pragma directives more effectively.
- e4424e3ad: Added support for solc 0.8.21
- fff90bb6e: `console.log` now works in `pure` functions. Thanks @0age for coming up with this technique!
- 9fe89ef96: Fixed a bug caused by nodes returning 429 responses without a `Retry-After` header (thanks @kowalski!)
- 6390230b7: Added logic to throw an error when the debug_traceTransaction method is called with a tracer parameter that is not supported.

## 2.17.0

### Minor Changes

- 01f1e3f7e: Dropped support for node v14 and added support for node v20

### Patch Changes

- 092b77140: Added logic to use the latest block as the forking block if the difference between the latest block and the max reorganization block is negative. This decision is based on the assumption that if the max reorganization block is greater than the latest block then there is a high probability that the fork is occurring on a devnet.
- 2b0ac92a3: Fixed an issue in the compilation pipeline where a valid build-info file was mistakenly deleted
- c0aa10c2d: Added support for solc 0.8.19 and 0.8.20

## 2.16.1

### Patch Changes

- 68cf2a273: Fixed an issue related to compiler downloads in node v18.16.x

## 2.16.0

### Minor Changes

- 8c5f3f3bc: Added support for extending the network provider

### Patch Changes

- 128b0a0de: Added a HARDHAT_DISABLE_TELEMETRY_PROMPT environment variable that can be set to `true` to prevent Hardhat from showing the telemetry consent prompt.
- 27a5cda59: Migrated Google Universal Analytics to Google Analytics 4
- c115dfd21: `console.sol` is now memory-safe (thanks @ZumZoom!)
- c61fd8ac0: Added optional params to some compilation subtasks to make them more flexible (thanks @adjisb!)

## 2.15.0

### Minor Changes

- 99995d53b: The sample projects now use the new version of the Toolbox

## 2.14.1

### Patch Changes

- e99498638: Added block numbers for all mainnet hardforks

## 2.14.0

### Minor Changes

- d69020f72: Set Shanghai as the default hardfork

## 2.13.1

### Patch Changes

- 5d4d1edba: Fixed a problem when importing scoped packages in a Yarn Berry monorepo that uses PnP (thanks @zouguangxian!)
- cdd9aa578: Added support for the shanghai hardfork

## 2.13.0

### Minor Changes

- 83ef755f3: Hardhat's task runner now allows you to override the arguments passed to subtasks.
- 50779cd10: Added support for writing scripts and tests as ES modules.

  To learn how to start using ESM with Hardhat read [this guide](https://hardhat.org/hardhat-runner/docs/advanced/using-esm).

### Patch Changes

- f55a3a769: Reduce the amount of ETH sent to the Lock contract in the sample project's deploy script (Thanks @mutedSpectre!)
- 929b26849: The `resolveJsonModule` compiler option is now enabled by default in the sample tsconfig (thanks @mlshv!)
- 071e6bc89: Stop colorizing the entire message when an error is printed
- 0fa7ac548: Make Hardhat more tolerant to unsupported Node.js versions
- 7a5bc5512: Send less ETH and lock it for less time on sample deployment scripts.
- 7ceb5f90d: Added basic support for solc `viaIR` setting
- e6f07b4b6: Fixed an issue with a warning showing the same solc version multiple times (thanks @shark0der!)
- 6e51edf4d: Added support for Solidity 0.8.18 (thanks @taxio!)
- b9c34f36f: Fix an error that could happen when a download failed.
- 1c833bf04: Propagate HttpProviderError exception messages.

## 2.12.7

### Patch Changes

- e443b3667: Added an option in Hardhat Network to allow mining blocks with the same timestamp
- c23a1cac4: Added support for the `http_proxy` environment variable. When this variable is set, Hardhat will send its requests through the given proxy for things like JSON-RPC requests, mainnet forking and downloading compilers.

  We also removed support for the `HTTP_PROXY` and `HTTPS_PROXY` environment variables, since `http_proxy` is the most commonly used environment variable for this kind of thing. Those variables could only be used for downloading compilers.

  Finally, we also added support for `no_proxy`, which accepts a comma separated list of hosts or `"*"`. Any host included in this list will not be proxied.

  Note that requests to `"localhost"` or `"127.0.0.1"` are never proxied.

- 69546655e: Added support for sending batch requests through WebSocket to the Hardhat node (thanks @tenbits!)
- 6bf1673bb: Added a config validation for the number of optimizer runs used (thanks @konarshankar07!)

## 2.12.6

### Patch Changes

- 7e013fa19: Upgrade undici
- 025aa3660: Added support for pnpm during project creation (thanks @Hopsken!)
- 3798f0d72: Added a `version` field to the HRE
- c228ef56c: Fixed problem with impersonated-sender transactions sometimes resulting in duplicate transaction hashes (#1963)
- 7ca111982: Added a minor clarification to the `flatten` task help.
- 10a928c4c: Upgraded mocha and @types/mocha dependencies in Hardhat and Hardhat Toolbox
- a200a667b: Removed the message linking to the 2022 solidity survey
- 7adb62b2a: Added a new subtask to the compile task to support the `hardhat-foundry` plugin

## 2.12.5

### Patch Changes

- 051bedf01: Added an experimental environment variable flag to disable the local installation check
- 3fcdd3bb2: The selector of unrecognized custom errors is now shown as part of the error message (thanks @vivianjeng!)
- aa721398e: Fixed a bug that was causing the flatten task to produce non-deterministic results
- 5dc9b7c99: Fixed a bug when `gasPrice` was set to `"auto"`, which is the default configuration when connecting to a JSON-RPC network. This bug was preventing the results from `eth_feeHistory` from being used when they should.
- 23a594a59: The full return data of unrecognized custom errors is now shown in error messages
- 7e81377fc: Accept extra headers in the internal download module

## 2.12.4

### Patch Changes

- 7154371e3: Fixed an issue that caused compilation with solcjs to not work when Hardhat is bundled
- 2fc9a2cb8: Show a message with a link to the Solidity Developer Survey

## 2.12.3

### Patch Changes

- 13433f176: Fixed an edge case where Hardhat would hang if `debug_traceTransaction` was used with an OOG transaction sent to a precompile.
- c9809e182: Trim leading and trailing spaces in mnemonics.
- a1d43109a: Pending blocks now include the `bloom` field.
- 818107821: Added a new `hardhat_metadata` RPC method
- 937d15e51: A better error is show if a Solidity file makes an import through its own package name.
- 4cf9a6d58: Added a `getBuildInfoSync` function to the `hre.artifacts` object (thanks @emretepedev!)

## 2.12.2

### Patch Changes

- f6c74bc31: Fixed an issue that was causing build-info file names to not be deterministic.
- 2022bed0d: Fixed an issue when forking networks like Arbitrum Nitro that use non-standard transaction types (#2995, #3194).

## 2.12.1

### Patch Changes

- 145b12c7d: Fixed a problem that was preventing Hardhat from being used in Alpine Linux.

## 2.12.0

### Minor Changes

- aebec509e: Use `"merge"` hardfork setting by default in Hardhat Network

### Patch Changes

- 3db5334b9: Fix compiler downloader
- 6d2edac4e: Upgrade `solidity-analyzer` and handle NPM's issue #4828.

## 2.11.2

### Patch Changes

- 1cfee28db: Make `eth_getStorageAt` more permissive
- 1375e1cc3: When forking, the disk cache is now used for any network
- 8aec687e9: Support Solidity 0.8.17
- 7e6a69561: Fixed a breaking change in the configuration type that was accidentally introduced in Hardhat 2.9.8.
- f4fd6a27e: Upgraded dependencies in sample projects
- 0d236ba73: Fix an error in the README files generated by the sample projects.
- c4c1d2fe0: Always show stack traces on CI servers
- 191c8ebbe: Improved the way we detect errors related to deploying contracts with a code that is too large.

## 2.11.1

### Patch Changes

- f4101d1be: Fixed a problem when the wasm version of the solidity compiler was downloaded.
- 1a1fa4cd5: Fix an error when forking from non-POW chains

## 2.11.0

### Minor Changes

- f3ba15ca8: - Added support for the merge
  - Added a new `hardhat_setPrevRandao` RPC method
  - Optimized the compilation task
  - Typechecking is now opt-in instead of opt-out
  - Added a new `--flamegraph` flag for performance profiling
  - Artifact paths are now cached
- d93ab3198: Added support for the merge.

## 2.10.2

### Patch Changes

- f799e7e41: - Fixed a bug that was causing `console.log()` to print `undefined` instead of an empty line (issue #2721)
  - Made `console.log` ABI-compliant (issue #2666)
- 36ca875dc: The selector is now shown in the "Unrecognized custom error" message
- 3e3fe7bf0: Added support for Solidity versions up through 0.8.16

## 2.10.1

### Patch Changes

- 3d571e40b: Better Solidity errors propagation

## 2.10.0

### Minor Changes

- 5b29b0e0b: Update sample projects to use the Hardhat Toolbox

### Patch Changes

- 3dcc802b3: Add support for Node 18
- 3dcc802b3: Upgrade Mocha to 10.x
- 3dcc802b3: Upgrade ethereum-cryptography to 1.x
- f5afa18d3: Removed a workaround to past Ganache's gas estimation problems.
- 3dcc802b3: Drop support for Node 12

## 2.9.9

### Patch Changes

- ce6136b2a: Fix incorrect peerDependency
- 3fd3756e6: Specify ts-node and typescript as optional peerDependencies

## 2.9.8

### Patch Changes

- 5bd775a8b: Added support for HTTP headers in the forking config (thanks @TimDaub!)
- 3770a5bbc: Expose a missing method in the Artifacts interface

## 2.9.7

### Patch Changes

- 73beb279b: Fixed `block.chainid` returning 0 in view functions

## 2.9.6

### Patch Changes

- fde08e0c: Updates `node` task to terminate when the server closes.
- 736e850a: Fixed an issue that was preventing compilation from working on Windows (#2712)

## 2.9.5

### Patch Changes

- e42ef24d: Fixed a publish problem in 2.9.4
- 81e28117: Make `eth_getStorageAt` spec-compliant. This means that the storage slot argument **must** have a length of 32 bytes (a hex-encoded string of length 66).

## 2.9.4

### Patch Changes

- 1de87072: Fix passing options and depth when inspecting a lazyObject or lazyFunction
- 7403ec1d: Stop publishing tsconfig.json files
- b9f997cb: Upgraded ethereumjs dependencies (thanks @LogvinovLeon!).
- 58aa161a: Expand the `data` object returned by the JSON-RPC response when a transaction or call reverts. Now it also includes the `message` and `data` fields. The `message` is the same message that is part of the response, and it's included to make things work better with ethers.js. The `data` field includes the return data of the transaction. These fields are included in the responses of the `eth_sendTransaction`, `eth_sendRawTransaction`, `eth_call` and `eth_estimateGas` methods when they revert.
- 78876d64: Fix a bug preventing to run the solcjs compiler.
- 1929e177: Fix a bug when formatting optional params in the help messages.
- 4238a921: Fixed a problem with `hardhat_mine` when used with `solidity-coverage`.
- 32cc90bf: Allow --version flag to be used when not in a Hardhat project directory
- b5273ce1: - Fixed a potential OOM error during parallel compilation
  - Added a `--concurrency` param to the compile task
- 97eb5820: The `CustomError` class is now exported in `hardhat/common`

## 2.9.3

### Patch Changes

- 74a12d7b: Fixed a bug preventing loggingEnabled from working properly and exposed userConfig field in HRE

## 2.9.2

### Patch Changes

- 8fda4036: - Fix a bug that would override mocha grep options within the test task
- dd0dc168: Fix a bug in Hardhat Network that prevented the forking functionality from working (#2528)
- 6ff1cb03: Fixed bug (#2352) preventing the disabling of node task logging via hardhat.config.

## 2.9.1

### Patch Changes

- 69a6434e: Fix a bug that made Hardhat Network hang when connecting MetaMask (#2380)

## 2.9.0

### Minor Changes

- bf017963: Add a new RPC method, `hardhat_mine`, which supports the mining of multiple blocks in a single call (#1112)
- 345ebab7: The `test` task now supports a `--parallel` flag to run tests in parallel. There are also two other new flags: `--bail`, to stop the execution after the first test failure, and `--grep`, to filter which tests should be run.

  To support running tests in parallel, the version of `mocha` used by Hardhat was upgraded to its latest version. This should be a mostly backward-compatible change, but there could be some edge cases where this breaks existing tests.

### Patch Changes

- 04f4b3a4: Added support for BIP39 passphrases (thanks @zhuqicn!)
- dda96346: Solidity files are now compiled in parallel
- ce06e238: Preserve any existing user's README when initializing a project (#1942)
- caecc59b: The test task now works correctly when a test file starts with `./` (fixes #2220).
- 87c50af1: A warning is now shown when a node version greater than the current LTS is used.
- b18e043b: Improved the performance of requests to remote RPC nodes by the use of connection pooling.

## 2.8.4

### Patch Changes

- 5473906d: The sample projects now include an empty `.prettierc` to make IDEs auto-formatting work properly in some scenarios.
- 38ee6230: Replace deprecated eth-sig-util with @metamask/eth-sig-util
- 2425201c: Upgraded the version of `@nomiclabs/hardhat-etherscan` used by the sample projects (#2217)

## 2.8.3

### Patch Changes

- 9b1de8e0: Full rework of vyper plugin (#2082, #1364, #1338, #1335, #1258)
- e2eb07cc: Use 40s as the default value for mocha's timeout and for the localhost network's timeout (#1549).

## 2.8.2

### Patch Changes

- 2794fc00: Show a special error when project initialization fails on windows

## 2.8.1

### Patch Changes

- 6753b930: Show warning if user doesn't export or exports empty object from Hardhat config file (issue #1490)
- 0a5ab4f8: Fix running the `test` task multiple times in a script (issue #1720)

## 2.8.0

### Minor Changes

- 3f212c11: Allow configuration of hardfork activation history, for use with unusual/custom chains/network

### Patch Changes

- ff80e1db: A fix to remove ansi escape characters when logging from hardhat node to file (issue #467).

## 2.7.1

### Patch Changes

- d867073c: Support `arrowGlacier` hardfork
- 10211542: Fix a bug that prevented Hardhat from working if the compilers list was partially downloaded (issue #1466)

## 2.7.0

### Minor Changes

- 4d277c97: Add a FIFO mode to Hardhat Network's mempool (Thanks @ngotchac!)
- d2d34737: Make the coinbase address customizable via a config field and a new RPC method.

### Patch Changes

- 99c17f43: Bump uuid package to remove a deprecation warning (thanks @yhuard!)
- 8076c43b: Fixed how the cumulative gas is computed for receipts and added a missing field (Thanks @ngotchac!)
- e6362902: Display similar artifact names in error output if given name is not found (#201)
- e087bd0b: Improve validation of private keys in the Hardhat config
- aa1a0080: Fix an issue with new versions of Node.js that prevented clients from connecting to Hardhat's node using 127.0.0.1
- 846f7856: Enable user configurable tsconfig path
- 89529afc: Print warning when user tries to use solc remapping (#1877)

## 2.6.8

### Patch Changes

- f35f3548: Add support for the `personal_sign RPC method to Hardhat Network.
- 692b9130: Throw an error for solc versions older than 0.4.11
- 4df2df4d: Add a new `hardhat_getAutomine` JSON-RPC method to Hardhat Network that returns `true` if automining is enabled and `false` if it's not.
- 91edb2aa: Add support for Solidity 0.8.7.
- c501e1ec: Added support for Solidity 0.8.6.
- 4ccd1f72: Enable solc's metadata by default (Thanks @chriseth!)
- 4f102576: Support Solidity 0.8.9
- 12158a06: Added support for Solidity 0.8.8
- 4c7fe24e: Add support for Solidity 0.8.5.
- d00a1a71: Print a warning in the node task if the default accounts are used.

## 2.6.7

### Patch Changes

- c2ab8198: Upgrade @solidity-parser/parser (fixes #1801)
- 3032c374: Fix `eth_feeHistory` computation (issue #1848)

## 2.6.6

### Patch Changes

- 09415141: Work around an issue that broke Hardhat Network when contracts were compiled in the middle of its execution

## 2.6.5

### Patch Changes

- e29e14c7: Add Advanced Sample Project that uses TypeScript.
- a00345ca: Small improvements to the advanced sample project.

## 2.6.4

### Patch Changes

- b62ddf32: Fix a bug in Hardhat Network's solidity source maps processing. Thanks @paulberg!

## 2.6.3

### Patch Changes

- c4b32d7d: Fix a bug that prevented Hardhat Network's tracing engine from working if an interface was used as a mapping key (Thanks @k06a!)

## 2.6.2

### Patch Changes

- abc380ce: Fix issue with networks that support `eth_feeHistory` but that don't support EIP-1559 (#1828).
