import { parseCampaign } from './campaign.mjs';

export default function parseCampaigns(campaigns) {
  return campaigns.map(parseCampaign);
}
