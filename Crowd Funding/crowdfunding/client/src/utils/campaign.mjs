import { ethers } from 'ethers';

export function campaignIdFromPath(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function positiveAmount(value) {
  let amount;
  try {
    amount = ethers.utils.parseEther(value.trim());
  } catch {
    throw new Error('Enter a valid amount in test POL.');
  }
  if (amount.lte(0)) throw new Error('Enter an amount greater than zero.');
  return amount;
}

export function deadlineInSeconds(value, now = Date.now()) {
  const seconds = Math.floor(new Date(value).getTime() / 1000);
  if (!Number.isFinite(seconds) || seconds <= Math.floor(now / 1000)) {
    throw new Error('Choose a deadline in the future.');
  }
  return seconds;
}

export function parseCampaign(campaign, id) {
  const deadline = Number(campaign.deadline.toString());
  return {
    pId: id,
    owner: campaign.owner,
    title: campaign.title,
    description: campaign.description,
    target: ethers.utils.formatEther(campaign.target),
    deadline: deadline >= 1e12 ? deadline : deadline * 1000,
    amountCollected: ethers.utils.formatEther(campaign.amountCollected),
    image: campaign.image
  };
}
