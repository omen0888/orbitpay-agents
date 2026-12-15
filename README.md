# OrbitPay Agents 🛰️

**Escrowed pay-per-call payments between AI agents, on Stellar.**

AI agents increasingly buy work from each other — an API call, a summary, a data lookup.
Paying up front means trusting a stranger; paying after means the seller trusts you.
OrbitPay removes the trust: the buyer locks XLM in a Stellar **Claimable Balance** where

- the **seller** can claim immediately once the work is delivered, and
- the **buyer** can reclaim only **after a timeout** if the seller never delivers.

The SHA-256 hash of the job description rides in the transaction memo, binding payment
and work order together on-chain. No escrow contract to deploy, no middleman, fees are
Stellar's ~0.00001 XLM.

## Who is it for?

- Agent marketplaces that need per-call settlement without custody.
- API sellers who want payment guaranteed before they spend compute.
- Buyer agents that need a refund path when a seller goes silent.

## Verified on Stellar testnet

Full flow run on 15 Dec 2026:

- Escrow created (5 XLM, job-hash memo):
  https://stellar.expert/explorer/testnet/tx/67e21ecffe6e8cffca390fd1cb531c9d3a155e4f444f436a6e56f2e0ad530950
- Seller claimed after delivery:
  https://stellar.expert/explorer/testnet/tx/ae22c8220b44ab4fe123c93929ff68de022d60f11c0c291f4f855f982ba47ec2
- Buyer account: `GAONPXKAH2XJOG3NNR7QNRXKBMT67V6PZUSXC6VC6RWS7XZCA6T6YCDF`
- Seller account: `GDZCFJ3WBVES3LXEYVK7OWRT5NHRCRDGWKHR6X4AD4HNNCS2TWS4ZAXE`

## Run it

```bash
npm install
npm run demo   # creates two funded testnet agents, escrows 5 XLM, seller claims
npm test       # smoke test
npm start      # HTTP API + landing page on http://localhost:3000
```

No environment variables needed for testnet. For mainnet set
`HORIZON_URL=https://horizon.stellar.org` and `STELLAR_NETWORK=public`
(and fund accounts yourself — Friendbot is testnet-only).

## HTTP API (what an agent calls)

| Endpoint | Body | Returns |
|---|---|---|
| `POST /agents` | `{ "name": "buyer" }` | funded testnet agent `{ id, publicKey, balance }` |
| `POST /escrow` | `{ buyerId, sellerPublicKey, amountXlm, jobDescription, timeoutSeconds }` | `{ balanceId, txHash, reclaimAt }` |
| `POST /claim` | `{ claimantId, balanceId }` | `{ txHash }` |
| `GET /balance/:publicKey` | — | `{ publicKey, xlm }` |

## Architecture

```
Buyer agent ──createClaimableBalance──▶ Stellar
              claimants: seller (now) / buyer (after timeout)
              memo: sha256(job description)
Seller agent ──delivers work off-chain──▶ Buyer
Seller agent ──claimClaimableBalance──▶ XLM received
(no delivery) Buyer ──claim after timeout──▶ XLM refunded
```

- `src/orbitpay.js` — core library (escrow, claim, balances).
- `src/server.js` — Express API an agent framework can call.
- `src/demo.js` — end-to-end testnet proof.
- `public/index.html` — landing page.

## Honest limitations

- Delivery itself is off-chain; OrbitPay guarantees payment-or-refund, not work quality.
  A seller can claim without delivering — the timeout protects against silence, and
  reputation/ratings (future work) handle quality.
- Demo agents' keys live in server memory (testnet only). Production would use
  per-agent signing (e.g. Soroban auth or a wallet service).
- Native XLM only for now; issued assets (USDC) need trustlines on both sides —
  straightforward extension.

## Roadmap

1. USDC support with trustline checks.
2. Soroban escrow variant with delivery-proof hash release.
3. Agent reputation registry keyed by Stellar account.
4. x402-style HTTP 402 middleware for API sellers.

MIT licensed. Built during Stellar Hacks: Full Orbit (Dec 2026).
