import type {
  SensitiveString,
  ResolvedConfigurationVariable,
} from "../../../types/config.js";

declare module "../../../types/config.js" {
  export interface TestPathsUserConfig {
    solidity?: string;
  }

  export interface TestPathsConfig {
    solidity: string;
  }
}

declare module "../../../types/test.js" {
  export interface SolidityTestFsPermissionsUserConfig {
    readWriteFile?: string[];
    readFile?: string[];
    writeFile?: string[];
    dangerouslyReadWriteDirectory?: string[];
    readDirectory?: string[];
    dangerouslyWriteDirectory?: string[];
  }

  export interface SolidityTestInvariantUserConfig {
    failurePersistDir?: string;
    runs?: number;
    depth?: number;
    failOnRevert?: boolean;
    callOverride?: boolean;
    dictionaryWeight?: number;
    includeStorage?: boolean;
    includePushBytes?: boolean;
    shrinkRunLimit?: number;
    timeout?: number | bigint;
  }

  export interface SolidityTestFuzzUserConfig {
    failurePersistDir?: string;
    runs?: number;
    maxTestRejects?: number;
    seed?: string;
    dictionaryWeight?: number;
    includeStorage?: boolean;
    includePushBytes?: boolean;
    showLogs?: boolean;
    timeout?: number | bigint;
    workers?: number;
  }

  export interface SolidityTestForkingUserConfig {
    url?: SensitiveString;
    blockNumber?: number | bigint;
    rpcEndpoints?: Record<string, SensitiveString>;
  }

  export interface SolidityTestProfileUserConfig {
    fsPermissions?: SolidityTestFsPermissionsUserConfig;
    isolate?: boolean;
    ffi?: boolean;
    allowInternalExpectRevert?: boolean;
    from?: string; // 0x-prefixed hex string
    txOrigin?: string; // 0x-prefixed hex string
    initialBalance?: bigint;
    blockBaseFeePerGas?: bigint;
    coinbase?: string; // 0x-prefixed hex string
    blockTimestamp?: bigint;
    prevRandao?: bigint;
    gasLimit?: bigint;
    memoryLimit?: number | bigint;
    blockGasLimit?: number | bigint | false;
    transactionGasCap?: number | bigint | false;
    fuzz?: SolidityTestFuzzUserConfig;
    invariant?: SolidityTestInvariantUserConfig;
    forking?: SolidityTestForkingUserConfig;
    /**
     * Files to leave out of EIP-712 struct collection, which otherwise covers
     * every struct a test source reaches through its imports. Use it to settle
     * a clash between two reachable structs of the same name.
     *
     * Globs match source names: `contracts/Foo.sol` for a project file,
     * `npm/<package>@<version>/...` for a dependency, whichever package
     * manager installed it. Forward slashes, no leading `./` or `/`.
     */
    eip712Types?: {
      exclude?: string[];
    };
  }

  export interface SolidityTestProfilesUserConfig {
    profiles: Record<string, SolidityTestProfileUserConfig>;
  }

  export type SolidityTestUserConfig =
    SolidityTestProfileUserConfig | SolidityTestProfilesUserConfig;

  export interface HardhatTestUserConfig {
    solidity?: SolidityTestUserConfig;
  }

  export interface SolidityTestFsPermissionsConfig {
    readWriteFile?: string[];
    readFile?: string[];
    writeFile?: string[];
    dangerouslyReadWriteDirectory?: string[];
    readDirectory?: string[];
    dangerouslyWriteDirectory?: string[];
  }

  export interface SolidityTestInvariantConfig {
    failurePersistDir?: string;
    runs?: number;
    depth?: number;
    failOnRevert?: boolean;
    callOverride?: boolean;
    dictionaryWeight?: number;
    includeStorage?: boolean;
    includePushBytes?: boolean;
    shrinkRunLimit?: number;
    timeout?: number;
  }

  export interface SolidityTestFuzzConfig {
    failurePersistDir?: string;
    runs?: number;
    maxTestRejects?: number;
    seed: string;
    dictionaryWeight?: number;
    includeStorage?: boolean;
    includePushBytes?: boolean;
    showLogs?: boolean;
    timeout?: number;
    workers?: number;
  }

  export interface SolidityTestForkingConfig {
    url?: ResolvedConfigurationVariable;
    blockNumber?: bigint;
    rpcEndpoints?: Record<string, ResolvedConfigurationVariable>;
  }

  export interface SolidityTestProfileConfig {
    rpcCachePath: string;
    fsPermissions?: SolidityTestFsPermissionsConfig;
    isolate?: boolean;
    ffi?: boolean;
    allowInternalExpectRevert?: boolean;
    from?: string; // 0x-prefixed hex string
    txOrigin?: string; // 0x-prefixed hex string
    initialBalance?: bigint;
    blockBaseFeePerGas?: bigint;
    coinbase?: string; // 0x-prefixed hex string
    blockTimestamp?: bigint;
    prevRandao?: bigint;
    gasLimit?: bigint;
    memoryLimit?: bigint;
    blockGasLimit?: number | bigint | false;
    transactionGasCap?: number | bigint | false;
    fuzz: SolidityTestFuzzConfig;
    invariant?: SolidityTestInvariantConfig;
    forking?: SolidityTestForkingConfig;
    /**
     * Files to leave out of EIP-712 struct collection, which otherwise covers
     * every struct a test source reaches through its imports. Use it to settle
     * a clash between two reachable structs of the same name.
     *
     * Globs match source names: `contracts/Foo.sol` for a project file,
     * `npm/<package>@<version>/...` for a dependency, whichever package
     * manager installed it. Forward slashes, no leading `./` or `/`.
     */
    eip712Types: {
      exclude: string[];
    };
  }

  export interface SolidityTestConfig {
    profiles: Record<string, SolidityTestProfileConfig>;
  }

  export interface HardhatTestConfig {
    solidity: SolidityTestConfig;
  }
}
