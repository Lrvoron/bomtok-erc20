# BomTok (BMT) - ERC-20 Portfolio Project

Production-style ERC-20 token project built with Hardhat 3, Solidity, TypeScript, Mocha, and Ethers v6.

## Contract Info

- Name: `BomTok`
- Symbol: `BMT`
- Network: `Sepolia`
- Deployed address: `0xEDFb0B4E934E6515E2A027d3af46997dC9c983E1`
- Solidity version: `^0.8.27`
- Explorer: [Sepolia Etherscan](https://sepolia.etherscan.io/address/0xEDFb0B4E934E6515E2A027d3af46997dC9c983E1#code)

## Features

- ERC-20 token based on OpenZeppelin v5
- Fixed cap: `MAX_SUPPLY = 1,000,000 BMT`
- Owner-only mint with cap checks
- Burn support (`ERC20Burnable`)
- Pause/unpause support (`ERC20Pausable`)
- Secure ownership transfer (`Ownable2Step`)
- Custom errors for gas-efficient reverts:
  - `MaxSupplyExceeded`
  - `ZeroAddress`
  - `ZeroAmount`
- Custom events:
  - `TokensMinted`
  - `TokensBurned`

## Tech Stack

- Hardhat v3 (TypeScript, ESM)
- Ethers.js v6
- Mocha + Chai
- OpenZeppelin Contracts v5

## Project Structure

- `contracts/BomTok.sol` - token smart contract
- `test/BomTok.test.ts` - full test suite
- `ignition/modules/BomTok.ts` - Ignition deploy module
- `scripts/deploy-bomtok.ts` - deploy script for Sepolia
- `hardhat.config.ts` - networks, compiler, verification config
- `.env.example` - environment template

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from template:

```bash
cp .env.example .env
```

3. Fill `.env` values:

```env
RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
OWNER_ADDRESS=
```

## Local Development

Compile:

```bash
npx hardhat compile
```

Run tests:

```bash
npx hardhat test
```

## Deploy

Deploy to Sepolia with the script:

```bash
npm run deploy:sepolia
```

Alternative deploy via Ignition:

```bash
npx hardhat ignition deploy ignition/modules/BomTok.ts --network sepolia --reset
```

## Verify

Use the deployed contract address and constructor arg (`initialOwner`):

```bash
npx hardhat verify --network sepolia 0xEDFb0B4E934E6515E2A027d3af46997dC9c983E1 "OWNER_ADDRESS_FROM_ENV"
```

## Test Coverage (Implemented)

- Correct token name and symbol
- Owner can mint
- Non-owner cannot mint
- Cannot mint above max supply
- Owner can pause/unpause
- Transfers are blocked while paused
- Owner can burn tokens
- Two-step ownership transfer works

## Notes

- Keep `.env` private and never commit it.
- If `.env` is edited, save the file before running commands.
- For portfolio/demo, use Sepolia test funds only.
