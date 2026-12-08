// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Eip712Test} from "./Eip712Test.sol";
import {HoldsMapping, WithMapping} from "../contracts/nonencodable/Mappings.sol";

/// Both fail: EIP-712 cannot encode a mapping, and that propagates to
/// dependents.
contract NonEncodableStructsTest is Eip712Test {
  function test_aMemberHasNoEip712Encoding() public pure {
    vm.eip712HashType("WithMapping");
  }

  function test_aDependencyHasNoEip712Encoding() public pure {
    vm.eip712HashType("HoldsMapping");
  }
}
