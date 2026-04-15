import { ethers, run, network } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // User provided parameters
  const usdtAddress = "0xDeFe04878Eac4B900C7B8341B5e3D1A1B7BF0418";
  const treasuryAddress = "0x06636a358B10Cb8eAf6D9308e979fE56424daFdf";
  
  // Price: 1000 PDPD per 1 USDT
  // Contract logic: tokensOut = (usdtAmount * price) / 1e6
  // If usdtAmount is 1e6 (1 USDT), tokensOut = price.
  // We want 1 USDT to buy 1000 PDPD (1000 * 1e18).
  const price = ethers.parseEther("1000"); // 1000 * 1e18

  const minPurchase = ethers.parseUnits("1000", 6); // 1000 USDT
  const maxPurchase = ethers.parseUnits("10000", 6); // 10000 USDT

  // Network specific PDPD token addresses
  let tokenAddress = "";
  if (network.name === "sepolia") {
    tokenAddress = "0x6F4f3024E616Ebb7b05Da732895455F28530ce66";
  } else if (network.name === "bscTestnet") {
    tokenAddress = "0x91aB71A15082F42AA56aF9EA62F1Dd15DD8f29a5";
  } else {
    throw new Error("Unsupported network for deployment");
  }

  console.log("Network:", network.name);
  console.log("Token Address:", tokenAddress);
  console.log("USDT Address:", usdtAddress);
  console.log("Treasury Address:", treasuryAddress);
  console.log("Price (per 1 USDT):", ethers.formatEther(price), "Token units");
  console.log("Min Purchase:", ethers.formatUnits(minPurchase, 6), "USDT");
  console.log("Max Purchase:", ethers.formatUnits(maxPurchase, 6), "USDT");

  const PDPDPresale = await ethers.getContractFactory("PDPDPresale");
  const presale = await PDPDPresale.deploy(
    usdtAddress,
    tokenAddress,
    treasuryAddress,
    price,
    minPurchase,
    maxPurchase
  );

  await presale.waitForDeployment();
  const presaleAddress = await presale.getAddress();

  console.log("PDPDPresale deployed to:", presaleAddress);

  // Wait for 5 block confirmations for verification
  console.log("Waiting for block confirmations...");
  await presale.deploymentTransaction()?.wait(5);

  console.log("Verifying contract...");
  try {
    await run("verify:verify", {
      address: presaleAddress,
      constructorArguments: [
        usdtAddress,
        tokenAddress,
        treasuryAddress,
        price,
        minPurchase,
        maxPurchase
      ],
    });
    console.log("Contract verified successfully");
  } catch (error: any) {
    if (error.message.toLowerCase().includes("already verified")) {
      console.log("Contract already verified");
    } else {
      console.error("Error verifying contract:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
