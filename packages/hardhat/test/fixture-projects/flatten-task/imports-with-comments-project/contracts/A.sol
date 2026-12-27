pragma solidity ^0.8.0;

import "./B.sol"; // B; and its comment
import {
    C, // This semicolon doesn't end the import;
    D
} from "./C.sol"; /* C */
import"./B.sol"; import{C as C2} from "./C.sol";

/*
import isn't a statement here
*/
contract A is B {
    uint256 public a;
}
