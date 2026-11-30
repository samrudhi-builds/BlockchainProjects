import { ethers } from 'ethers';

export const AMOY_CHAIN_ID = 80002;
export const crowdFundingContractAddress = import.meta.env.VITE_CONTRACT_ADDRESS?.trim();
export const thirdwebClientId = import.meta.env.VITE_THIRDWEB_CLIENT_ID?.trim();

export const crowdfundingConfigured =
  Boolean(thirdwebClientId) &&
  ethers.utils.isAddress(crowdFundingContractAddress ?? '') &&
  crowdFundingContractAddress.toLowerCase() !== ethers.constants.AddressZero;
