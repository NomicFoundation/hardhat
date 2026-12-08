// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Eip712Test} from "./Eip712Test.sol";
import {Clash as ImportedClash} from "../contracts/conflict/ClashOther.sol";

// Shaped differently from `Clash.sol`'s, so a direct lookup shows which
// declaration answered. The unused import above makes `ClashOther.sol`'s
// `Clash` reachable too, so the name is ambiguous for anything that merely
// references it.
struct Clash {
  bool settled;
  uint256 amount;
}

// Solidity scoping resolves `Clash` to this file's declaration, but EDR
// inlines dependencies by bare name, so the ambiguity elsewhere still rejects
// this.
struct AsksForClash {
  Clash inner;
  uint256 n;
}

contract AskingSourceWinsTest is Eip712Test {
  function test_theAskingSourceWinsTheClash() public pure {
    assertTypeHash("Clash", "Clash(bool settled,uint256 amount)");
  }

  function test_aStructInTheAskingSourceReferencesTheClashingName()
    public
    pure
  {
    vm.eip712HashType("AsksForClash");
  }
}
