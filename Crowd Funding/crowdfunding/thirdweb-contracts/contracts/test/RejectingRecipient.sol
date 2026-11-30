// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.9;

import "../CrowdFunding.sol";

contract RejectingRecipient {
    function create(CrowdFunding funding, uint256 deadline) external {
        funding.createCampaign(address(this), "Test campaign", 1 ether, "", deadline, "");
    }

    receive() external payable {
        revert("Test recipient rejects payment");
    }
}
