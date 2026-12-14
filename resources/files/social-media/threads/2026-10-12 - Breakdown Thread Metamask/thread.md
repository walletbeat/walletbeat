How does @MetaMask stack up against Ethereum’s values?

What's good, what could be better, and where are the gaps?

A Walletbeat thread 🧵

![MetaMask on Walletbeat: Stage 0 and its rating for each attribute](./cover.png)

---

In this thread, we'll be analyzing @MetaMask against Walletbeat's attributes.

We'll be evaluating this wallet across five dimensions: security, self-sovereignty, transparency, ecosystem alignment and privacy.

---

🔒 1. Security

What’s good about @MetaMask’s security?

🗝️ Hardware wallet support
🐛 Bug bounty program

![Security Attributes](./security_attributes.png)

---

🗝️ Hardware wallet support

Hardware wallets keep your private keys offline, away from malware and phishing. Support in a software wallet gives you that protection with an easier interface.

✅ @MetaMask connects to Ledger, Trezor and GridPlus directly over WebUSB, and to Keystone by QR code.

![Hardware wallet support card](./card_hardware_wallet_support.png)

---

🐛 Bug bounty program

Even audited code can have vulnerabilities. A bug bounty pays researchers to report them instead of exploiting them.

✅ @MetaMask runs an active program on HackerOne covering all aspects of the wallet.

Rewards range from $250 to $1,000,000, with Safe Harbor protections for good faith researchers.

![Bug bounty card](./card_bug_bounty.png)

---

What could be better about @MetaMask’s security?

📜 Security audits
🚨 Scam prevention
🔏 Transaction legibility
🥷 Duress resistance

Let’s break it down 👇

---

📜 Security audits

An independent audit finds flaws before attackers do. It only covers the code that was reviewed, and wallet code keeps changing, so Walletbeat expects an audit within the last 365 days.

⚠️ @MetaMask was last audited on March 31, 2025, more than a year ago.

It should undergo a new security audit.

![Security audits card](./card_security_audits_and_bounties.png)

---

🚨 Scam prevention

Ethereum transactions are very hard to reverse. A warning before you sign is often the only chance to stop a scam.

@MetaMask warns you about unknown recipients, address poisoning, known scam contracts, first-time and newly deployed contracts, and known scam apps.

Two gaps 👇

![Scam prevention card](./card_scam_prevention.png)

---

⚠️ @MetaMask does not warn you when you grant unlimited token approvals.

If the approved contract is later exploited, attackers can use that approval to drain your tokens.

⚠️ Address and contract checks also send your IP, your address, and the contract address to an external provider. That lets it link who you are with what you are about to do.

MetaMask says this data isn’t shared beyond Consensys. Walletbeat still counts it as a correlation risk, because these warnings can be built without exposing that link.

---

🔏 Transaction legibility

If you can’t read what you sign, you have to trust the app. A bug, a hack or a malicious site can then get you to approve something you never intended.

⚠️ @MetaMask supports some transaction legibility features, but not all.

It shows basic details, but some complex transactions are not decoded, such as nested Safe transactions.

![Transaction legibility card](./card_transaction_legibility.png)
![Transaction legibility screenshot](./metamask-erc7730-usdc-approval.png)

---

🥷 Duress resistance

Cryptography can’t protect you from someone who forces you to unlock your wallet. A duress code gives you a way out, such as opening a decoy account.

⚠️ @MetaMask has a lock screen (password and Face ID / fingerprint). That slows down an opportunistic attacker, but doesn’t help under coercion.

It should add a duress mode with a separate PIN or passphrase.

![Duress resistance card](./card_duress_resistance.png)

---

What are the gaps in MetaMask’s security?

⚓ Chain verification
🔐 Security best practices
🛟 Account recovery

Let’s take a closer look 👇

---

⚓ Chain verification

❌ @MetaMask doesn’t verify the Ethereum L1 when reading chain state or simulating transactions. 

This attribute refers to the ability of participants to verify the validity of onchain data when interacting with it. Without such verification, users rely on trusted external providers to tell them what the state of the blockchain is, similar to the web2 trust model.

![Chain verification card](./card_chain_verification.png)

---

🔐 Security best practices

One weak spot in key storage, permissions, or deployment can compromise a wallet, however strong the rest is. Every extra permission is more room for an attacker.

❌ @MetaMask’s mobile app requests high-risk permissions that a wallet doesn’t need.

Its browser extension also injects scripts into all pages, including local files, which widens the attack surface.

![Security best practices card](./card_security_best_practices.png)

---

🛟 Account recovery

Losing your seed phrase can mean losing your funds for good. Guardian-based recovery gives you another way back in, but only if it still works when you need it.

❌ @MetaMask’s Guardian-based recovery does not pass any of the tested scenarios.

Recovery depends on the wallet password and an encrypted seed phrase backup stored in Consensys's data store service.

![Account recovery card](./card_account_recovery.png)

---

A backup can get lost or stop working without you noticing. Periodic check-ups catch that while you can still fix it.

❌ @MetaMask reminds users to back up their recovery phrase, but only until they first do so. Once the user confirms the backup, the reminder is permanently dismissed.

It also doesn't run two recommended recovery drills: periodic private key and guardian account check-ups. 

---

🏰 2. Self-sovereignty

What’s good about @MetaMask’s self-sovereignty?

🧳 Account portability
🪚 Account unruggability

![Self-sovereignty Attributes](./self_sovereignty_attributes.png)

---

🧳 Account portability

What if your wallet’s team walked away or turned against you? Portable accounts let you leave with your funds and history, so no wallet can lock you in.

✅ @MetaMask follows BIP-39, BIP-32 and BIP-44. You can export your seed phrase and private keys from the extension and the mobile app.

![Account portability card](./card_account_portability.png)

---

🪚 Account unruggability

Self-custody means nobody else can act for you or take over your account without your consent, including the company that made your wallet.

✅ @MetaMask’s Guardian-based recovery passes all the anti-rug scenarios we test.

Seed phrases are generated on your device, and recovery secrets are rebuilt there too.

![Account unruggability card](./card_account_unruggability.png)

---

What could be better about @MetaMask’s self-sovereignty?

🔗 L1 provider independence

Using your own node protects your privacy, lets you verify data yourself and prevents a provider from censoring you. That only works if the wallet uses it from the start.

⚠️ @MetaMask lets you set a custom RPC endpoint, but it may still send some requests to its default endpoints before the custom RPC is used.

It should let you set the L1 endpoint during setup, before making any request.

![L1 provider independence card](./card_l1_provider_independence.png)

---

And the gaps:

📡 Transaction inclusion
🔑 Permissions management

Here’s the breakdown 👇

---

📡 Transaction inclusion

Censorship resistance means nobody can stop your transaction. On an L2, you need a way to force a withdrawal through L1 if the sequencer ignores you.

❌ @MetaMask doesn’t support force-withdrawals on Arbitrum or OP Stack L2s, so you depend on intermediaries to get your funds out.

It should create these transactions and broadcast them on L1.

![Transaction inclusion card](./card_transaction_inclusion.png)

---

🔑 Permissions management

A token approval lets another address spend your tokens until you revoke it. If that contract is compromised later, it can drain you.

❌ @MetaMask provides no way to inspect or revoke the approvals you have granted.

![Permissions management card](./card_permissions_management.png)

---

🕵️ 3. Transparency

What’s good about MetaMask’s transparency?

MetaMask is:

💰 Transparent about its funding
💸 Transparent about transaction fees

![Transparency Attributes](./transparency_attributes.png)

---

💰 Funding transparency

Wallets need constant maintenance and regular audits. Knowing who pays for that tells you whether it can last, and what incentives the team has.

✅ @MetaMask is funded by transparent fees and venture capital.

Consensys, which develops it, raised a $450M Series D led by ParaFi in March 2022. Revenue is published by product line and chain on DeFiLlama.

![Funding card](./card_funding.png)

---

💸 Fee transparency

To judge whether to send a transaction, you need to see its full cost, including what the wallet charges.

✅ @MetaMask shows a complete breakdown of transaction fees.

It charges 0.875% on built-in swaps, and the same engine powers its bridge.

![Fee transparency card](./card_fee_transparency.png)

---

What could be better about MetaMask’s transparency?

📦 Release process (reproducibility)

Let’s dig in 👇

---

📦 Release process

You trust your wallet to ship safe updates. A reproducible build lets anyone check that what you installed is what the published code produces, so tampering gets noticed.

⚠️ @MetaMask has a public changelog, signs its artifacts and locks dependencies, but its builds are not reproducible or hermetic.

It should add one of these.

![Release process card](./card_release_process.png)

---

What are the gaps in MetaMask’s transparency?

📜 Source code license
🔀 Orderflow transparency

Let’s take a closer look 👇

---

📜 Source code license

Free & Open Source Software (FOSS) licensing allows a software project's source code to be freely used, modified and distributed.

❌ @MetaMask’s core packages are MIT licensed, but the extension and the mobile app use a proprietary source-available license.

It should license all of its code under a Free & Open Source license. This allows more transparency into the software development practices that go into the project, and allows security researchers to identify and report security vulnerabilities. 

![Source code license card](./card_open_source.png)

---

🔀 Orderflow transparency

Whoever sees your transaction before it is onchain may profit from it. You can’t see that path unless your wallet tells you.

❌ @MetaMask auctions your transactions to block builders by default through Smart Transactions, but the confirmation screen doesn’t mention it.

A support article explains how to turn it off. The transaction screen should disclose the auction as visibly as it shows fees, and link to it.

![Orderflow transparency card](./card_orderflow_transparency.png)

---

🌳 4. Ecosystem alignment

What’s good about @MetaMask’s ecosystem alignment?

💼 Account abstraction via EIP-7702
🌐 Browser integration standards
🧺 Atomic transaction batching
🧩 Hardware wallet interoperability

Shared standards mean apps and devices work with any wallet, and you get better features without changing accounts.

![Ecosystem Attributes](./ecosystem_attributes.png)

---

What could be better about MetaMask’s ecosystem alignment?

📇 Address resolution
🌉 Chain abstraction

Here’s what we found 👇

---

📇 Address resolution

Hexadecimal addresses are easy to confuse and easy to fake. With many L2s, you also need to be sure funds reach the right chain.

⚠️ @MetaMask can send to ENS names such as username.eth, but not to chain-specific names that include the destination chain.

Supporting them would make cross-chain payments safer and less ambiguous.

![Address resolution card](./card_address_resolution.png)
![ERC-7828 Name](./metamask-browser-erc7828-unresolved.png)
![ERC-7831 Name](./metamask-browser-erc7831-unresolved.png)

---

🌉 Chain abstraction

Your tokens are now split across L2s. You shouldn’t have to add them up yourself to know what you can spend.

⚠️ @MetaMask shows your total value and balances per chain, but not the total of one token across chains.

It should sum balances such as USDC or ETH across chains.

![Chain abstraction card](./card_chain_abstraction.png)

---

😎 5. Privacy

Privacy is where MetaMask has the most to cover.

Four attributes fail and one passes only partially.

![Privacy Attributes](./privacy_attributes.png)

---

What could be better about @MetaMask’s privacy?

🕸️ Address correlation

Your address is public and permanent. Once it is linked to personal data like your IP, your whole history can be tied to you.

⚠️ By default, @MetaMask lets Consensys link your address with your IP. Default networks go through Infura, which Consensys operates.

It should proxy these requests, for example with Oblivious HTTP or Tor.

![Wallet address privacy card](./card_address_correlation.png)

---

And the gaps:

🔗 Multi-address correlation
🧼 Privacy hygiene
📨 Private token transfers
🏝️ App isolation

One by one 👇

---

🔗 Multi-address correlation

You may use separate addresses for different purposes or identities, and not want anyone to know they are all yours.

❌ @MetaMask sends a user identifier with its requests, so a provider can link your addresses over time.

It should stop sending identifiers that can be correlated.

![Multi-address privacy card](./card_multi_address_correlation.png)

---

🧼 Privacy hygiene

The apps you use say a lot about you. A wallet shouldn’t report them to anyone unless you agree.

❌ By default, @MetaMask sends Consensys the domains your wallet is connected to, without asking you first.

![Privacy hygiene card](./card_privacy_hygiene.png)

---

📨 Private token transfers

Public blockchains show your history to everyone. You wouldn’t publish your bank statements, yet this is the default onchain.

❌ @MetaMask does not support any type of private token transfers.

It should support one, such as stealth addresses, and make it the default way to send.

![Private token transfers card](./card_private_transfers.png)

---

🏝️ App isolation

A website can’t read your history from other sites. Onchain, every address you expose lets an app connect more of your activity, and that can’t be undone.

❌ @MetaMask doesn’t reuse the addresses you last selected for an app when you reconnect, so you can easily expose more than you meant to.

It should remember each app’s selection and use it by default.

![App isolation card](./card_app_isolation.png)

---

So, where does @MetaMask stand?

Across Walletbeat's five dimensions, it has a mix of strengths and areas for improvement.

Solid areas: account portability, unruggability, hardware wallet support, bug bounty program, transparent funding, and signed release artifacts.

Biggest gaps: the source code license, chain verification, account recovery, approval management and privacy.

---

Several fixes are needed:

A new security audit
Unlimited approval warnings
An approvals view with revoke
Remembering per-app addresses
Removing unneeded mobile permissions
Asking before sending connected domains
Disclosing orderflow auctions when users confirm transactions

None of them needs an architectural rewrite.

---

What makes @MetaMask stand out?

🗝️ Four hardware wallet brands connect directly, over WebUSB or QR code
🐛 A bug bounty of up to $1,000,000, with Safe Harbor for researchers
🧺 EIP-7702 and atomic batching, so one confirmation can replace several
💸 A complete breakdown of transaction fees

Strong foundations to build better privacy on.

---

See @MetaMask’s full breakdown on Walletbeat:

https://beta.walletbeat.eth.limo/metamask



