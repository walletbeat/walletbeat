Your wallet is built partly with code written by other people. If some of that code is tampered with, your funds can be at risk.

In the @EFDevcon lightning talk “Wallets and software supply chain security”, @polymutex explains what wallet teams can do about it 👇

https://youtu.be/v2r2BrANXo8

![polymutex presenting the talk at Devcon](./not_interested.jpg)

---

Wallets often rely on a few dozen ready-made pieces of code, called NPM packages. Those rely on thousands of others.

This is the software supply chain. Every link in it is another organization you depend on, with its own security risks.

![Every npm install adds risk to the chain](./npm_install_risk.png)

---

This has happened before. Tampered packages have made their way into crypto software, and people have lost funds.

@polymutex also points out that Binance traced the first step of the recent hack to a software supply chain attack.

---

So what can a wallet team do?

@polymutex gives three options for each piece of outside code:

1. Avoid it
2. Contain it
3. Lock it down

![Need a dependency? Avoid it, contain it, or lock it down](./need_a_dep.png)

---

1. Avoid it.

When it's possible, this is the better choice. Simple things can be written by the team itself.

It doesn't always make sense. Teams shouldn't write their own cryptography, and some basic building blocks are hard to remove.

![Avoid it](./avoid_it.png)

---

2. Contain it.

If you can't avoid a piece of code, limit what it can reach.

@polymutex highlights LavaMoat, a technology that controls what each outside package has access to.

![Contain it](./contain_it.png)

---

For example, the code that handles your private key can be blocked from the internet. And the code that connects to the internet can be blocked from your key.

It isn't an on/off switch. Someone has to set the rules and keep them up to date.

![Sandboxes need policies](./sandbox_policies.jpg)

---

3. Lock it down.

A few habits help:

• Block scripts that run during installation
• Pin the exact packages you use, so they can't be swapped
• Wait before using a brand new release, so scanners have time to catch problems

None is perfect. Together, they add up.

![Lock it down](./lock_it_down.jpg)

---

Locking it down also means checking where code comes from.

With Sigstore, GitHub can build a package and sign it, like a seal of origin. Each signature goes into a public log designed so that tampering shows.

![Sigstore and SLSA](./sigstore_slsa.jpg)

---

Since only GitHub's system can sign, a hacked employee laptop can't produce that seal.

It also helps against packages altered on the registry they're downloaded from.

It does rely on centralized services, but @polymutex says it's the best we have right now.

---

How can a team show others how careful it is? With SLSA, a system with three levels, similar to the stages on @ethbeat_org:

1. The build process is documented and signed
2. It runs on trusted servers, not controlled by staff
3. Each build is isolated, so one can't affect another

---

As polymutex puts it, you may not be interested in software supply chain security, but software supply chain exploits are interested in you.

Why? Wallets are one of the highest-stakes pieces of software in crypto. Yet your wallet relies on code its team didn't write. 

If one piece of it is compromised, your funds can be at risk.

![Software supply chain security is interested in you](./not_interested.jpg)

---

@polymutex works on Walletbeat, an open source database that grades wallets based on CROPS values. 

One thing we look at is how seriously they take software supply chain security 👇

![MetaMask's Release process attribute on Walletbeat, with the evaluation criteria expanded](./release_process.png)

https://walletbeat.eth.limo/
