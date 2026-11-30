# Crowdfunding on Polygon Amoy

This learning project lists campaigns, lets connected wallets create campaigns, and forwards donations to campaign owners. It uses React/Vite, Thirdweb, and a Solidity contract.

- [Run the client](crowdfunding/client/README.md) with a public Thirdweb client ID and the address of the updated Polygon Amoy contract.
- [Build and test the contract](crowdfunding/thirdweb-contracts/README.md) on the local Hardhat chain. The contract accepts deployment on local Hardhat and Polygon Amoy.

Use a test wallet and test POL for all wallet interactions. A campaign uses seconds for its on-chain deadline. The client displays that deadline in the browser’s local time.
