// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Eip712Test} from "./Eip712Test.sol";
import {LeftHolder, RightHolder} from "../contracts/conflict/InOneFile.sol";
import {Clash} from "../contracts/conflict/ClashOther.sol";
import {Wrapper} from "../contracts/conflict/Wrapper.sol";
import {TransitiveClash} from "../contracts/conflict/TransitiveClash.sol";
// Unused by name: both imports exist only to make the two `Ledger`
// declarations reachable from one test.
import {LedgerAHolder} from "../contracts/conflict/LedgerA.sol";
import {LedgerBHolder} from "../contracts/conflict/LedgerB.sol";

/// Every case reaches two declarations of one name and declares neither, so
/// every lookup fails.
contract ConflictingStructsTest is Eip712Test {
  function test_twoContractsInOneFileDeclareTheName() public pure {
    vm.eip712HashType("Conflict");
  }

  function test_twoFilesDeclareTheName() public pure {
    vm.eip712HashType("Clash");
  }

  function test_aStructDependsOnTheClashingName() public pure {
    vm.eip712HashType("Wrapper");
  }

  // The ambiguity is two imports away; see `TransitiveClash.sol`.
  function test_aStructTransitivelyReachesTheClashingName() public pure {
    vm.eip712HashType("TransitiveClash");
  }

  // The two differ only in a non-encodable member; see `LedgerB.sol`.
  function test_twoFilesDeclareTheNameDifferingOnlyInANonEncodableMember()
    public
    pure
  {
    vm.eip712HashType("Ledger");
  }
}
