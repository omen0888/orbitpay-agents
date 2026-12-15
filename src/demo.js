'use strict';
/** End-to-end testnet demo: buyer agent hires seller agent for one API call. */
const { createFundedAccount, createEscrow, claimEscrow, getBalance } = require('./orbitpay');

(async () => {
  console.log('Creating buyer + seller agent accounts on Stellar testnet…');
  const [buyer, seller] = await Promise.all([createFundedAccount(), createFundedAccount()]);
  console.log('Buyer :', buyer.publicKey(), await getBalance(buyer.publicKey()), 'XLM');
  console.log('Seller:', seller.publicKey(), await getBalance(seller.publicKey()), 'XLM');

  const job = 'Summarize https://stellar.org in 3 bullet points';
  console.log('\nBuyer locks 5 XLM in escrow for job:', job);
  const escrow = await createEscrow({
    buyer, sellerPublicKey: seller.publicKey(), amountXlm: '5',
    jobDescription: job, timeoutSeconds: 3600,
  });
  console.log('Escrow balanceId:', escrow.balanceId);
  console.log('Escrow tx       : https://stellar.expert/explorer/testnet/tx/' + escrow.txHash);

  console.log('\nSeller delivers the summary, then claims the escrow…');
  const claim = await claimEscrow({ claimant: seller, balanceId: escrow.balanceId });
  console.log('Claim tx        : https://stellar.expert/explorer/testnet/tx/' + claim.txHash);
  console.log('Seller balance  :', await getBalance(seller.publicKey()), 'XLM');
  console.log('\nDone. If the seller had never delivered, the buyer could reclaim after the timeout.');
})().catch((e) => { console.error(e.response?.data || e); process.exit(1); });
