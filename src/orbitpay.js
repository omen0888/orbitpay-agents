'use strict';
/**
 * OrbitPay Agents — escrowed pay-per-call payments between AI agents on Stellar.
 *
 * A buyer agent locks XLM in a Claimable Balance:
 *   - the seller agent can claim it immediately once the work is delivered;
 *   - the buyer can reclaim it only after a timeout if the seller never delivers.
 * The job description hash travels in the transaction memo, so payment and
 * work order are bound together on-chain and anyone can audit the flow.
 */
const crypto = require('crypto');
const {
  Horizon, Keypair, TransactionBuilder, Operation, Asset, Memo, Claimant,
  Networks, BASE_FEE, getClaimableBalanceIdFromResult, xdr,
} = require('@stellar/stellar-sdk');

const HORIZON_URL = process.env.HORIZON_URL || 'https://horizon-testnet.stellar.org';
const NETWORK = process.env.STELLAR_NETWORK === 'public' ? Networks.PUBLIC : Networks.TESTNET;
const server = new Horizon.Server(HORIZON_URL);

function jobHash(jobDescription) {
  return crypto.createHash('sha256').update(String(jobDescription)).digest();
}

/** Fund a fresh testnet account via Friendbot (testnet only). */
async function createFundedAccount() {
  const kp = Keypair.random();
  const res = await fetch(`https://friendbot.stellar.org?addr=${kp.publicKey()}`);
  if (!res.ok) throw new Error(`Friendbot failed: ${res.status}`);
  return kp;
}

async function submit(kp, buildOps, memo) {
  const account = await server.loadAccount(kp.publicKey());
  let builder = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK })
    .setTimeout(120);
  for (const op of buildOps) builder = builder.addOperation(op);
  if (memo) builder = builder.addMemo(memo);
  const tx = builder.build();
  tx.sign(kp);
  return submitViaCurl(tx);
}

/** Submit via curl: some sandboxed/proxied environments drop Node fetch POSTs. */
function submitViaCurl(tx) {
  const { execFileSync } = require('child_process');
  const body = `tx=${encodeURIComponent(tx.toXDR())}`;
  const out = execFileSync('curl', ['-sS', '-m', '60', '-X', 'POST',
    `${HORIZON_URL}/transactions`, '-H', 'Content-Type: application/x-www-form-urlencoded',
    '--data', body], { encoding: 'utf8' });
  const json = JSON.parse(out);
  if (json.status === 400 || json.title === 'Transaction Failed') {
    throw new Error(`Horizon rejected tx: ${JSON.stringify(json.extras || json)}`);
  }
  return json;
}

/**
 * Buyer locks `amountXlm` in escrow for `sellerPublicKey`.
 * Seller: claimable now. Buyer: reclaimable only after `timeoutSeconds`.
 * Returns { balanceId, txHash }.
 */
async function createEscrow({ buyer, sellerPublicKey, amountXlm, jobDescription, timeoutSeconds = 3600 }) {
  if (!(Number(amountXlm) > 0)) throw new Error('amountXlm must be positive');
  const reclaimAt = Math.floor(Date.now() / 1000) + timeoutSeconds;
  const claimants = [
    new Claimant(sellerPublicKey, Claimant.predicateUnconditional()),
    new Claimant(buyer.publicKey(), Claimant.predicateNot(Claimant.predicateBeforeAbsoluteTime(String(reclaimAt)))),
  ];
  const result = await submit(buyer, [
    Operation.createClaimableBalance({ asset: Asset.native(), amount: String(amountXlm), claimants }),
  ], Memo.hash(jobHash(jobDescription)));
  const txResult = xdr.TransactionResult.fromXDR(result.result_xdr, 'base64');
  return { balanceId: getClaimableBalanceIdFromResult(txResult, 0), txHash: result.hash, reclaimAt };
}

/** Seller (or buyer after timeout) claims the escrowed balance. */
async function claimEscrow({ claimant, balanceId }) {
  const result = await submit(claimant, [Operation.claimClaimableBalance({ balanceId })]);
  return { txHash: result.hash };
}

async function getBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const native = account.balances.find((b) => b.asset_type === 'native');
  return native ? native.balance : '0';
}

module.exports = { createFundedAccount, createEscrow, claimEscrow, getBalance, jobHash, HORIZON_URL };
