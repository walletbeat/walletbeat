Software supply chain directly impacts wallets' security, and therefore user funds' security. A compromised dependency in a wallet means a compromised wallet, which means compromised users.

In this @EFDevcon lightning talk, @polymutex breaks down how wallets should defend against software supply chain attacks 👇

https://youtu.be/v2r2BrANXo8?si=K_gjJ-NscKooQwu0

---

In the face of NPM package compromises, such as the Axios hack earlier this year, how should wallets protect against software supply chain attacks and make their build processes more robust? 


@polymutex outlines three options: avoid it, contain it, or lock it down 👇

https://socket.dev/blog/axios-npm-package-compromised

![Axios Hack](./axios_hack.png)

---

1. Avoid it.

The safest piece of outside code is the one you never add. Teams can write the simple things themselves.

Some things, like cryptography, are still better left to existing libraries.

---

2. Contain it.

Give each piece of code only the access it needs. @MetaMask uses LavaMoat for this.

For example, the code that touches your private key can be blocked from the internet, and the code that uses the internet can be kept away from your key.

![Sandboxes need policies](./sandbox_policies.jpg)

---

3. Lock it down.

Keep track of the exact versions you use. Remove scripts that run during installation. Wait before using a brand new release, so automated scanners can spot problems.

None of these is perfect on its own. Together, they help a lot.

![Lock it down](./lock_it_down.jpg)

---

Teams can also lock things down by proving where their software comes from.

Sigstore signs each build and records the signature in a public log that reveals tampering. When GitHub builds and signs a package, a hacked employee laptop can't fake that signature.

![Sigstore and SLSA](./sigstore_slsa.jpg)

---

SLSA grades how well that build process is protected, in three levels, similar to the stages on @l2beat.

---

As @polymutex puts it: you may not be interested in software supply chain security, but software supply chain security is interested in you.

Polymutex leads Walletbeat, an open source database that grades wallets based on CROPS values.

https://walletbeat.eth.limo/

![Software supply chain security is interested in you](./not_interested.jpg)

![Thank you](./thank_you.jpg)
