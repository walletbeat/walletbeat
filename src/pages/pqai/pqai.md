---
title: PQAI Test
description: 'The PQAI test checks whether an Ethereum wallet is ready to protect its users from quantum computers.'
---

When a quantum computer can forge your signature, will your wallet have already moved you to safety?

Most Ethereum accounts are controlled by an ECDSA key.
A powerful enough quantum computer could derive that key and take everything the account holds.

Ethereum is working on a way out, but protocol upgrades only protect you if your wallet uses them.
Your wallet is what creates your account, migrates it, and tells you what could go wrong along the way.

To pass, a wallet must create post-quantum accounts by default, migrate existing accounts with a single transaction, support frame transactions, and warn users about the risks.

This test rates wallets as if [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851), [EIP-8141](https://eips.ethereum.org/EIPS/eip-8141), and [EIP-8151](https://eips.ethereum.org/EIPS/eip-8151) were live on Ethereum.
These proposals are still drafts, so the criteria may change with them.
