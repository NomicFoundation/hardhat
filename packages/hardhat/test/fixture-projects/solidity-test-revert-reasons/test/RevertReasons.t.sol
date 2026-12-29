// SPDX-License-Identifier: MIT
pragma solidity ^0.8.4;

interface ITarget {
  function missing() external view;
}

contract RevertReasonsTest {
  error InsufficientBalance(uint256 available, uint256 required);

  function testReasonString() public pure {
    revert("insufficient balance");
  }

  function testPanic() public pure {
    assert(false);
  }

  function testCustomError() public pure {
    revert InsufficientBalance(2, 5);
  }

  function testUnknownCustomError() public pure {
    // Return ABI-encoded error data without declaring the error in the ABI.
    bytes memory data = abi.encodeWithSignature("UnknownError(uint256)", 42);
    assembly {
      revert(add(data, 32), mload(data))
    }
  }

  function testUnknownSelector() public view {
    // No revert data: the diagnostic must come from the stack trace.
    ITarget(address(this)).missing();
  }
}
