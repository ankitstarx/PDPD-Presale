// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IPDPD {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function paused() external view returns (bool);
    function blacklisted(address user) external view returns (bool);
}

contract PDPDPresale is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    IERC20 public immutable usdt;
    IPDPD public immutable token;
    address public immutable treasury;

    uint256 public price;
    bool public saleActive;

    uint256 public minPurchase;
    uint256 public maxPurchase;

    uint256 public totalSold;

    event TokensPurchased(address indexed buyer, uint256 usdtAmount, uint256 tokensOut);
    event SaleStatusChanged(bool active);
    event PriceUpdated(uint256 oldPrice, uint256 newPrice);
    event PurchaseLimitsUpdated(uint256 minPurchase, uint256 maxPurchase);
    event UnsoldWithdrawn(address indexed to, uint256 amount);

    constructor(
        address _usdt,
        address _token,
        address _treasury,
        uint256 _price,
        uint256 _minPurchase,
        uint256 _maxPurchase
    ) Ownable(msg.sender) {
        require(_usdt != address(0), "Invalid USDT");
        require(_token != address(0), "Invalid token");
        require(_treasury != address(0), "Invalid treasury");
        require(_price > 0, "Invalid price");
        require(_minPurchase > 0, "Min must be > 0");
        require(_maxPurchase >= _minPurchase, "Max < min");

        usdt = IERC20(_usdt);
        token = IPDPD(_token);
        treasury = _treasury;

        price = _price;
        minPurchase = _minPurchase;
        maxPurchase = _maxPurchase;
    }

    function buy(uint256 usdtAmount) external nonReentrant whenNotPaused {
        require(saleActive, "Sale inactive");
        require(usdtAmount >= minPurchase, "Below minimum");
        require(usdtAmount <= maxPurchase, "Above maximum");

        require(!token.paused(), "Token paused");
        require(!token.blacklisted(msg.sender), "Blacklisted");

        uint256 tokensOut = (usdtAmount * price) / 1e6;
        require(tokensOut > 0, "Zero output");

        require(token.balanceOf(address(this)) >= tokensOut, "Insufficient liquidity");

        totalSold += tokensOut;

        usdt.safeTransferFrom(msg.sender, treasury, usdtAmount);
        require(token.transfer(msg.sender, tokensOut), "Transfer failed");

        emit TokensPurchased(msg.sender, usdtAmount, tokensOut);
    }

    function setSaleActive(bool _active) external onlyOwner {
        saleActive = _active;
        emit SaleStatusChanged(_active);
    }

    function setPrice(uint256 _price) external onlyOwner {
        require(_price > 0, "Invalid price");
        emit PriceUpdated(price, _price);
        price = _price;
    }

    function setPurchaseLimits(uint256 _min, uint256 _max) external onlyOwner {
        require(_min > 0, "Min > 0");
        require(_max >= _min, "Max < min");

        minPurchase = _min;
        maxPurchase = _max;

        emit PurchaseLimitsUpdated(_min, _max);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function withdrawUnsold(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "Invalid address");
        require(amount > 0, "Zero amount");
        require(token.balanceOf(address(this)) >= amount, "Insufficient balance");

        IERC20(address(token)).safeTransfer(to, amount);
        emit UnsoldWithdrawn(to, amount);
    }

    function recoverERC20(
        address tokenAddress,
        address to,
        uint256 amount
    ) external onlyOwner {
        require(tokenAddress != address(token), "Use withdrawUnsold");
        require(to != address(0), "Invalid address");

        IERC20(tokenAddress).safeTransfer(to, amount);
    }
}