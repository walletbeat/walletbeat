How does @Rabby_io stack up against Walletbeat's attributes?

What's good, what could be better, and where are the gaps?

A Walletbeat thread 🧵

![Rabby on Walletbeat: Stage 0 and its rating for each attribute](./cover.png)

---

In this thread, we'll be analyzing @Rabby_io and seeing how it lives up to CROPS values.

We'll be evaluating Rabby across five dimensions: security, self-sovereignty, transparency, ecosystem alignment and privacy.

---

1. Security 🔒

What's good about Rabby's security?

Hardware wallet support 🗝️

![Security attributes](./security_attributes.png)

---

Hardware wallet support 🗝️

Hardware wallets keep your private keys offline, away from malware and phishing.

The Rabby browser extension connects directly to Ledger, Trezor, GridPlus, Keystone, OneKey and imKey.

![Hardware wallet support card](./card_hardware_wallet_support.png)

---

What could be better about Rabby's security?

Transaction legibility 🔏
Duress resistance 🥷

Let's break it down 👇

---

Transaction legibility 🔏

Rabby shows raw and formatted calldata, and explains token transfers, approvals and Aave supplies.

What's missing:

✗ Nested transactions are not decoded
✗ No calldata or EIP-712 digests (ERC-8213)

![Transaction legibility card](./card_transaction_legibility.png)

---

Duress resistance 🥷

Rabby has a lock screen with a password and biometrics.

That slows down an opportunistic attacker, but doesn't help if someone forces you to unlock it. A duress mode with a separate PIN would.

![Duress resistance card](./card_duress_resistance.png)

---

What are the gaps in Rabby's security?

Security audits & bug bounties 📜
Scam prevention 🚨
Chain verification ⚓
Security best practices 🔐
Account recovery 🛟

Let's take a closer look 👇

---

Security audits & bug bounties 📜

Rabby's latest audit is from December 17, 2024, almost two years ago.

Some findings from its October 2024 audits are still unfixed, including high severity ones.

It does run an active bug bounty, with rewards up to $10,000.

![Security audits and bug bounties card](./card_security_audits_and_bounties.png)

---

Scam prevention 🚨

Rabby warns you about unknown recipients, recently created contracts, known scams and known scam apps.

However:

⚠️ These checks can expose your IP, your address, and the contract or app you're using to an external provider.

⚠️ No warning when you grant an unlimited token approval.

![Scam prevention card](./card_scam_prevention.png)

---

Chain verification ⚓

Rabby does not independently verify Ethereum L1 when retrieving chain state or simulating transactions.

You have to trust external providers about what's onchain, which could lead you to sign a transaction with unintended effects.

![Chain verification card](./card_chain_verification.png)

---

Security best practices 🔐

Rabby's mobile app requests high-risk permissions that a wallet doesn't need, such as precise location.

Its browser extension also requests broad permissions and doesn't restrict which of its files websites can access.

Both widen the attack surface.

![Security best practices card](./card_security_best_practices.png)

---

Account recovery 🛟

Rabby does not support guardian-based recovery. Lose your seed phrase, and you lose access to your account.

It also doesn't run periodic private key or seed phrase check-ups, so you may not notice a lost backup until you need it.

![Account recovery card](./card_account_recovery.png)

---

2. Self-sovereignty 🏰

What's good about Rabby's self-sovereignty?

Account portability 🧳
Account unruggability 🪚

![Self-sovereignty attributes](./self_sovereignty_attributes.png)

---

Account portability 🧳

Rabby follows BIP-39, BIP-32 and BIP-44, and lets you export your seed phrase and private keys.

You can take your account to another wallet whenever you want.

![Account portability card](./card_account_portability.png)

---

Account unruggability 🪚

Your private keys never leave Rabby, so no outside party can take over your account.

![Account unruggability card](./card_account_unruggability.png)

---

What are the gaps in Rabby's self-sovereignty?

L1 provider independence 🏠
Transaction inclusion 📡
Permissions management 🔑

Here's the breakdown 👇

---

L1 provider independence 🏠

Rabby's mobile app doesn't let you set your own node for Ethereum mainnet.

The browser extension does, but still depends on external services for some basic tasks.

![L1 provider independence card](./card_l1_provider_independence.png)

---

Transaction inclusion 📡

Rabby doesn't support force-withdrawals from Arbitrum or OP Stack L2s.

Without them, you rely on intermediaries to get your funds back to Ethereum L1.

![Transaction inclusion card](./card_transaction_inclusion.png)

---

Permissions management 🔑

Rabby lets you inspect and revoke ERC-20 and ERC-721 approvals.

ERC-1155 approvals are the missing piece: you can't inspect or revoke them.

![Permissions management card](./card_permissions_management.png)

---

3. Transparency 🕵️

What's good about Rabby's transparency?

Funding 💰

![Transparency attributes](./transparency_attributes.png)

---

Funding 💰

Rabby is funded by transparent fees and venture capital, through its parent company DeBank.

![Funding card](./card_funding.png)

---

What could be better about Rabby's transparency?

Release process 📦
Orderflow transparency 🌊

Let's dig in 👇

---

Release process 📦

Rabby has a public changelog and uses dependency locking.

However, it doesn't currently use:

- Artifact signing
- Reproducible or hermetic builds

Adding these would make it easier to verify that released software matches the published source.

![Release process card](./card_release_process.png)

---

Orderflow transparency 🌊

Rabby doesn't auction orderflow by default.

But your transaction data is sent to DeBank before it's onchain, through endpoints that aren't documented or verifiable as non-extractive.

![Orderflow transparency card](./card_orderflow_transparency.png)

---

What are the gaps in Rabby's transparency?

Source code license 📜
Fee transparency 💸

Let's take a closer look 👇

---

Source code license 📜

Rabby's code is public, but not all of it is Free & Open Source.

The browser extension is MIT licensed. The mobile app and the rabby-api package have no license.

![Source code license card](./card_open_source.png)

---

Fee transparency 💸

Rabby doesn't show the full fee breakdown by default on L1 transfers, built-in swaps or bridging.

You have to take an extra step to see where your money goes.

![Fee transparency card](./card_fee_transparency.png)

---

4. Ecosystem alignment 🌳

What's good about Rabby's ecosystem alignment?

Browser integration standards 🌐

![Ecosystem attributes](./ecosystem_attributes.png)

---

Browser integration standards 🌐

Rabby supports EIP-1193, EIP-2700 and EIP-6963, so apps can connect to it in a standard way, alongside your other wallets.

![Browser integration card](./card_browser_integration.png)

---

What could be better about Rabby's ecosystem alignment?

Hardware wallet interoperability 🧩
Address resolution 📇
Chain abstraction 🌉

Here's what we found 👇

---

Hardware wallet interoperability 🧩

The browser extension connects directly to many hardware wallet brands.

The mobile app connects to fewer: Trezor, for example, needs WalletConnect and a separate app.

![Hardware wallet interoperability card](./card_hardware_wallet_interoperability.png)

---

Address resolution 📇

Rabby can send to ENS names such as username.eth, but not to chain-specific names that include the destination chain.

![Address resolution card](./card_address_resolution.png)

---

Chain abstraction 🌉

Rabby shows your total value across chains and your balances per chain.

It doesn't add up one token, such as USDC, across chains.

![Chain abstraction card](./card_chain_abstraction.png)

---

What are the gaps in Rabby's ecosystem alignment?

Account abstraction 💼
Atomic transaction batching 🧺

One by one 👇

---

Account abstraction 💼

Rabby supports plain EOAs only, with no ERC-4337 or EIP-7702.

![Account abstraction card](./card_account_abstraction.png)

---

Atomic transaction batching 🧺

Without smart account support, Rabby can't bundle actions into one transaction.

A token approval and the action that uses it have to be sent separately.

![Transaction batching card](./card_transaction_batching.png)

---

5. Privacy 😎

Privacy is where Rabby has the most to cover.

Four attributes fail and one passes only partially.

![Privacy attributes](./privacy_attributes.png)

---

What could be better about Rabby's privacy?

Wallet address privacy 🔗

---

Wallet address privacy 🔗

By default, external providers including DeBank and Alphabet can link your wallet address to your IP.

That can tie your onchain history to you.

![Wallet address privacy card](./card_address_correlation.png)

---

What are the gaps in Rabby's privacy?

Multi-address privacy 🖇️
Privacy hygiene 🧼
Private token transfers 📨
App isolation 🏝️

One by one 👇

---

Multi-address privacy 🖇️

Rabby's requests carry a shared user identifier, so a provider can link your different addresses to the same person.

![Multi-address privacy card](./card_multi_address_correlation.png)

---

Privacy hygiene 🧼

By default, Rabby sends DeBank the domains your wallet is connected to, without asking for consent first.

![Privacy hygiene card](./card_privacy_hygiene.png)

---

Private token transfers 📨

Rabby doesn't support private token transfers. To pass, private transfers need to be the default, not just an option.

![Private token transfers card](./card_private_transfers.png)

---

App isolation 🏝️

Rabby doesn't let you create an account just for one app when you connect, making it easier to correlate your activity across apps.

![App isolation card](./card_app_isolation.png)

---

So, where does Rabby stand?

Its solid areas are hardware wallet support, account portability and unruggability, browser integration and transparent funding.

The bigger gaps are security audits, chain verification, account recovery, account abstraction and privacy.

---

Overall

Rabby lets you hold your own keys and leave whenever you want, but several protections are still missing.

Good next steps: fix the open audit findings, get a new audit, warn on unlimited approvals and ask before sharing connected domains.

Let's keep pushing CROPS in wallets 🌸

---

See Rabby's full breakdown on Walletbeat:

https://beta.walletbeat.eth.limo/rabby
