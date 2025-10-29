import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys a contract named "TransparentDonation"
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployYourContract: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  await deploy("TransparentDonation", {
    from: deployer,
    log: true,
    autoMine: true,
  });


  const yourContract = await hre.ethers.getContract<Contract>("TransparentDonation", deployer);
  

  // console.log("👋 Initial greeting:", await yourContract.greeting()); 
};

export default deployYourContract;


deployYourContract.tags = ["TransparentDonation"];