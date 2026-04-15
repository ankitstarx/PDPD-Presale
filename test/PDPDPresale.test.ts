import { expect } from "chai";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { PDPDPresale, MockERC20, MockPDPD } from "../typechain-types";

describe("PDPDPresale", function () {
  let presale: PDPDPresale;
  let usdt: MockERC20;
  let token: MockPDPD;
  let owner: SignerWithAddress;
  let treasury: SignerWithAddress;
  let buyer: SignerWithAddress;

  const price = ethers.parseEther("1000"); // 1000 PDPD per 1 USDT
  const minPurchase = ethers.parseUnits("1000", 6);
  const maxPurchase = ethers.parseUnits("10000", 6);

  beforeEach(async function () {
    [owner, treasury, buyer] = await ethers.getSigners();

    // Deploy Mock USDT
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    usdt = await MockERC20.deploy("Tether USDT", "USDT", 6);

    // Deploy Mock PDPD
    const MockPDPD = await ethers.getContractFactory("MockPDPD");
    token = await MockPDPD.deploy("Peggy The DeadPool Dog Coin", "PDPD");

    // Deploy Presale
    const PDPDPresale = await ethers.getContractFactory("PDPDPresale");
    presale = await PDPDPresale.deploy(
      await usdt.getAddress(),
      await token.getAddress(),
      treasury.address,
      price,
      minPurchase,
      maxPurchase
    );

    // Initial funding
    await token.mint(await presale.getAddress(), ethers.parseEther("10000000")); // 10M tokens
    await usdt.mint(buyer.address, ethers.parseUnits("20000", 6)); // 20k USDT
  });

  it("Should buy tokens correctly", async function () {
    await presale.setSaleActive(true);
    
    const usdtAmount = ethers.parseUnits("1000", 6);
    await usdt.connect(buyer).approve(await presale.getAddress(), usdtAmount);

    const expectedTokens = (usdtAmount * price) / BigInt(1e6);
    
    await expect(presale.connect(buyer).buy(usdtAmount))
      .to.emit(presale, "TokensPurchased")
      .withArgs(buyer.address, usdtAmount, expectedTokens);

    expect(await token.balanceOf(buyer.address)).to.equal(expectedTokens);
    expect(await usdt.balanceOf(treasury.address)).to.equal(usdtAmount);
  });

  it("Should fail if sale is inactive", async function () {
    const usdtAmount = ethers.parseUnits("1000", 6);
    await usdt.connect(buyer).approve(await presale.getAddress(), usdtAmount);

    await expect(presale.connect(buyer).buy(usdtAmount))
      .to.be.revertedWith("Sale inactive");
  });

  it("Should fail if below minimum", async function () {
    await presale.setSaleActive(true);
    const usdtAmount = ethers.parseUnits("500", 6);
    await usdt.connect(buyer).approve(await presale.getAddress(), usdtAmount);

    await expect(presale.connect(buyer).buy(usdtAmount))
      .to.be.revertedWith("Below minimum");
  });

  it("Should fail if buyer is blacklisted in token", async function () {
    await presale.setSaleActive(true);
    await token.setBlacklisted(buyer.address, true);
    
    const usdtAmount = ethers.parseUnits("1000", 6);
    await usdt.connect(buyer).approve(await presale.getAddress(), usdtAmount);

    await expect(presale.connect(buyer).buy(usdtAmount))
      .to.be.revertedWith("Blacklisted");
  });
});
