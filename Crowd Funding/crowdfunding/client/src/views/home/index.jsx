import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import MainCard from 'ui-component/cards/MainCard';
import useCrowdFundingContract from 'hooks/useCrowdFundingContracts';
import parseCampaigns from 'utils/parse-cmpaigns';
import FundCard from './fund-card';

export default function Home() {
  const { contract, isLoading, error: contractError } = useCrowdFundingContract();
  const [campaigns, setCampaigns] = useState(null);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!contract) return;
    let active = true;
    setCampaigns(null);
    setError(false);
    contract.call('getCampaigns')
      .then((result) => {
        if (active) setCampaigns(parseCampaigns(result));
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [contract]);

  return (
    <MainCard title="Campaigns">
      <Stack spacing={2}>
        <Alert severity="info">Polygon Amoy testnet. Use test POL for campaign transactions.</Alert>
        <Button sx={{ alignSelf: 'flex-start' }} variant="contained" onClick={() => navigate('/create-campaigns')}>
          Create campaign
        </Button>
        {(error || contractError) && <Alert severity="error">Could not load campaigns from the Amoy contract.</Alert>}
        {!error && !contractError && (isLoading || campaigns === null) && <CircularProgress size={24} />}
        {campaigns?.length === 0 && <Typography>No campaigns yet.</Typography>}
        <Grid container spacing={2}>
          {campaigns?.map((campaign) => (
            <Grid item xs={12} sm={6} md={4} key={campaign.pId}>
              <FundCard
                title={campaign.title} description={campaign.description} image={campaign.image}
                target={campaign.target} amountCollected={campaign.amountCollected}
                handleClick={() => navigate('/campaign-details/' + campaign.pId)}
              />
            </Grid>
          ))}
        </Grid>
      </Stack>
    </MainCard>
  );
}
