// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

// Reaches `Clash` two imports away, via `ClashRelay.sol`, without naming it.
import "./ClashRelay.sol";

struct TransitiveClash {
  Clash clash;
  uint256 z;
}
