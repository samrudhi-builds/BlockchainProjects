import { useContract } from '@thirdweb-dev/react';
import { crowdFundingContractAddress } from '../constants';
import crowdfundingAbi from '../constants/crowdfunding-abi.json';

export default function useCrowdFundingContract() {
  return useContract(crowdFundingContractAddress, crowdfundingAbi);
}
