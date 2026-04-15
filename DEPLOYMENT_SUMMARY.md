# PDPD Presale Deployment Summary
**Deployment Date:** April 15, 2026

## Contract Addresses

### BSC Mainnet
- **Contract Address:** `0x9aC870de59Ac8823112b7e987519C738CDc2ca23`
- **BscScan:** https://bscscan.com/address/0x9aC870de59Ac8823112b7e987519C738CDc2ca23#code
- **Sourcify Verification:** https://repo.sourcify.dev/contracts/full_match/56/0x9aC870de59Ac8823112b7e987519C738CDc2ca23/
- **Status:** Deployed and Fully Verified ✅

### Ethereum Mainnet
- **Contract Address:** `0x9F355Be0600991Ce14Fe37D44799716A61752408`
- **Etherscan:** https://etherscan.io/address/0x9F355Be0600991Ce14Fe37D44799716A61752408#code
- **Sourcify Verification:** https://repo.sourcify.dev/contracts/full_match/1/0x9F355Be0600991Ce14Fe37D44799716A61752408/
- **Status:** Deployed and Fully Verified ✅

## Configuration Parameters

### Network-Specific Addresses
- **PDPD Token (Ethereum):** `0xa6ADa2b7Db038C076B5145d9FF4FaB1A04B9E4c1`
- **PDPD Token (BSC):** `0x2b10A57Ef44a6DE83622dd1e025c86c3Bb46bc0a`
- **USDT (Ethereum):** `0xdAC17F958D2ee523a2206206994597C13D831ec7`
- **USDT (BSC):** `0x55d398326f99059fF775485246999027B3197955`
- **Treasury (Both networks):** `0x051bdbC287ee64BCb6321eA4CA5FE69832861115`

### Presale Settings
- **Price:** 1000 PDPD per 1 USDT
- **Min Purchase:** 1000 USDT
- **Max Purchase:** 10000 USDT
- **Decimals:** USDT (6), PDPD (18)

## Deployment Commands
```bash
# BSC Mainnet
npm run deploy:bsc

# Ethereum Mainnet
npm run deploy:ethereum
```

## Contract Functions
- `buy(uint256 usdtAmount)` - Purchase PDPD tokens
- `setSaleActive(bool _active)` - Start/stop the presale
- `setPrice(uint256 _price)` - Update token price
- `setPurchaseLimits(uint256 _min, uint256 _max)` - Update min/max purchase limits
- `withdrawUnsold(address to, uint256 amount)` - Withdraw unsold PDPD tokens
- `pause()` / `unpause()` - Emergency pause/unpause

## Next Steps
1. Transfer PDPD tokens to the presale contracts
2. Call `setSaleActive(true)` to start the presale
3. Monitor the presale progress
4. Withdraw funds from treasury as needed

## Security Notes
- Contracts use OpenZeppelin standards (ReentrancyGuard, Pausable, Ownable)
- Emergency pause functionality available
- Only owner can modify critical parameters
- Funds automatically sent to treasury on purchase