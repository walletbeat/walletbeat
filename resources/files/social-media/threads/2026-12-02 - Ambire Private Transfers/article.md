![Article Cover](./cover.png)

# Ambire's Private Transfers: Privacy Pools and where they can go further

@ambire recently introduced native private transfers through Privacy Pools. Users can now send funds privately without leaving their wallet or interacting with a separate application. We spent time testing Ambire's integration to understand what it gets right and how it could go even further.

![Screenshots](./screenshots.png)

## What they got right

Integrating Privacy Pools into a wallet is a feat on its own. What else did @ambire get right?

### Multiple token pools

Ambire supports ETH, USDC, and USDT pools, so users can send more than just ETH privately.

### Ragequit support

Ragequit lets depositors withdraw their funds without anyone's approval. If the pool operator does not approve a deposit, the funds aren't stuck.

### Warning about successive operations

Depositing and withdrawing in quick succession makes it easy to link the two by timing. Ambire warns users when they do this.

### Deposit data stays local

Deposit data is the secret needed to withdraw from the pool. Ambire keeps it on the user's device, so no server learns which deposits belong to which user.

## Where they can do better

### Import and export of deposit data

Users cannot export their deposit data or import it from another wallet. If they lose their device or switch wallets, they may not be able to withdraw their funds.

### Private transfers by default or by explicit choice

Private transfers in Ambire are opt-in. To pass Walletbeat's Private Transfers attribute, private transfers need to be the default, or the wallet needs to ask users to choose between a public and a private transfer.

## The private transfers home run

We'd love to see Ambire push this integration even further. Beyond the points above, wallets can do more to improve private transfers, such as protecting users' IP addresses when they interact with relayers, and letting users submit withdrawals themselves without a relayer.

Privacy should be the norm. We want to see more wallets make private transfers the default rather than an extra feature users have to opt into. Users should be able to transact privately without compromise.

@ambire has taken an important step in that direction, and we hope more wallets follow suit.

To see @ambire's full private transfers review on @walletbeat, check it out here: https://walletbeat.eth.limo/ambire/#private-transfers
