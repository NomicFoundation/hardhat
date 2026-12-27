// Sources flattened with hardhat v{HARDHAT_VERSION} https://hardhat.org

// File contracts/B.sol

pragma solidity ^0.8.0;

contract B {}


// File contracts/C.sol

pragma solidity ^0.8.0;

contract C {}

contract D {}


// File contracts/A.sol

pragma solidity ^0.8.0;
// B; and its comment
/* C */

/*
import isn't a statement here
*/
contract A is B {
    uint256 public a;
}
