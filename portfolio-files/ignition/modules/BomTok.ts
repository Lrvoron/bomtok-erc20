import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { isAddress } from "ethers";

const fromEnv = process.env.OWNER_ADDRESS?.trim();

if (fromEnv === undefined || fromEnv === "" || !isAddress(fromEnv)) {
  throw new Error("OWNER_ADDRESS must be set in .env and be a valid address");
}

const INITIAL_OWNER = fromEnv;

export default buildModule("BomTokModule", (m) => {
  const bomTok = m.contract("BomTok", [INITIAL_OWNER]);

  return { bomTok };
});
