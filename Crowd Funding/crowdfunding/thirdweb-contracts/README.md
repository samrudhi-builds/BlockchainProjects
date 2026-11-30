# Crowdfunding contract

Use Node.js 22 and npm. Compile and test from this directory.

```sh
npm ci
npm run build
npm test
```

The tests deploy to an in-process Hardhat chain and use local test accounts. They cover campaign creation and lookup, deadline and amount validation, successful payments, and unchanged records when a payment fails.

For the wallet demo, use [Polygon Amoy](https://docs.polygon.technology/tools/dApp-development/common-tools/remix/) and a test wallet with test POL. The contract source is `contracts/CrowdFunding.sol`, with Solidity 0.8.17 selected in Hardhat. Paste the updated Amoy contract address into the client’s `.env.local`.

Use an Amoy deployment of the updated contract for the browser demo.
