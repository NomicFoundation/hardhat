// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ModernSolcTest {
  /// forge-config: default.fuzz.runs = 7
  function testFuzzWithInlineConfig(uint256 x) public pure {
    // Always passes; the directive above caps the fuzz runs at 7, which the
    // integration test verifies via the reported run count.
  }
}
