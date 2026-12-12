Walletbeat monthly update is here! 🌸

Check out what happened across Walletbeat and the wallet ecosystem through November 👇

![Cover](./november_monthly_update.png)

---

Walletbeat finally launched!

We dropped the "beta" label and moved from beta.walletbeat.eth to walletbeat.eth, after a year of refining our methodology and stage system and auditing several wallets.

The announcement covers what Walletbeat is for: users picking a wallet, wallet developers competing on CROPS values, and an ecosystem that cleans up its act on its own terms.

https://x.com/walletbeat/status/2118590707715715372 

---
November was @EFDevcon month, and the organizers selected Walletbeat as an Impact Project 🌸

A privacy panel at the Cypherpunk Congress. The Wallet & Transaction Security roundtable at the Ethereum Forward Defence Summit. Four talks. A workshop on building the CROPS-legible dataset. A Security Hub session. And our own booth.

Here's our recap 🌸
https://x.com/walletbeat/status/2123956472337879237

---

If you missed the talks, start here 👇

Beyond clear signing: https://youtu.be/3olBJDDRp7E
Websites that outlast us: https://youtu.be/O7D1ZjTLACw
Software supply chain attacks: https://youtu.be/v2r2BrANXo8
Solving CROPS' last-mile problem: https://youtu.be/qP0u2WPQjs8

---

We also asked people at Devcon one question: "What's your number one complaint about wallets?"

Open source verifiability, trusted RPC providers, swap fees, complexity, anonymous hardware wallet purchases, and more. Their answers are becoming a video series 👀

https://x.com/walletbeat/status/2125840578856497428

---

Walletbeat was accepted into the ETHSecurity Initiatives Round on @thedaofund

Our initiative: rate hardware and software wallets on clear signing support, publish the results on our website, and work with teams to fix the checks they fail.

Funding is all or nothing, with a $30,000 goal. Individual donations count toward it.

https://initiatives.thedao.fund/initiative/clear-signing-ratings-fixes-and-ecosystem-adoption-for-hardw

---

Research that turns into shipped features:

ERC-8213 asks wallets to display a digest of what you are about to sign: the calldata digest for transactions, and the domain hash, message hash and EIP-712 digest for typed data. The same digest can then be checked on a second device.

@0xMattmatt demoed it at @dappcon during Berlin Blockchain Week, using @ambire and @Keycard_

Ambire then added ERC-8213 digests to its hardware wallet verification screen.

https://x.com/0xMattmatt/status/2125306568061431846 https://github.com/AmbireTech/extension/releases/tag/v6.27.0

---

@polymutex pointed out that wallets should look up clear signing manifests without revealing them to anyone else.

@anondotinc built it into its extension: clear signing data and phishing sites are now looked up on the user's device.

https://x.com/polymutex/status/2120544154220732464
https://x.com/anondotinc/status/2121219633407574099

---

Database updates:

New wallets: @casberi_app, @staycloakedxyz, and @infinex

Base App now rebranded as @CoinbaseWallet

Deeper data across @GemWalletApp, @safe, @rainbowdotme, @nufiwallet, @WalletChan_, @TrustWallet (now including hardware wallet support), @MetaMask, @Rabby_io, @ambire, and @BitgetWallet: transaction legibility, dependency sandboxing, fee display, and chain configurability.

https://walletbeat.eth.limo/

---

Wallet security news:

Skladon, a Trezor shipping partner, was breached on November 7. About 27,000 orders placed between August 9 and November 7 were exposed: names, phone numbers, delivery addresses, emails, and order details. Trezor's systems were not compromised and no wallet backups or passphrases were involved.

It is the fourth hardware wallet customer data exposure in our news log since August.

https://x.com/Trezor/status/2122363569891135655

---

Fluidkey disclosed unauthorized transfers from 52 accounts, about $1.6M in total.

The attacker exploited an external logging tool running on Fluidkey's servers. Private keys never left users' devices. The service is back online.

https://docs.fluidkey.com/security/incident-2026-11-19/

---

Ethereum Wallet Source Availability Tier List.

Can you inspect your wallet's source code? Public source code is a Stage 0 requirement at Walletbeat. We ranked current wallets on it, with a bonus for wallets that are fully open source.

https://x.com/walletbeat/status/2123471846532424120

---

November in short: we dropped the beta label, took Walletbeat to Devcon, and saw Ambire and Anon release features tied to our research. We added three wallets, deepened the data on many others, and opened funding for clear signing ratings.

We keep watching 🫡

Until next month! 🌸
