'use strict';
/** Tiny HTTP API an AI agent can call: POST /escrow, POST /claim, GET /balance/:key */
const express = require('express');
const { Keypair } = require('@stellar/stellar-sdk');
const { createEscrow, claimEscrow, getBalance } = require('./orbitpay');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Demo agents are generated per server start (testnet only; keys never leave the process).
const agents = {};
app.post('/agents', async (req, res) => {
  const { createFundedAccount } = require('./orbitpay');
  const kp = await createFundedAccount();
  const id = req.body?.name || kp.publicKey().slice(0, 8);
  agents[id] = kp;
  res.json({ id, publicKey: kp.publicKey(), balance: await getBalance(kp.publicKey()) });
});

app.post('/escrow', async (req, res) => {
  try {
    const { buyerId, sellerPublicKey, amountXlm, jobDescription, timeoutSeconds } = req.body;
    const buyer = agents[buyerId];
    if (!buyer) return res.status(404).json({ error: 'unknown buyerId; create it via POST /agents' });
    res.json(await createEscrow({ buyer, sellerPublicKey, amountXlm, jobDescription, timeoutSeconds }));
  } catch (e) { res.status(400).json({ error: String(e.message || e) }); }
});

app.post('/claim', async (req, res) => {
  try {
    const { claimantId, balanceId } = req.body;
    const claimant = agents[claimantId];
    if (!claimant) return res.status(404).json({ error: 'unknown claimantId' });
    res.json(await claimEscrow({ claimant, balanceId }));
  } catch (e) { res.status(400).json({ error: String(e.message || e) }); }
});

app.get('/balance/:publicKey', async (req, res) => {
  try { res.json({ publicKey: req.params.publicKey, xlm: await getBalance(req.params.publicKey) }); }
  catch (e) { res.status(400).json({ error: String(e.message || e) }); }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`OrbitPay Agents API on http://localhost:${port}`));
