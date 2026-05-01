// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";

/// @title BomTok (BMT) - capped-supply ERC-20 with mint, burn, pause, and two-step ownership.
contract BomTok is ERC20, ERC20Burnable, ERC20Pausable, Ownable2Step {
    uint256 public constant MAX_SUPPLY = 1_000_000 ether;

    error MaxSupplyExceeded();
    error ZeroAddress();
    error ZeroAmount();

    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);
    constructor(address initialOwner) ERC20("BomTok", "BMT") Ownable(initialOwner) {}

    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (totalSupply() + amount > MAX_SUPPLY) revert MaxSupplyExceeded();
        _mint(to, amount);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    /// @inheritdoc ERC20
    function _update(address from, address to, uint256 value) internal override(ERC20, ERC20Pausable) {
        super._update(from, to, value);
        if (from == address(0) && value != 0) {
            emit TokensMinted(to, value);
        }
        if (to == address(0) && value != 0) {
            emit TokensBurned(from, value);
        }
    }
}
