import { useSelector } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { Alert, Box, CssBaseline, StyledEngineProvider } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { ThirdwebProvider } from '@thirdweb-dev/react';
import { PolygonAmoyTestnet } from '@thirdweb-dev/chains';

import router from 'routes';
import themes from 'themes';
import NavigationScroll from 'layout/NavigationScroll';
import { crowdfundingConfigured, thirdwebClientId } from './constants';

const supportedChains = [PolygonAmoyTestnet];

export default function App() {
  const customization = useSelector((state) => state.customization);

  if (!crowdfundingConfigured) {
    return (
      <Box sx={{ maxWidth: 640, mx: 'auto', p: 3 }}>
        <Alert severity="info">
          Configure a Polygon Amoy contract address and a public Thirdweb client ID in the client’s .env.local file.
        </Alert>
      </Box>
    );
  }

  return (
    <ThirdwebProvider activeChain={PolygonAmoyTestnet} supportedChains={supportedChains} clientId={thirdwebClientId}>
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={themes(customization)}>
          <CssBaseline />
          <NavigationScroll>
            <RouterProvider router={router} />
          </NavigationScroll>
        </ThemeProvider>
      </StyledEngineProvider>
    </ThirdwebProvider>
  );
}
