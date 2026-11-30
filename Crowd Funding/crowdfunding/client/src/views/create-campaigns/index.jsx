import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import { useAddress, useChainId, useContractWrite, useStorageUpload } from '@thirdweb-dev/react';
import { FileUploader } from 'react-drag-drop-files';
import MainCard from 'ui-component/cards/MainCard';
import useCrowdFundingContract from 'hooks/useCrowdFundingContracts';
import { AMOY_CHAIN_ID } from '../../constants';
import { deadlineInSeconds, positiveAmount } from '../../utils/campaign.mjs';

const emptyForm = { title: '', description: '', target: '', deadline: '' };
const imageTypes = ['JPG', 'JPEG', 'PNG', 'GIF'];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const address = useAddress();
  const chainId = useChainId();
  const { contract, isLoading, error: contractError } = useCrowdFundingContract();
  const { mutateAsync: createCampaign } = useContractWrite(contract, 'createCampaign');
  const { mutateAsync: upload } = useStorageUpload();
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const canWrite = Boolean(address && contract && chainId === AMOY_CHAIN_ID);

  const handleChange = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canWrite || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const title = form.title.trim();
      if (!title) throw new Error('Enter a campaign title.');
      const target = positiveAmount(form.target);
      const deadline = deadlineInSeconds(form.deadline);
      const [imageURI] = image ? await upload({ data: [image] }) : [];
      try {
        await createCampaign({ args: [address, title, target, form.description.trim(), deadline, imageURI ?? ''] });
      } catch {
        throw new Error('Campaign creation failed. Check your wallet and the Amoy contract.');
      }
      navigate('/home');
    } catch (problem) {
      setError(problem.message || 'Campaign creation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainCard title="Create Campaign">
      {!address && <Alert severity="info">Connect a wallet to create a campaign.</Alert>}
      {address && chainId !== AMOY_CHAIN_ID && <Alert severity="warning">Switch your wallet to Polygon Amoy.</Alert>}
      {isLoading && <CircularProgress size={24} />}
      {contractError && <Alert severity="error">Could not load the Amoy contract.</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, mt: 2, maxWidth: 620 }}>
        <TextField required label="Campaign title" value={form.title} onChange={handleChange('title')} />
        <TextField label="Description" multiline minRows={3} value={form.description} onChange={handleChange('description')} />
        <TextField
          required label="Goal (test POL)" inputProps={{ inputMode: 'decimal' }}
          value={form.target} onChange={handleChange('target')}
        />
        <TextField
          required label="Deadline" type="datetime-local" InputLabelProps={{ shrink: true }}
          value={form.deadline} onChange={handleChange('deadline')}
        />
        <Typography variant="body2">Campaign image (optional)</Typography>
        <FileUploader handleChange={setImage} name="image" types={imageTypes} />
        {image && <Typography variant="body2">{image.name}</Typography>}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={!canWrite || submitting}>
            {submitting ? 'Creating…' : 'Create campaign'}
          </Button>
          <Button onClick={() => navigate('/home')}>Cancel</Button>
        </Box>
      </Box>
    </MainCard>
  );
}
