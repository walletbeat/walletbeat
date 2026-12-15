![Rabby on Walletbeat: Stage 0 and its rating for each attribute](./cover.png)

# Rabby lets you leave whenever you want. What happens while you stay?

[Rabby](https://x.com/Rabby_io) is an Ethereum wallet from the team behind DeBank, available as a browser extension and a mobile app. We reviewed it on everything Walletbeat rates: security, self-sovereignty, transparency, ecosystem alignment and privacy.

What we found is a wallet that gets the exit right. Your keys are yours, and you can walk away with them. The harder questions are about everything that happens before you do.

## What Rabby gets right

### You can take your account with you

A wallet should be something you choose, not something you're stuck with. Companies change direction, shut down or stop maintaining their apps, and your funds shouldn't depend on any of that.

Rabby follows the common standards for generating keys, and lets you export your seed phrase and private keys. Your keys never leave Rabby on their own, so no outside party can take over your account.

### Your keys can stay offline

A hardware wallet keeps your private keys away from the computer or phone you browse with. That only helps if your software wallet works with it.

Rabby's browser extension connects directly to Ledger, Trezor, GridPlus, Keystone, OneKey and imKey. The mobile app supports fewer directly, and needs a separate app to reach a Trezor.

### It plays well with apps, and says who pays for it

Rabby supports the main browser standards, so apps can find it alongside your other wallets. It's also open about its funding: transparent fees and venture capital.

## Before you sign

A signature is often the last thing standing between you and a drained account. If you can't tell what you're signing, you're trusting the app that asked.

Rabby does well on the everyday cases. It explains token approvals and transfers, and shows you the raw data if you ask.

It struggles when transactions get nested. Below, the screen on the left is a simple USDC approval: you see the token, the amount, and who gets it. The screen on the right is a Safe transaction that supplies funds to Aave. Rabby shows that you're submitting a multisig transaction, but not what that transaction does.

![A USDC approval that Rabby explains, next to a Safe transaction that it does not decode](./signing-screens.png)

Rabby also doesn't show signing digests, the short fingerprints you can compare on a second device to check you're signing what you think you are.

Warnings are the other half of the story. Rabby flags unknown recipients, recently created contracts, known scams and suspicious apps. It doesn't warn you when you grant an unlimited token approval, which lets that contract keep spending your tokens until you revoke it.

## Who's watching

Your address is public, and so is everything it has ever done. The moment someone links it to you, they can read your whole history. A wallet sits right at that point, because it sees your address and your connection at once.

By default, external providers including DeBank and Alphabet can link your address to your IP. Rabby's requests carry a shared identifier, so your separate addresses can be tied to the same person. It also sends DeBank the domains your wallet is connected to, without asking first.

Some of the protections cost privacy too: checking for scams sends your address and the contract or app you're using to an external provider.

And there are no private token transfers, so every payment you make stays visible to anyone.

## If something goes wrong

Audits and recovery are easy to ignore until the day you need them.

Rabby's latest audit is from December 2024. Some findings from its October 2024 audits are still unfixed, including high severity ones. To its credit, Rabby runs an active bug bounty with rewards up to $10,000.

If you lose your seed phrase, there's no other way back in. Rabby has no guardian-based recovery, and it doesn't check from time to time that your backup still works.

## Who you have to trust

Self-custody is about more than holding your keys. To know your balance or send a transaction, your wallet has to ask someone about the chain.

Rabby doesn't verify what it's told, and it's hard to remove the middlemen. The mobile app won't let you set your own node for Ethereum mainnet:

![Rabby's mobile app rejecting a custom network with chain ID 1](./custom-network-rejected.png)

The browser extension does let you use your own node, but still depends on external services for some basic tasks. Neither lets you force a withdrawal from a layer 2 through Ethereum if the operator ignores you.

## What would change our verdict

None of these gaps is out of reach. We'd love to see Rabby:

- Fix the open audit findings and get a new audit
- Warn before an unlimited approval
- Decode nested transactions and show signing digests
- Ask before sharing your connected domains
- Let you use your own node, from the first request, on every platform
- Add EIP-7702 support, so one confirmation can replace several

Rabby already lets you leave with your funds. Now it should give you more reasons to stay.

See Rabby's full breakdown on Walletbeat: https://walletbeat.eth.limo/rabby
