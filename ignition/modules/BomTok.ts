import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { isAddress } from "ethers";

const DEFAULT_OWNER = "0x8a3aa3f55ba833a3008ae0e339a282fb83f27791";

const fromEnv = process.env.OWNER_ADDRESS?.trim();
const INITIAL_OWNER =
  fromEnv !== undefined && fromEnv !== "" && isAddress(fromEnv)
    ? fromEnv
    : DEFAULT_OWNER;

export default buildModule("BomTokModule", (m) => {
  const bomTok = m.contract("BomTok", [INITIAL_OWNER]);

  return { bomTok };
});
