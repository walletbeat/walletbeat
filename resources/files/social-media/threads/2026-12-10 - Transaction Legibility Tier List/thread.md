Ethereum Wallet Transaction Legibility Tier List: Can you read what you're signing?

At @walletbeat, transaction legibility is a Stage 0.5 requirement.

Here's how current wallets rank 🧵

BONUS: Do they show signing digests?

![Tier List](./legibility-tier-list.png)

---

Transaction legibility is a critical security feature for wallets that allows users to verify transaction details directly on their wallet's screen/window before signing.

Without this, users are at the mercy of the app they are interacting with sending them bad transactions, whether due to a bug, a hack, or malicious intent.

---

What do we look for?

Transaction legibility implementations ensure that all relevant transaction details (recipient address, amount, fees, etc.) are clearly displayed on the wallet screen alongside decoded calldata, allowing users to make informed decisions before authorizing transactions.

---

Clear Signing Format (ERC-7730) enables wallets to display human-readable descriptions of smart contract calls. For example: "Approve 100 USDC for Aave" instead of the raw 0x095ea7b3… bytes.

---

Taking it a step further, wallets should show signing digests (ERC-8213).

A digest is a short fingerprint of what you're signing. You can compare it on a second device or with an independent tool, so you don't have to trust a single screen.

---

@ambire

⚠️ Partial

✅ Shows calldata and EIP-712 digests
❌ NFT transfers and nested Safe transactions are not fully explained

![Ambire legibility](./ambire-legibility.png)

---

@walletchan_

⚠️ Partial

✅ Shows calldata and EIP-712 digests
❌ Nested Safe transactions are not decoded

![WalletChan legibility](./walletchan-legibility.png)

---

@MetaMask

⚠️ Partial

✅ Shows raw and formatted calldata, with copy to clipboard
❌ Nested transactions are not decoded, and there are no signing digests

![MetaMask legibility](./metamask-legibility.png)

---

@Rabby_io

⚠️ Partial

✅ Decodes token approvals and Aave deposits
❌ Nested transactions are not decoded, and there are no signing digests

![Rabby legibility](./rabby-legibility.png)

---

@zerion

⚠️ Partial

✅ Explains token transfers and approvals
❌ Aave deposits and nested transactions are not decoded, and there are no signing digests

![Zerion legibility](./zerion-legibility.png)

---

@Uniswap (Uniswap Wallet)

⚠️ Partial

✅ Explains token approvals
❌ No raw or formatted calldata, no typed message details, and no signing digests

![Uniswap Wallet legibility](./uniswap-wallet-legibility.png)

---

@gemwallet

⚠️ Partial

✅ Explains token transfers and approvals
❌ Aave deposits and nested transactions are not decoded, and there are no signing digests

![Gem Wallet legibility](./gemwallet-legibility.png)

---

@rainbowdotme

❌ Unclear transaction details

Token approvals and Aave deposits are not decoded, and there are no signing digests.

![Rainbow legibility](./rainbow-legibility.png)

---

0/8 rated wallets fully pass.

Only 2/8 show signing digests.

Clear transaction details should be a basic requirement for any Ethereum wallet.

As an industry, we can't expect to onboard the masses if the expectation is for them to decode raw transaction data themselves or otherwise lose their life savings.

---

Is your wallet not on the list? We are still collecting its data.

Is it on the list? Tag them and ask them to decode every transaction and show signing digests.

---

Check out how your wallet stacks up 👇
https://walletbeat.eth.limo/
