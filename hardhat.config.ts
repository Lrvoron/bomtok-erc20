import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { defineConfig } from "hardhat/config";

import { loadDotEnvFromProjectRoot } from "./env-loader.js";

loadDotEnvFromProjectRoot(dirname(fileURLToPath(import.meta.url)));

/** Normalize key for ethers/Hardhat: trim, strip accidental quotes, ensure 0x before 64 hex chars (some RPC nodes reject unprefixed addresses in eth_getTransactionCount). */
function normalizedPrivateKey(raw: string): string {
  let key = raw.trim().replace(/^["']+|["']+$/g, "");
  if (key === "") return "";
  const body = /^0x/i.test(key) ? key.slice(2) : key;
  if (/^[0-9a-fA-F]{64}$/.test(body)) {
    return `0x${body.toLowerCase()}`;
  }
  return /^0x/i.test(key) ? key : `0x${key}`;
}

const rpcUrl = (process.env.RPC_URL ?? "").trim();
const privateKey = normalizedPrivateKey(process.env.PRIVATE_KEY ?? "");
const etherscanApiKey = (process.env.ETHERSCAN_API_KEY ?? "").trim();
// Sepolia is always registered; if RPC_URL is empty, use a public endpoint (prefer your own for production).
const sepoliaRpcUrl =
  rpcUrl !== "" ? rpcUrl : "https://ethereum-sepolia-rpc.publicnode.com";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.27",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    localhost: {
      type: "http",
      chainType: "l1",
      url: "http://127.0.0.1:8545",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: sepoliaRpcUrl,
      accounts: privateKey !== "" ? [privateKey] : [],
    },
  },
  verify: {
    etherscan: {
      apiKey: etherscanApiKey,
    },
  },
});
