// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract TupleOverloads {
    struct Input {
        uint256 value;
    }

    function foo(Input calldata input, address account) external pure returns (uint256) {
        return input.value + uint160(account);
    }

    function foo(Input calldata input) external pure returns (uint256) {
        return input.value;
    }
}

contract TupleOverloadsTest {
    function testTupleOverloads() public {
        TupleOverloads target = new TupleOverloads();
        TupleOverloads.Input memory input = TupleOverloads.Input({value: 1});

        require(target.foo(input, address(1)) == 2);
        require(target.foo(input) == 1);
    }
}
