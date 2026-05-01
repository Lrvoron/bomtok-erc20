import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { network } from "hardhat";
import { isAddress } from "ethers";

import { loadDotEnvFromProjectRoot } from "../env-loader.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
loadDotEnvFromProjectRoot(projectRoot);

const ownerRaw = (process.env.OWNER_ADDRESS ?? "").trim();
if (ownerRaw === "" || !isAddress(ownerRaw)) {
  throw new Error("OWNER_ADDRESS must be set in .env and be a valid address");
}
const initialOwner = ownerRaw;

function privateKeyHexBody(raw: string): string {
  let s = raw.replace(/^\uFEFF/, "").trimEnd();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  s = s.replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, "");

  while (/^0x/i.test(s)) {
    s = s.slice(2);
  }

  return s.toLowerCase();
}

const rawEnvPk = (process.env.PRIVATE_KEY ?? "").trim();

if (/\s/.test(rawEnvPk.trim()) && /[a-zA-Z]{3,}/.test(rawEnvPk)) {
  throw new Error(
    "PRIVATE_KEY looks like a recovery phrase. Export the private key and use one hex string.",
  );
}

const pkBody = privateKeyHexBody(rawEnvPk);

if (pkBody === "") {
  throw new Error(
    [
      "PRIVATE_KEY is empty after reading .env.",
      `File: ${resolve(projectRoot, ".env")}`,
      "Save the .env file and rerun deploy.",
    ].join(" "),
  );
}

if (!/^[0-9a-f]+$/i.test(pkBody)) {
  throw new Error(
    "PRIVATE_KEY must contain only 0-9 and a-f characters.",
  );
}

if (pkBody.length === 40) {
  throw new Error(
    "PRIVATE_KEY appears to be a wallet address. A private key must be 64 hex chars.",
  );
}

if (pkBody.length !== 64) {
  throw new Error(
    `PRIVATE_KEY must be exactly 64 hex chars after 0x, got ${pkBody.length}.`,
  );
}

process.env.PRIVATE_KEY = `0x${pkBody}`;

const { ethers } = await network.create({ network: "sepolia" });

const [deployer] = await ethers.getSigners();
if (deployer === undefined) {
  throw new Error(
    "No signer available for sepolia. Check PRIVATE_KEY and network config.",
  );
}

console.log("Deploying from:", deployer.address);
console.log("Token owner (constructor):", initialOwner);

const BomTok = await ethers.getContractFactory("BomTok");
const bomTok = await BomTok.deploy(initialOwner);
await bomTok.waitForDeployment();

console.log("BomTok deployed:", await bomTok.getAddress());
