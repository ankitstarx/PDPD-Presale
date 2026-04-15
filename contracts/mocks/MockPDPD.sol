// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract MockPDPD is ERC20, Pausable {
    mapping(address => bool) public blacklisted;

    constructor(string memory name, string memory symbol) ERC20(name, symbol) {}

    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }

    function setBlacklisted(address user, bool status) public {
        blacklisted[user] = status;
    }

    function setPaused(bool status) public {
        if (status) _pause();
        else _unpause();
    }
}
