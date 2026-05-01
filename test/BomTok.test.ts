import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

async function deployBomTok(ownerAddress: string) {
  const contract = await ethers.deployContract("BomTok", [ownerAddress]);
  await contract.waitForDeployment();
  return contract;
}

describe("BomTok", function () {
  let token: Awaited<ReturnType<typeof deployBomTok>>;
  let owner: Awaited<ReturnType<typeof ethers.getSigners>>[0];
  let addr1: Awaited<ReturnType<typeof ethers.getSigners>>[1];

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    token = await deployBomTok(owner.address);
  });

  it("has correct name and symbol", async function () {
    expect(await token.name()).to.equal("BomTok");
    expect(await token.symbol()).to.equal("BMT");
  });

  it("lets the owner mint tokens", async function () {
    const amount = ethers.parseUnits("100", 18);
    await expect(token.mint(addr1.address, amount))
      .to.emit(token, "TokensMinted")
      .withArgs(addr1.address, amount);
    expect(await token.balanceOf(addr1.address)).to.equal(amount);
  });

  it("reverts when a non-owner tries to mint", async function () {
    const amount = ethers.parseUnits("1", 18);
    await expect(token.connect(addr1).mint(addr1.address, amount)).to.be.revertedWithCustomError(
      token,
      "OwnableUnauthorizedAccount",
    );
  });

  it("reverts with MaxSupplyExceeded when minting past the cap", async function () {
    const cap = await token.MAX_SUPPLY();
    await token.mint(owner.address, cap);
    await expect(token.mint(owner.address, 1n)).to.be.revertedWithCustomError(token, "MaxSupplyExceeded");
  });

  it("lets the owner pause and unpause", async function () {
    await token.pause();
    expect(await token.paused()).to.equal(true);
    await token.unpause();
    expect(await token.paused()).to.equal(false);
  });

  it("reverts transfers while paused", async function () {
    const amount = ethers.parseUnits("50", 18);
    await token.mint(addr1.address, amount);
    await token.pause();
    await expect(token.connect(addr1).transfer(owner.address, amount)).to.be.revertedWithCustomError(
      token,
      "EnforcedPause",
    );
  });

  it("lets the owner burn their own tokens", async function () {
    const amount = ethers.parseUnits("25", 18);
    await token.mint(owner.address, amount);
    await expect(token.burn(amount)).to.emit(token, "TokensBurned").withArgs(owner.address, amount);
    expect(await token.balanceOf(owner.address)).to.equal(0n);
  });

  it("completes two-step ownership transfer", async function () {
    expect(await token.owner()).to.equal(owner.address);
    await token.transferOwnership(addr1.address);
    expect(await token.pendingOwner()).to.equal(addr1.address);
    await token.connect(addr1).acceptOwnership();
    expect(await token.owner()).to.equal(addr1.address);
  });
});
