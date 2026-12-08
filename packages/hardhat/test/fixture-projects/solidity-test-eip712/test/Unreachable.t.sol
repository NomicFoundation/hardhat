// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Eip712Test} from "./Eip712Test.sol";

/// Imported by no test; see `contracts/Unreachable.sol`.
contract UnreachableStructTest is Eip712Test {
  function test_aStructNoImportReaches() public pure {
    vm.eip712HashType("Unreachable");
  }
}
