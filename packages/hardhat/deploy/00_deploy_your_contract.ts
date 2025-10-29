import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
// Import 'Contract' is not strictly needed here but kept for context.
// import { Contract } from "ethers";

/**
 * Deploys the "TransparentDonation" contract.
 * This script is executed by `yarn deploy` or `yarn deploy --network [testnet]`.
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployTransparentDonation: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  // Get the deployer account and the deploy function from Hardhat Runtime Environment
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("Starting deployment of TransparentDonation...");

  // Deploy the contract
  await deploy("TransparentDonation", {
    from: deployer,
    // FIX 1: The TransparentDonation contract constructor takes NO arguments.
    args: [],
    log: true,
    // autoMine speeds up deployment on local networks
    autoMine: true,
  });

  // FIX 2: All extraneous code (like const yourContract = ... and console.log(yourContract.greeting()))
  // has been removed to prevent linting and runtime errors.

  console.log("TransparentDonation deployed successfully.");
};

export default deployTransparentDonation;

// FIX 3: Set the tag to match your contract name
deployTransparentDonation.tags = ["TransparentDonation"];
