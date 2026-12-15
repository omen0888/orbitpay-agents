# DoraHacks submission — OrbitPay Agents

**Project name:** OrbitPay Agents
**Tagline:** Escrowed pay-per-call payments between AI agents, on Stellar.
**Repo:** https://github.com/omen0888/orbitpay-agents
**Demo page:** https://omen0888.github.io/orbitpay-agents/
**Tracks/tags:** AI Agents, Payments

## Description (paste into DoraHacks)

AI agents increasingly buy work from each other — an API call, a summary, a data
lookup. Paying up front means trusting a stranger; paying after means the seller
trusts you. OrbitPay Agents removes the trust using Stellar Claimable Balances:
the buyer agent locks XLM in escrow where the seller can claim immediately after
delivering, and the buyer can reclaim only after a timeout if the seller never
delivers. The SHA-256 hash of the job description rides in the transaction memo,
binding payment and work order together on-chain. No escrow contract to deploy,
no middleman, fees ~0.00001 XLM.

Verified end-to-end on Stellar testnet (15 Dec 2026):
- Escrow tx: https://stellar.expert/explorer/testnet/tx/67e21ecffe6e8cffca390fd1cb531c9d3a155e4f444f436a6e56f2e0ad530950
- Seller claim tx: https://stellar.expert/explorer/testnet/tx/ae22c8220b44ab4fe123c93929ff68de022d60f11c0c291f4f855f982ba47ec2

Run it: `npm install && npm run demo` (creates two funded testnet agents,
escrows 5 XLM, seller claims). HTTP API for agent frameworks: POST /agents,
POST /escrow, POST /claim, GET /balance/:publicKey.

Honest limitations: delivery is off-chain (payment-or-refund guaranteed, work
quality handled by future reputation layer); demo keys in server memory, testnet
only; native XLM first, USDC next.

## Video script (60–90s, phone screen-record)

1. (0:00) "AI agents buy work from each other. Who pays first? Nobody should have to trust."
2. Show README/demo page. "OrbitPay locks payment in a Stellar Claimable Balance."
3. Run `npm run demo` (or show recorded output): buyer + seller accounts created.
4. Escrow tx on stellar.expert: "5 XLM locked, job hash in the memo."
5. Claim tx: "Seller delivered, seller claims. No delivery? Buyer reclaims after timeout."
6. "No contract, no middleman, fees near zero. OrbitPay Agents, built for Full Orbit."

## User steps on DoraHacks (phone)

1. Open dorahacks.io → Stellar Hacks: Full Orbit → Register/Submit.
2. Sign up / log in (email darusalam041288@gmail.com).
3. Create project "OrbitPay Agents", paste description above, repo + demo links,
   tags AI Agents + Payments.
4. Upload video if recorded (optional but helps); submit before 29 Dec 2026 20:00 UTC
   (30 Dec 03:00 WIB).
5. If it wins: ID + selfie check (Didit) + W-8BEN within 14 days; prize paid in XLM.
