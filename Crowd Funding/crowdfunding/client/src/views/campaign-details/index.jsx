import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { MediaRenderer, useAddress, useChainId } from '@thirdweb-dev/react';
import MainCard from 'ui-component/cards/MainCard';
import useCrowdFundingContract from 'hooks/useCrowdFundingContracts';
import parseDonations from 'utils/parse-donations';
import { AMOY_CHAIN_ID } from '../../constants';
import { campaignIdFromPath, parseCampaign, positiveAmount } from '../../utils/campaign.mjs';

export default function CampaignDetails() {
  const { id } = useParams();
  const campaignId = campaignIdFromPath(id);
  const address = useAddress();
  const chainId = useChainId();
  const { contract, error: contractError } = useCrowdFundingContract();
  const [details, setDetails] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [transactionError, setTransactionError] = useState('');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    setDetails(null);
    setLoadError(false);
    setTransactionError('');
    if (!contract || campaignId === null) return;
    let active = true;
    contract.call('getCampaign', [campaignId])
      .then((raw) => {
        if (active) setDetails({
          campaign: parseCampaign(raw, campaignId),
          donations: parseDonations([raw.donators, raw.donations])
        });
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => { active = false; };
  }, [contract, campaignId, revision]);

  if (campaignId === null || contractError || loadError) {
    return (
      <MainCard title="Campaign Details">
        <Alert severity="error">Campaign not found or unavailable on Polygon Amoy.</Alert>
        <Button component={Link} to="/home">Back to campaigns</Button>
      </MainCard>
    );
  }

  if (!details || details.campaign.pId !== campaignId) {
    return <MainCard title="Campaign Details"><CircularProgress size={24} /></MainCard>;
  }

  const { campaign, donations } = details;
  const ended = campaign.deadline <= Date.now();
  const canDonate = Boolean(address && contract && chainId === AMOY_CHAIN_ID && !ended);

  const handleDonate = async (event) => {
    event.preventDefault();
    if (!canDonate || campaign.deadline <= Date.now() || submitting) return;
    setTransactionError('');
    setSubmitting(true);
    try {
      const value = positiveAmount(amount);
      try {
        await contract.call('donateToCampaign', [campaignId], { value });
      } catch {
        throw new Error('Donation failed. Check your wallet and the campaign deadline.');
      }
      setAmount('');
      setRevision((value) => value + 1);
    } catch (problem) {
      setTransactionError(problem.message || 'Donation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainCard title={campaign.title}>
      <Stack spacing={2}>
        <Button component={Link} to="/home" sx={{ alignSelf: 'flex-start' }}>Back to campaigns</Button>
        {campaign.image && <MediaRenderer src={campaign.image} alt={campaign.title} style={{ maxWidth: '100%', maxHeight: 320 }} />}
        <Typography>{campaign.description}</Typography>
        <Typography sx={{ overflowWrap: 'anywhere' }}>Owner: {campaign.owner}</Typography>
        <Typography>Goal: {campaign.target} test POL</Typography>
        <Typography>Raised: {campaign.amountCollected} test POL</Typography>
        <Typography>Deadline: {new Date(campaign.deadline).toLocaleString()}</Typography>
        <Typography variant="h5">Donations</Typography>
        {donations.length === 0 && <Typography>No donations yet.</Typography>}
        {donations.map(({ donator, donation }, index) => (
          <Typography key={donator + ':' + index} sx={{ overflowWrap: 'anywhere' }}>
            {donator} donated {donation} test POL
          </Typography>
        ))}
        {ended && <Alert severity="info">This campaign has ended.</Alert>}
        {!ended && !address && <Alert severity="info">Connect your wallet to donate.</Alert>}
        {!ended && address && chainId !== AMOY_CHAIN_ID && <Alert severity="warning">Switch your wallet to Polygon Amoy.</Alert>}
        {transactionError && <Alert severity="error">{transactionError}</Alert>}
        <Box component="form" onSubmit={handleDonate} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <TextField required label="Amount (test POL)" inputProps={{ inputMode: 'decimal' }}
            value={amount} onChange={(event) => setAmount(event.target.value)} disabled={!canDonate || submitting} />
          <Button type="submit" variant="contained" disabled={!canDonate || submitting}>
            {submitting ? 'Sending…' : 'Donate'}
          </Button>
        </Box>
      </Stack>
    </MainCard>
  );
}
