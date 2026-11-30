import { Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { MediaRenderer } from '@thirdweb-dev/react';

export default function FundCard({ title, description, image, target, amountCollected, handleClick }) {
  return (
    <Card variant="outlined">
      <CardActionArea onClick={handleClick}>
        {image && <MediaRenderer src={image} alt={title} style={{ width: '100%', maxHeight: 180, objectFit: 'cover' }} />}
        <CardContent>
          <Typography variant="h5">{title}</Typography>
          <Typography color="text.secondary">{description}</Typography>
          <Typography>Goal: {target} test POL</Typography>
          <Typography>Raised: {amountCollected} test POL</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
