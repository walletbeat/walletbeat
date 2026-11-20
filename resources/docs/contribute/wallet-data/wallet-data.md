---
title: Walletbeat contributor guide for wallet data entry
description: "A guide explaining how to contribute data about wallets to Walletbeat's database."
---

# Walletbeat guide: Wallet data entry

_This guide aims to help you contribute wallet data to Walletbeat. If you'd like to contribute to some other aspect of Walletbeat, see `CONTRIBUTING.md`._

## Development setup & workflow

Before you can contribute wallet data to Walletbeat, you need to make a copy of the site and its data and be able to run it on your computer so you can make changes. Read the [contributor setup guide](/resources/docs/contribute/setup/setup.md) if you need help with this. The rest of this guide **assumes you have already set up a Walletbeat development environment**.

## Wallet data changes

In Walletbeat, data about wallets is called **wallet feature data** (or equivalently: **wallet features**).
These are defined in such a way that they are all **objective**, **observable** information about a wallet's behavior or code.
Therefore, your core task when contributing wallet data is to **test a wallet** and **dive into its code** to fill in the wallet feature data for the wallet you are testing.

### Using the wallet skills

If you work with an agent, use [wallet-create](/.agents/skills/wallet-create/SKILL.md) to register a new wallet or [wallet-update](/.agents/skills/wallet-update/SKILL.md) to research the features of an existing wallet. If your agent does not discover these skills, open the files directly. The steps below also work without an agent.

### Walkthrough assumptions

In this walkthrough, we will assume the following:

- You are rating a software wallet that Walletbeat does not have existing data on: My Little Wallet, developed by Big Wallet Corporation LLC.
- My Little Wallet has a browser extension version and a mobile version, but not a desktop version.
- Your online nickname is Chain Monkey and this is your first time contributing to Walletbeat.
- You work for Big Wallet Corporation LLC.

### **Step 0**: Become familiar with the wallet data directory structure

Each wallet has a TypeScript file in [`data/software-wallets/`](/data/software-wallets/), [`data/hardware-wallets/`](/data/hardware-wallets/), or [`data/embedded-wallets/`](/data/embedded-wallets/). Each directory has its own `unrated.tmpl.ts`. The matching registry file, such as [`data/software-wallets.ts`](/data/software-wallets.ts), sits beside the directory. [The combined registry](/data/wallets.ts) reads those lists.

Keep [contributors](/data/contributors/), [entities](/data/entities/), and [wallet contracts](/data/wallet-contracts/) in their own directories. Look for an existing entry before adding one. For an existing wallet, check [your contributor entry](#contributor-file) and skip to the fields you want to update.

### How `/data` fields are encoded

Fields in `/data` must be **written down**. When you add a new property to a wallet, entity, or contributor type, it must be required — not omitted, not `undefined`, and not marked optional with `?`.

Use the state the field type allows. If a required value is unknown and the type has no way to express that, get the missing evidence before adding the record.

- **`null`** means "we have not researched this yet."
- **A sentinel** such as `NO_WEBSITE` or **an empty array**, as specified by the type, means "we checked and there is none or it does not apply."
- **A concrete value** means "we know what it is."

Bare `YYYY-MM-DD` dates are UTC, matching the treasury and wallet data collection tools.

Examples:

- `features.security.publicSecurityAudits: null` — we have not looked up audits yet. `[]` — we looked; we found no public audits.
- `Entity.url: { type: 'NO_WEBSITE' }` — this organization has no website. Do not leave `url` off the object.
- `Contributor.affiliation: 'NO_AFFILIATION'` — this person has no wallet-development affiliation. Do not use `[]` or omit the field.
- `WalletMetadata.coinspectId: { type: 'NO_COINSPECT_ID' }` — Coinspect does not list this wallet. `null` means we have not checked yet.

This applies to wallet **features**, **entities**, **contributors**, and **new wallet metadata** fields. Some older `WalletMetadata` / `WalletUrls` properties are still optional (`pseudonymType?`, `urls?`, hardware-only fields); treat those as legacy and do not add more of that shape.

### **Step 1**: Add a new wallet's basic information to Walletbeat

#### **Step 1.1**: Add an entry for the wallet development entity behind My Little Wallet

- Reuse the developer's entity if one exists. Otherwise, copy `exampleWalletDevelopmentCompany` from [the entity examples](/data/entities/example.ts) to `data/entities/big-wallet-corp.ts`, rename it to `bigWalletCorp`, and fill in every field. Use the company's repository URL here and the wallet's repository URL in its metadata.
- Check each role in [the entity schema](/src/schema/entity.ts). If the company also runs RPC infrastructure, for instance, set `chainDataProvider` to `true` and add `ChainDataProvider` to its type.
- Crop the company logo and save it as `public/images/entities/bigWalletCorp.svg`, using the entity's `id` for the filename. Set `icon.extension` to `svg`. For a PNG or JPG, use the matching extension and supply `icon.width` and `icon.height`. Use `NO_ICON` when there is no icon.

#### Contributor file

**Step 1.2**. Add your details and disclose any affiliation.

1. Look for your entry in [the contributors directory](/data/contributors/). Reuse your exported constant. If you need a new entry, copy [the contributor example](/data/contributors/example.ts) to a file named for your nickname, such as `data/contributors/chain-monkey.ts`. Enter your preferred name and, optionally, your profile URL.
2. Disclose any employment or equity in a wallet developer. For each affiliation, import the developer's entity, creating it first if needed. Check the role and equity with the contributor. Use a role supported by [`Contributor`](/src/schema/wallet.ts). If no role fits, ask for clarification. For no affiliation, follow [the encoding rules](#how-data-fields-are-encoded).
3. Include your constant once in `metadata.contributors` for the wallet you change. Keep existing contributors.

For example, Chain Monkey works for Big Wallet Corporation LLC and owns equity.

```typescript
import type { Contributor } from '@/schema/wallet'
import { bigWalletCorp } from '@/data/entities/big-wallet-corp'

export const chainMonkey: Contributor = {
	name: 'Chain Monkey',
	affiliation: [
		{
			developer: bigWalletCorp,
			hasEquity: true,
			role: 'EMPLOYEE',
		},
	],
}
```

#### **Step 1.3**: Add a skeleton wallet entry for My Little Wallet

- Create a copy of `/data/software-wallets/unrated.tmpl.ts` at `/data/software-wallets/my-little-wallet.ts`.
- Rename the top-level object from `unratedTemplate` to `myLittleWallet`.
- Set `metadata.id` to `'myLittleWallet'`. Use `displayName` in sentences and `tableName` in the comparison table. Set `lastUpdated` to today's UTC date. Replace example URLs with the wallet's own links and remove unused optional links. Check `coinspectId` against the [encoding rules](#how-data-fields-are-encoded).
- Find an SVG icon of the wallet and crop all the transparent edges out of the SVG. Save it as `/public/images/wallets/myLittleWallet.svg` (the filename matches the `metadata.id` field).
  - _(If you cannot find an SVG version of the icon, find a PNG or JPG version instead, crop it similarly, save it as `/public/images/wallets/myLittleWallet.png` or `/public/images/wallets/myLittleWallet.jpg`, and set `metadata.iconExtension` to `'png'` or `'jpg'` in the wallet data file.)_
- Replace the example contributor with your constant. Preserve the template’s feature structure and defaults until you research each field.
- Update the `variants` field to the set of versions that the wallet has. In this case, since My Little Wallet has a browser extension version and a mobile version, you would set `[Variant.MOBILE]` and `[Variant.BROWSER]` to `true`, and remove the `[Variant.DESKTOP]` field.

Use the [software wallet template](/data/software-wallets/unrated.tmpl.ts) for the complete shape. For My Little Wallet, the variants are:

```typescript
variants: {
	[Variant.MOBILE]: true,
	[Variant.BROWSER]: true,
}
```

#### **Step 1.4**: Add the wallet to the list of known software wallets

In [the software wallet registry](/data/software-wallets.ts), import the wallet and add it to `softwareWallets`. The other wallet types have their own registries.

```diff
+import { myLittleWallet } from './software-wallets/my-little-wallet'

 export const softwareWallets = {
     // ...existing wallets
+	myLittleWallet,
 }
```

### **Step 2**: Get the website up and running with the new wallet displayed

Run `pnpm dev`, open the local URL it prints, and check the new wallet in the comparison table.

![My Little Wallet listed in the comparison table](../images/wallet-in-table-initial.png)

You are now ready to iterate on populating the wallet data.

### **Step 3**: Populate wallet data

The template preserves the structure of `features`. For instance, it sets `profile` to `WalletProfile.GENERIC` but leaves `multiAddress` unknown. Replace an unknown only when you have evidence.

The general workflow to populate a `null` field with some real data is as follows:

- Look up what the field represents. The best source of information for this is usually the documentation on the type definition for that field.
- Test the wallet yourself or inspect its code to determine the value that the field should have.
- Write that value in the wallet data file, usually accompanied by a reference (`ref`, more on this later).
- Refresh the wallet rating page and observe whether this new data has turned any of the wallet attributes into states other than "unrated".
- Repeat for the remaining fields you are researching.

Some fields are more complicated to populate than others. For this guide, we will walk through populating three fields with various degrees of complexity.

#### Example field A: (easy) Multi-address support (`features.multiAddress`)

_This example walks through the use of the `VariantFeature` and `Support` types, which are used by nearly every feature field._

This field relates to whether or not the wallet lets you use multiple addresses. It is a simple yes/no question.

In your code editor, you should be able to click (perhaps `Control+Click` or one of the right-click options, depending on your editor) on the `multiAddress` field inside the wallet data file to jump to the type definition of this `multiAddress` field. Use this technique to figure out how a type is defined:

![Go to the type definition in VS Code](../images/navigate-to-type-definition.gif)

The type of `multiAddress` is `VariantFeature<Support>`. Use a single value for identical behavior across all variants. Otherwise, supply one entry for every supported variant. A variant you have not tested gets `null`. See [wallet features](/.agents/rules/50-wallet-schema.mdc#wallet-features).

For this example, let us assume that:

- The browser version of My Little Wallet **does** support multiple addresses.
- The mobile version of My Little Wallet **does not** support multiple addresses.

You would then use:

```typescript
import { featureSupported, notSupported } from '@/schema/features/support' // Needed imports

export const myLittleWallet: SoftwareWallet = {
	// [...]
	features: {
		multiAddress: {
			[Variant.BROWSER]: featureSupported,
			[Variant.MOBILE]: notSupported,
		},
	},
}
```

The `featureSupported` and `notSupported` constants describe whether a feature is supported or not. In this case, multi-address is supported on the browser version but not on mobile.

For a single value, see `multiAddress: featureSupported` in [Ambire's data](/data/software-wallets/ambire.ts). Check the wallet you are rating before reusing a value.

Filling in `features.multiAddress` alone may leave the rating unchanged. Other attributes use this feature as an input.

For example, the **Multi-Address Privacy** attribute only considers wallets that support multiple addresses in the first place to verify that they do not leak the correlation between two of the user's addresses. Rating logic:

- If the wallet does **not** support multiple addresses, then multi-address correlation risk does not exist; therefore, the wallet is exempt from being rated on this attribute, and you will see the pie slice disappear from the wallet rating page.
- If the wallet **does** support multiple addresses, then Walletbeat needs additional information to verify whether or not the wallet leaks the correlation between multiple addresses. This is populated in the `features.privacy.dataCollection` field, which you will populate later. As it is not populated yet, the pie slice will remain unrated (gray) for now.

#### Example field B (medium): Chain configurability (`features.chainConfigurability`)

_This example walks through the use of the `WithRef` and `Nullable` types, which are used by many feature fields. It also uses the `VariantFeature` and `Support` types explained in the previous example._

Read the [feature declaration](/src/schema/features.ts) from the outside in. The type of `chainConfigurability` is `VariantFeature<Support<WithRef<Nullable<ChainConfigurability>>>>`.

- Use `VariantFeature` as in the previous example.
- Use `notSupported` if chain configuration is unavailable. When it is available, `supported({ ... })` carries the details.
- `WithRef` requires a `ref` for the supported value. `Nullable` allows an unknown direct property of `ChainConfigurability` during research. Until the direct properties are complete, the [resolved feature](/.agents/rules/50-wallet-schema.mdc#nullable-feature-blobs-partial-research) is `null`.

Check [the testing instructions for chain configuration](/src/schema/features/self-sovereignty/chain-configurability.ts) for each variant. Test Ethereum mainnet (`l1`), other chains (`nonL1`), and adding a custom chain (`customChainRpcEndpoint`) separately. For a supported chain, try to change the RPC endpoint on a fresh install. Watch the network log to tell whether the wallet contacts its default endpoint first. For a supported L1, also [test basic operations with only your L1 node reachable](/resources/docs/wallet-testing/l1-provider-independence/l1-provider-independence.md).

For the sake of this example, we will assume that:

- Chains are **not configurable** at all in the mobile version.
- The browser version **does not support** Ethereum L1.
- The browser version **allows** modifying non-L1 chains' RPC endpoint before any request to those RPC endpoints is made.
- The browser version **allows** adding RPC endpoints for custom chains.

```typescript
// Needed imports:
import { featureSupported, notSupported, supported } from '@/schema/features/support'
import { RpcEndpointConfiguration } from '@/schema/features/self-sovereignty/chain-configurability'
import { refTodo } from '@/schema/reference'

export const myLittleWallet: SoftwareWallet = {
	// [...]
	features: {
		chainConfigurability: {
			[Variant.BROWSER]: supported({
				ref: refTodo, // Explained later
				l1: notSupported,
				nonL1: supported({
					rpcEndpointConfiguration: RpcEndpointConfiguration.YES_BEFORE_ANY_REQUEST,
				}),
				customChainRpcEndpoint: featureSupported,
			}),
			[Variant.MOBILE]: notSupported,
		},
	},
}
```

Replace `refTodo` with evidence. For example, a reference to the wallet's documentation could look like this:

```typescript
ref: {
	url: 'https://example.com/support/configure-chains',
	label: 'Support page about chain configuration',
	explanation: 'Extension users can change the non-L1 RPC URL.',
}
```

For multiple sources, use an array of reference objects. The [source guidelines](#what-counts-as-a-source) explain when documentation is enough.

Reference `label` and `explanation` prose must not contain semicolons or em dashes, as these are common tells of AI-generated prose. Split the clauses into separate sentences instead. URLs and code are exempt. Grammar checks also flag overuse of "gate" and "ship" word families relative to the amount of prose.

Alternatively, you may use `ref: refTodo` as a placeholder for references that you have not yet gathered. You can also use `refNotNecessary` for references that are self-evident. _For example, Walletbeat tracks whether a wallet supports **Safe multisigs**. It is obvious that **Safe Wallet** supports them, so `ref: refNotNecessary` would be appropriate there, but this would not be obvious for other wallets._

Some feature fields use `MustRef<T>` instead of `WithRef<T>`. For such features, you **must** provide at least one reference; `refTodo` and `refNotNecessary` will not work. This is used for features where the reference link itself is part of the inherent information to collect. _For example, security audits must be accompanied with a `ref` to the audit report itself._

If TypeScript cannot infer the complete supported value, supply the type parameter `supported<WithRef<ChainConfigurability>>({ ... })`.

Check the [L1 provider independence evaluation](/src/schema/attributes/self-sovereignty/l1-provider-independence.ts) on the wallet page for each variant. Open the details to verify which sources support it.

![An example rating for self-hosted node support](../images/self-hosted-node-rating.png)

![The attribute details and supporting references](../images/self-hosted-node-attribute-details.png)

#### Example field C (difficult): Data collection (`features.privacy.dataCollection`)

This is likely the most laborious field that Walletbeat collects about wallets, but one of the most important inputs for privacy attributes. The `features.privacy.dataCollection` field collects information on **all the network requests** that wallets make to external servers.

In order to collect this information, you will need to set up your computer and your wallet to be able to capture the network traffic created by the wallet and to analyze this traffic. This is covered in a [**separate guide** at `/resources/docs/wallet-testing/data-collection/data-collection.md`](../../wallet-testing/data-collection/data-collection.md), which also covers how to populate the wallet feature data accordingly once you have the data.

After you have populated this data, you should see attributes that rely on this data (such as the **Address Privacy** and **Multi-Address Privacy**) attributes become populated! _(This data is also used by the **Orderflow Transparency** attribute, but that one needs more feature data still.)_

![Privacy ratings after testing data collection](../images/privacy-rating.png)

#### How to find out how to test a field

- Some type definitions include a "To test:" note with concrete steps. For example, the `features.addressResolution` fields list the exact strings to type into the send address field.
- The [feature types reference](/resources/docs/features/features.md) collects the documentation for every feature type on a single page.
- Some fields need more setup than fits in a type comment. These have their own testing guides:
  - [Data collection](/resources/docs/wallet-testing/data-collection/data-collection.md) (`features.privacy.dataCollection`), covered in example C above.
  - [Chain verification](/resources/docs/wallet-testing/chain-verification/chain-verification.md) (`features.security.lightClient`).
  - [L1 provider independence](/resources/docs/wallet-testing/l1-provider-independence/l1-provider-independence.md).
- Look at how other wallets fill in the same field, and at the `ref`s they cite.

#### What counts as a source

Every value you enter should be verifiable by someone else. Which kind of source is good enough depends on the feature:

- For features that anyone can observe by using the wallet, such as native swaps, multi-chain support or ENS resolution, the wallet's own documentation is an acceptable `ref`.
- For claims that a user cannot check from the wallet itself, such as having security audits, using a common cryptographic library, or running a light client, the wallet's own statement is not enough. Link to the evidence: the audit report, the source code, or the dependency declaration.

For GitHub code references, link to the exact file at the full commit hash you checked. Include a line range such as `#L146-L150` so the site can show the relevant snippet. If a range would be misleading, use `#not-line-specific` for text or `#binary-file` for a binary. Walletbeat removes these two markers before displaying the link.

For visible behavior, prefer a screenshot that shows the exact state. Save it under `public/references/` and use its repository path starting with `/public/references/`. Correct the reference label or explanation if a grammar check fails. Keep the evidence intact.

#### Rating categories do not mirror the `features` layout

The categories on the site (security, privacy, self-sovereignty, transparency, and so on) group **attributes**, while the `features` object groups **data**. An attribute can read data from anywhere in `features`. For example, the **Account unruggability** attribute appears under self-sovereignty, but it reads `features.security.keysHandling` and `features.security.accountRecovery`.

To find which data an attribute needs, open its file under `/src/schema/attributes/` and look at which `features.*` fields it reads. For Account unruggability, that file is `/src/schema/attributes/self-sovereignty/account-unruggability.ts`.

#### Closed-source wallets

If none of the wallet's code is public, set `licensing: fullyClosedSource` (from `/src/schema/features/transparency/license.ts`). Wallets with an open-source core library and a proprietary app use `LicensingType.SEPARATE_CORE_CODE_LICENSE_VS_WALLET_CODE_LICENSE` instead, with a `ref` for each license.

### **Step 4**: Send a PR to Walletbeat and get it merged

Once you have added or updated wallet data, it is time to send a PR (Pull Request) on GitHub with your contributions. Follow the [contribution workflow](../setup/setup.md#contribution-workflow).

Once the PR is merged, you are done!

🫡 **Thank you for contributing to Walletbeat and making the wallet ecosystem stronger!** 🫡
