![The Walkaway Test](./cover.png)

If the team behind your wallet stopped working on it tomorrow and shut down its servers, could you still use it safely and stay in control of your account?

That's the walkaway test 🧵

---

Wallet teams can run out of funding, change direction, or get compromised.

Your account needs to outlast all of that.

---

A self-custodial wallet gives you your keys, but many wallets still rely on the team's servers to show balances and send transactions.

If those servers go away, having your keys doesn't mean you can easily use them.

---

To pass, a wallet must meet five criteria:

🌸 L1 Provider Independence
🌸 Transaction Inclusion
🌸 Account Portability
🌸 Account Unruggability
🌸 Independent Reassembly

---

L1 Provider Independence

The wallet must perform basic operations on Ethereum L1 using only a self-hosted node.

If the wallet team's default infrastructure goes away, users must still be able to see their balances and send transactions through a node they control.

---

Transaction Inclusion

The wallet must be able to get its users' transactions included on Ethereum L1 without relying on intermediaries.

If it lets users bridge funds to L2s, it must also let them withdraw those funds to L1 without relying on intermediaries.

---

Account Portability

The wallet must allow users to freely export their account to another wallet.

If the wallet stops working, users must be able to take their account to a different wallet and keep using it there.

---

Account Unruggability

No external party must be able to take over the account without the user's consent.

If the wallet team or its infrastructure is compromised, the attacker must not be able to take over existing user accounts after the fact.

---

Independent Reassembly

Anyone must be able to build the wallet from its source code and verify that the result matches the released wallet.

This takes public source code, hermetic builds, and reproducible builds.

---

The same standard applies to the network that wallets are built on.

As @VitalikButerin wrote, "Ethereum itself must pass the walkaway test."

https://x.com/VitalikButerin/status/2010621884811845708

---

See how your wallet does on each criterion 🌸

https://walletbeat.eth.limo/walkaway/
