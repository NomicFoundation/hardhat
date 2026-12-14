// SPDX-License-Identifier: MIT
pragma solidity ^0.7.0;

// Declares no base contract, as the shared `BaseTest.sol` is `^0.8.0` and
// would drag this suite onto a parsable compiler.
contract LegacySolcTest {
  function testLegacySolcPasses() public pure {
    // Always passes; the assertion is on the warning EDR reports for this
    // suite, which has no inline configuration to apply.
  }
}
