---
name: wallet-create
description: Use to register a new software, hardware, or embedded wallet in Walletbeat. Use wallet-update for a wallet that is already listed.
argument-hint: '[wallet-name]'
---

# Register a wallet

Confirm the wallet name from `$ARGUMENTS` or the request. Ask only for missing details. Check the wallet's ID, display name, and aliases in [the registry](../../../data/wallets.ts) and the relevant type index. For an existing wallet, use [wallet-update](../wallet-update/SKILL.md).

Resolve an ambiguous wallet type with the contributor. Use the corresponding `data/software-wallets/`, `data/hardware-wallets/`, or `data/embedded-wallets/` directory. Walk the contributor through the [wallet data guide](../../../resources/docs/contribute/wallet-data/wallet-data.md) in order. Confirm each step before moving on.

1. **Developer.** Reuse the entity or create one from `exampleWalletDevelopmentCompany` in [the entity examples](../../../data/entities/example.ts). Use a kebab-case filename. Confirm the organization, legal name, roles, jurisdiction, links, and icon. Use [explicit values](../../../resources/docs/contribute/wallet-data/wallet-data.md#how-data-fields-are-encoded) for each required field.
2. **Contributor.** Follow the [contributor file steps](../../../resources/docs/contribute/wallet-data/wallet-data.md#contributor-file). Confirm the contributor's display name and affiliation before using their exported constant.
3. **Wallet.** Copy the matching `unrated.tmpl.ts` to a file named for the wallet in kebab case. Rename the export in camel case. Replace example metadata, including the contributor and URLs. Check the icon against `metadata.id` and `metadata.iconExtension`. Keep only supported variants. Preserve the template's required defaults, nested objects, and unknown values. Leave feature research for [wallet-update](../wallet-update/SKILL.md).
4. **Registration.** Import the wallet and add it to the exported registry in the matching type index, for example [software-wallets.ts](../../../data/software-wallets.ts). Check the name, icon, and variants on the running site with the contributor. Follow [verification and signing](../../../resources/docs/contribute/setup/setup.md#verify-and-sign-changes).
