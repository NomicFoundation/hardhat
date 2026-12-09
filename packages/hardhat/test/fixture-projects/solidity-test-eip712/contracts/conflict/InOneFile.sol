// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract LeftHolder {
  struct Conflict {
    uint256 a;
  }
}

contract RightHolder {
  // Same name as `LeftHolder`'s, different members, same file.
  struct Conflict {
    address b;
  }
}
