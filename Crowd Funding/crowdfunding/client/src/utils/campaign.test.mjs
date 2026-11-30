import assert from 'node:assert/strict';
import test from 'node:test';
import { ethers } from 'ethers';
import { campaignIdFromPath, deadlineInSeconds, parseCampaign, positiveAmount } from './campaign.mjs';

test('uses a nonnegative integer campaign ID from a direct URL', () => {
  assert.equal(campaignIdFromPath('0'), 0);
  assert.equal(campaignIdFromPath('42'), 42);
  for (const value of ['', '-1', 'books', '1.2', '9007199254740993', undefined]) {
    assert.equal(campaignIdFromPath(value), null);
  }
});

test('converts positive POL amounts into wei and rejects invalid amounts', () => {
  assert.equal(positiveAmount(' 0.25 ').toString(), '250000000000000000');
  for (const value of ['', '0', '-1', '1e5', 'a']) {
    assert.throws(() => positiveAmount(value));
  }
});

test('converts a future deadline to seconds and rejects invalid or past dates', () => {
  const now = Date.parse('2030-04-01T00:00:00Z');
  assert.equal(deadlineInSeconds('2030-04-02T00:00:00Z', now), 1901318400);
  assert.throws(() => deadlineInSeconds('2030-03-30T00:00:00Z', now), /future/);
  assert.throws(() => deadlineInSeconds('bad date', now), /future/);
});

test('reads the contract amountCollected field and displays both timestamp formats', () => {
  const raw = {
    owner: ethers.constants.AddressZero,
    title: 'Books',
    description: '',
    target: ethers.utils.parseEther('10'),
    amountCollected: ethers.utils.parseEther('2'),
    deadline: ethers.BigNumber.from(1901318400),
    image: ''
  };
  assert.deepEqual(parseCampaign(raw, 0), {
    pId: 0, owner: raw.owner, title: 'Books', description: '', target: '10.0',
    deadline: 1901318400000, amountCollected: '2.0', image: ''
  });
  assert.equal(parseCampaign({ ...raw, deadline: 1901318400000 }, 0).deadline, 1901318400000);
});
