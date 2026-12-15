// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

struct TestStruct {
  uint a;
  uint b;
}

struct AddressStruct {
  address a;
  uint b;
}

contract Events {
  event WithoutArgs();
  event WithIntArg(int i);
  event WithTwoUintArgs(uint u, uint v);
  event WithTwoUintArgsNoParamName(uint, uint);
  event WithTwoUintArgsMixedParamName(uint u, uint);
  event SameEventDifferentArgs(uint u);
  event SameEventDifferentArgs(uint u, uint v);
  event SameEventDifferentArgs(uint u, string s);
  event SameEventDifferentArgs(uint u, uint v, string s);
  event OverloadedUnnamedArgs(uint);
  event OverloadedUnnamedArgs(uint, uint);
  event OverloadedWithZeroArgs();
  event OverloadedWithZeroArgs(uint u);
  event AnonymousEvent(uint indexed a, uint b) anonymous;
  event MixedAnonymousOverload(uint u);
  event MixedAnonymousOverload(uint indexed a, uint b) anonymous;
  event WithString(string s);
  event WithArray(uint[] a);
  event WithStruct(TestStruct a);
  event WithAddress(address a);
  event WithAddressArray(address[] a);
  event WithAddressStruct(AddressStruct s);
  event WithIndexedString(string indexed s);
  event WithIndexedBytes(bytes indexed b);
  event WithIndexedBytes32(bytes32 indexed b);
  event WithUintAndIndexedString(uint u, string indexed s);
  event WithIndexedStringNoParamName(string indexed);

  constructor() {}

  function doNotEmit() public {}

  function reverts() public {
    revert("Intentional revert for testing purposes");
  }

  function emitWithoutArgs() public {
    emit WithoutArgs();
  }

  function emitInt(int i) public {
    emit WithIntArg(i);
  }

  function emitTwoUints(uint u, uint v) public {
    emit WithTwoUintArgs(u, v);
  }

  function emitMultipleTwoUints() public {
    emit WithoutArgs();
    emit WithTwoUintArgs(1, 2);
    emit WithTwoUintArgs(3, 4);
    emit WithTwoUintArgs(5, 6);
    emit WithoutArgs();
  }

  function emitTwoUintsNoParamName(uint u, uint v) public {
    emit WithTwoUintArgsNoParamName(u, v);
  }

  function emitTwoUintsMixedParamName(uint u, uint v) public {
    emit WithTwoUintArgsMixedParamName(u, v);
  }

  function emitSameEventDifferentArgs1(uint u) public {
    emit SameEventDifferentArgs(u);
  }

  function emitSameEventDifferentArgs2(uint u, string memory s) public {
    emit SameEventDifferentArgs(u, s);
  }

  function emitSameEventDifferentArgs3(uint u, uint v, string memory s) public {
    emit SameEventDifferentArgs(u, v, s);
  }

  function emitSameEventDifferentArgs1And3(
    uint u,
    uint v,
    string memory s
  ) public {
    emit SameEventDifferentArgs(u);
    emit SameEventDifferentArgs(u, v, s);
  }

  function emitOverloadedUnnamedArgsBoth(uint u, uint v) public {
    emit OverloadedUnnamedArgs(u);
    emit OverloadedUnnamedArgs(u, v);
  }

  function emitOverloadedWithZeroArgs0() public {
    emit OverloadedWithZeroArgs();
  }

  function emitOverloadedWithZeroArgs1(uint u) public {
    emit OverloadedWithZeroArgs(u);
  }

  function emitMixedAnonymousOverloadRegular(uint u) public {
    emit MixedAnonymousOverload(u);
  }

  function emitString(string memory s) public {
    emit WithString(s);
  }

  function emitArray(uint[] memory a) public {
    emit WithArray(a);
  }

  function emitStruct(TestStruct memory a) public {
    emit WithStruct(a);
  }

  function emitAddress(address a) public {
    emit WithAddress(a);
  }

  function emitAddressArray(address[] memory a) public {
    emit WithAddressArray(a);
  }

  function emitAddressStruct(AddressStruct memory s) public {
    emit WithAddressStruct(s);
  }

  function emitIndexedString(string memory s) public {
    emit WithIndexedString(s);
  }

  function emitIndexedBytes(bytes memory b) public {
    emit WithIndexedBytes(b);
  }

  function emitIndexedBytes32(bytes32 b) public {
    emit WithIndexedBytes32(b);
  }

  function emitUintAndIndexedString(uint u, string memory s) public {
    emit WithUintAndIndexedString(u, s);
  }

  function emitIndexedStringNoParamName(string memory s) public {
    emit WithIndexedStringNoParamName(s);
  }
}
