const assert = require('node:assert/strict');
const { ethers, network } = require('hardhat');

describe('CrowdFunding on local Hardhat', () => {
  let funding;
  let owner;
  let donor;
  let deadline;

  beforeEach(async () => {
    [owner, donor] = await ethers.getSigners();
    funding = await (await ethers.getContractFactory('CrowdFunding')).deploy();
    await funding.deployed();
    deadline = (await ethers.provider.getBlock('latest')).timestamp + 3600;
  });

  async function createCampaign() {
    await (await funding.createCampaign(owner.address, 'Books', 1000, 'Book drive', deadline, '')).wait();
  }

  it('creates, lists, and retrieves a campaign by ID', async () => {
    await createCampaign();
    const [listed] = await funding.getCampaigns();
    const campaign = await funding.getCampaign(0);
    assert.equal(listed.title, 'Books');
    assert.equal(campaign.owner, owner.address);
    assert.equal(campaign.deadline.toNumber(), deadline);
    assert.equal(campaign.amountCollected.toString(), '0');
  });

  it('rejects stale deadlines, invalid targets, and the wrong owner', async () => {
    const timestamp = (await ethers.provider.getBlock('latest')).timestamp;
    await assert.rejects(funding.createCampaign(owner.address, 'Books', 1000, '', timestamp, ''), /Deadline must be in the future/);
    await assert.rejects(funding.createCampaign(owner.address, 'Books', 0, '', deadline, ''), /Target must be positive/);
    await assert.rejects(funding.createCampaign(donor.address, 'Books', 1000, '', deadline, ''), /Owner must be the caller/);
    assert.equal((await funding.numberofCampaigns()).toString(), '0');
  });

  it('forwards a donation and records the amount and donor', async () => {
    await createCampaign();
    const before = await owner.getBalance();
    await (await funding.connect(donor).donateToCampaign(0, { value: 50 })).wait();
    const [donors, amounts] = await funding.getDonators(0);
    assert.deepEqual([...donors], [donor.address]);
    assert.equal(amounts[0].toString(), '50');
    assert.equal((await funding.getCampaign(0)).amountCollected.toString(), '50');
    assert.equal((await owner.getBalance()).sub(before).toString(), '50');
  });

  it('rejects missing campaigns, empty donations, and donations after the deadline', async () => {
    await assert.rejects(funding.getCampaign(0), /Campaign does not exist/);
    await assert.rejects(funding.connect(donor).donateToCampaign(0, { value: 1 }), /Campaign does not exist/);
    await createCampaign();
    await assert.rejects(funding.connect(donor).donateToCampaign(0), /Donation must be positive/);
    await network.provider.send('evm_setNextBlockTimestamp', [deadline]);
    await network.provider.send('evm_mine');
    await assert.rejects(funding.connect(donor).donateToCampaign(0, { value: 1 }), /Campaign has ended/);
    assert.equal((await funding.getCampaign(0)).amountCollected.toString(), '0');
  });

  it('keeps totals and donor records unchanged when the recipient rejects a payment', async () => {
    const recipient = await (await ethers.getContractFactory('RejectingRecipient')).deploy();
    await recipient.deployed();
    await (await recipient.create(funding.address, deadline)).wait();
    await assert.rejects(funding.connect(donor).donateToCampaign(0, { value: 50 }), /Donation transfer failed/);
    const campaign = await funding.getCampaign(0);
    assert.equal(campaign.amountCollected.toString(), '0');
    assert.equal(campaign.donators.length, 0);
    assert.equal((await ethers.provider.getBalance(funding.address)).toString(), '0');
  });
});
