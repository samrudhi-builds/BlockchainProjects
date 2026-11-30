# Crowdfunding client

Use Node.js 22 and npm. From this directory, install dependencies and create a local configuration file.

```sh
npm ci
cp .env.example .env.local
```

Set `VITE_CONTRACT_ADDRESS` to a Polygon Amoy deployment of the updated `CrowdFunding.sol` and `VITE_THIRDWEB_CLIENT_ID` to the public ID from your Thirdweb project. Allow `http://localhost:3000` in the project's client ID settings. Enable Thirdweb Storage if you want to upload campaign images.

```sh
npm run start
npm test
npm run build
```

Open [http://localhost:3000](http://localhost:3000). The campaign list and numbered campaign links load from the configured contract. To create a campaign or donate, connect a wallet on Polygon Amoy (chain ID `80002`) and use test POL. Keep private keys and Thirdweb secret keys out of all Vite configuration.

The updated client calls `getCampaign(id)`, so configure it with a deployment of the updated contract.
