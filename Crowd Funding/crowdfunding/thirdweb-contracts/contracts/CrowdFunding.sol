// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.9;

contract CrowdFunding {
    struct Campaign {
        string title;
        uint256 target;
        string description;
        uint256 deadline;
        address[] donators;
        uint256[] donations;
        uint256 amountCollected;
        address owner;
        string image;
    }

    mapping(uint256 => Campaign) public campaigns;
    uint256 public numberofCampaigns;

    constructor() {
        require(block.chainid == 80002 || block.chainid == 31337, "Amoy or local Hardhat only");
    }

    function createCampaign(
        address owner,
        string calldata title,
        uint256 target,
        string calldata description,
        uint256 deadline,
        string calldata image
    ) external returns (uint256 id) {
        require(owner == msg.sender, "Owner must be the caller");
        require(bytes(title).length > 0, "Title is required");
        require(target > 0, "Target must be positive");
        require(deadline > block.timestamp, "Deadline must be in the future");

        id = numberofCampaigns++;
        Campaign storage campaign = campaigns[id];
        campaign.owner = owner;
        campaign.title = title;
        campaign.target = target;
        campaign.description = description;
        campaign.deadline = deadline;
        campaign.image = image;
    }

    function donateToCampaign(uint256 id) external payable {
        require(id < numberofCampaigns, "Campaign does not exist");
        Campaign storage campaign = campaigns[id];
        require(block.timestamp < campaign.deadline, "Campaign has ended");
        require(msg.value > 0, "Donation must be positive");

        campaign.donators.push(msg.sender);
        campaign.donations.push(msg.value);
        campaign.amountCollected += msg.value;

        (bool sent, ) = payable(campaign.owner).call{value: msg.value}("");
        require(sent, "Donation transfer failed");
    }

    function getCampaign(uint256 id) external view returns (Campaign memory) {
        require(id < numberofCampaigns, "Campaign does not exist");
        return campaigns[id];
    }

    function getDonators(uint256 id) external view returns (address[] memory, uint256[] memory) {
        require(id < numberofCampaigns, "Campaign does not exist");
        return (campaigns[id].donators, campaigns[id].donations);
    }

    function getCampaigns() external view returns (Campaign[] memory) {
        Campaign[] memory result = new Campaign[](numberofCampaigns);
        for (uint256 id = 0; id < numberofCampaigns; id++) {
            result[id] = campaigns[id];
        }
        return result;
    }
}
