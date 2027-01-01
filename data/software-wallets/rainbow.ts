import { mattmatt } from '@/data/contributors/0xmattmatt'
import { minimalsm } from '@/data/contributors/minimalsm'
import { polymutex } from '@/data/contributors/polymutex'
import { ren2140 } from '@/data/contributors/ren2140'
import { alphabet } from '@/data/entities/alphabet'
import { apple } from '@/data/entities/apple'
import { cloudinary } from '@/data/entities/cloudinary'
import { rainbow as rainbowEntity } from '@/data/entities/rainbow'
import { rudderstack } from '@/data/entities/rudderstack'
import { sentry } from '@/data/entities/sentry'
import type { SoftwareWallet } from '@/data/software-wallets'
import { rainbowCaliburContract } from '@/data/wallet-contracts/rainbow-calibur'
import type { WalletAnalytics } from '@/schema/features'
import { AccountType } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import {
	ExposedAccountsBehavior,
	type ExposedAccountSet,
} from '@/schema/features/privacy/app-isolation'
import {
	CollectionPolicy,
	DataCollectionPurpose,
	EntityRole,
	MultiAddressPolicy,
	PersonalInfo,
	RegularEndpoint,
	UserFlow,
	WalletInfo,
} from '@/schema/features/privacy/data-collection'
import { PrivateTransferTechnology } from '@/schema/features/privacy/transaction-privacy'
import { WalletProfile } from '@/schema/features/profile'
import { GuardianPolicyType, GuardianType } from '@/schema/features/security/account-recovery'
import {
	BasicUnlockMechanism,
	BasicUnlockMechanismSupport,
} from '@/schema/features/security/duress-resistance'
import {
	HardwareWalletConnection,
	HardwareWalletType,
	type SupportedHardwareWallet,
} from '@/schema/features/security/hardware-wallet-support'
import {
	KeyGenerationLocation,
	MultiPartyKeyReconstruction,
} from '@/schema/features/security/keys-handling'
import type {
	ContractTransactionWarning,
	ScamUrlWarning,
} from '@/schema/features/security/scam-alerts'
import {
	KeyStorageMechanism,
	SecureRngSource,
} from '@/schema/features/security/security-best-practices'
import {
	BasicBenchmarkTransactions,
	CallDataDisplay,
	ComplexBenchmarkTransactions,
	DataDisplayOptions,
	MessageSigningDetails,
	SimulationBenchmarkTransactions,
	TransactionOutcome,
} from '@/schema/features/security/transaction-legibility'
import { BuiltInSwapDefaultApprovalBehavior } from '@/schema/features/self-sovereignty/permissions-management'
import {
	TransactionSubmissionL2Support,
	TransactionSubmissionL2Type,
} from '@/schema/features/self-sovereignty/transaction-submission'
import {
	featureSupported,
	notSupported,
	notSupportedWithRef,
	supported,
} from '@/schema/features/support'
import {
	FeeDisplayLevel,
	FeeType,
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { type References, refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { parseMobileManifestJson } from '@/tools/manifest-collector/mobile-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import rainbowAndroidParsed from './manifests/rainbow/android.parsed.json'
import rainbowIosParsed from './manifests/rainbow/ios.parsed.json'
import rainbowRawExtManifest from './manifests/rainbow/opfgelmcmbiajamepnmloijbpoleiama.manifest.json'

const dataLeakReferences: Record<string, References> = {
	alphabet: [
		{
			explanation:
				'The extension is installed from the Chrome Web Store, and registers a Firebase installation under the `rainbow-me` Firebase project, which returns a persistent installation ID.',
			url: [
				'https://chromewebstore.google.com/detail/rainbow/opfgelmcmbiajamepnmloijbpoleiama',
				'https://firebaseinstallations.googleapis.com/v1/projects/rainbow-me/installations',
			],
		},
	],
	cloudinary: [
		{
			explanation: "Network and token icons are loaded from Rainbow's Cloudinary bucket.",
			url: 'https://rainbowme-res.cloudinary.com',
		},
	],
	rainbow: [
		{
			explanation:
				"All RPC traffic for default chains goes through Rainbow's RPC proxy, including `eth_call` lookups that contain the account address and `eth_sendRawTransaction` broadcasts.",
			url: 'https://rpc.rainbow.me',
		},
		{
			explanation:
				"Rainbow's platform API fetches assets, balances, and transaction history for the active address.",
			url: 'https://platform.p.rainbow.me',
		},
		{
			explanation:
				'The address summary endpoint receives every address in the wallet in a single request.',
			url: 'https://addys.p.rainbow.me/v3/summary',
		},
		{
			explanation:
				'Gas prices, token metadata, token search, swap quotes and proxied images are fetched from Rainbow services.',
			url: [
				'https://metadata.p.rainbow.me',
				'https://token-search.rainbow.me',
				'https://swap.p.rainbow.me',
				'https://img.p.rainbow.me',
			],
		},
	],
	rudderstack: [
		{
			explanation:
				'Product analytics events are sent to RudderStack with a persistent `userId`, a `walletAddressHash` for the active wallet, the screens viewed, the actions taken (including send and swap amounts), and the domain of connected apps. This can be turned off in the Privacy Settings.',
			url: 'https://rainbowjiumask.dataplane.rudderstack.com/v1/batch',
		},
	],
	sentry: [
		{
			explanation:
				'Sentry receives session reports with a persistent session ID. Performance traces include the URLs of API calls, which contain account addresses. Sentry reporting continues even when analytics is turned off in the Privacy Settings.',
			url: 'https://o331974.ingest.sentry.io',
		},
	],
}

export const rainbow: SoftwareWallet = {
	metadata: {
		id: 'rainbow',
		displayName: 'Rainbow',
		tableName: 'Rainbow',
		coinspectId: 'rainbow',
		contributors: [polymutex, mattmatt, ren2140, minimalsm],
		iconExtension: 'svg',
		lastUpdated: '2026-10-08',
		urls: {
			androidManifestXml:
				'https://raw.githubusercontent.com/rainbow-me/rainbow/develop/android/app/src/main/AndroidManifest.xml',
			docs: ['https://rainbowkit.com/'],
			extensions: [
				'https://chromewebstore.google.com/detail/rainbow/opfgelmcmbiajamepnmloijbpoleiama',
			],
			iosInfoPlist:
				'https://raw.githubusercontent.com/rainbow-me/rainbow/develop/ios/Rainbow/Info.plist',
			repositories: [
				'https://github.com/rainbow-me/browser-extension',
				'https://github.com/rainbow-me/rainbow',
			],
			socials: {
				farcaster: 'https://farcaster.xyz/rainbow',
				x: 'https://x.com/rainbowdotme',
			},
			websites: ['https://rainbow.me'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eoa,
			// Rainbow ships EIP-7702 "smart wallets": EOAs are delegated to Rainbow's
			// deployment of the Calibur delegate contract to batch approvals and actions
			// into a single transaction. Delegation is gated behind a feature flag /
			// remote config and applied lazily at the first operation that needs it.
			eip7702: supported({
				ref: [
					{
						explanation:
							'Rainbow announced EIP-7702 smart wallets that delegate EOAs to bundle approvals and actions into a single transaction.',
						url: 'https://x.com/rainbowdotme/status/2026753700216127820',
					},
					{
						explanation:
							'Both clients execute EIP-7702 (type-4) delegation as part of swap/send-calls flows via the @rainbow-me/delegation SDK. The `willExecuteDelegation` function decides per (address, chainId) whether the next operation delegates.',
						url: 'https://github.com/rainbow-me/rainbow/blob/a6caacc07ddad0d40554d647dc4414945c9ebb81/src/features/delegation/willDelegate.ts#not-line-specific',
					},
				],
				contract: rainbowCaliburContract,
				postQuantumMigration: null,
			}),
			eoa: supported({
				ref: [
					{
						explanation:
							'Rainbow derives accounts from a standard seed phrase, and users can view both the phrase and individual private keys.',
						url: [
							{
								label: 'Browser extension derivation path',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L60',
							},
							{
								label: 'Browser extension key derivation',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L69-L81',
							},
							{
								label: 'Browser extension BIP-39 seed phrase generation',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L143-L150',
							},
							{
								label: 'Mobile app key derivation',
								url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/utils/wallet.ts#L48-L69',
							},
							{
								label: 'Mobile app derivation path',
								url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/model/wallet.ts#L187',
							},
						],
					},
					{
						file: 'public/references/wallets/rainbow/screenshots/2026-09-26-rainbow-browser-seed-phrase-export.png',
						label: 'Browser extension seed phrase export',
					},
					{
						file: 'public/references/wallets/rainbow/screenshots/2026-09-26-rainbow-browser-private-key-export.png',
						label: 'Browser extension private key export',
					},
					{
						file: 'public/references/wallets/rainbow/screenshots/2026-09-26-rainbow-mobile-seed-phrase-export.png',
						label: 'Mobile app seed phrase export',
					},
					{
						file: 'public/references/wallets/rainbow/screenshots/2026-09-26-rainbow-mobile-private-key-export.png',
						label: 'Mobile app private key export',
					},
				],
				canExportPrivateKey: true,
				keyDerivation: {
					type: 'BIP32',
					canExportSeedPhrase: true,
					derivationPath: 'BIP44',
					seedPhrase: 'BIP39',
				},
				postQuantumMigration: null,
			}),
			mpc: notSupported,
			rawErc4337: notSupported,
			safe: notSupported,
		},
		addressResolution: {
			ref: {
				explanation: 'Rainbow supports sending funds to ENS names using onchain data.',
				url: [
					{
						label: 'Browser extension looking up a recipient name',
						url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/hooks/send/useSendState.ts#L48-L50',
					},
					{
						label: 'Browser extension uses the Ethereum RPC to look up ENS names',
						url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/hooks/useEnsAddress.ts#L21',
					},
					{
						label: 'Mobile app looking up a recipient name',
						url: 'https://github.com/rainbow-me/rainbow/blob/b7da6becc0229396f53a5d4c838ac0cb1a0812a3/src/features/transfer/screens/SendSheet.tsx#L389',
					},
					{
						label: 'Mobile app uses the Ethereum RPC to look up ENS names',
						url: 'https://github.com/rainbow-me/rainbow/blob/b7da6becc0229396f53a5d4c838ac0cb1a0812a3/src/handlers/web3.ts#L468-L469',
					},
				],
			},
			chainSpecificAddressing: {
				erc7828: notSupportedWithRef({
					ref: [
						{
							explanation: "Rainbow doesn't support ERC-7828 names.",
							file: 'public/references/wallets/rainbow/screenshots/2026-10-04-rainbow-browser-erc7828-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7828 name',
						},
						{
							file: 'public/references/wallets/rainbow/screenshots/2026-10-04-rainbow-mobile-erc7828-unresolved.png',
							label: 'Mobile app fails to resolve an ERC-7828 name',
						},
					],
				}),
				erc7831: notSupportedWithRef({
					ref: [
						{
							explanation: "Rainbow doesn't support ERC-7831 names.",
							file: 'public/references/wallets/rainbow/screenshots/2026-10-04-rainbow-browser-erc7831-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7831 name',
						},
						{
							file: 'public/references/wallets/rainbow/screenshots/2026-10-04-rainbow-mobile-erc7831-unresolved.png',
							label: 'Mobile app fails to resolve an ERC-7831 name',
						},
					],
				}),
			},
			nonChainSpecificEnsResolution: supported<AddressResolutionData>({
				medium: 'CHAIN_CLIENT',
			}),
		},
		chainAbstraction: {
			[Variant.BROWSER]: {
				bridging: {
					builtInBridging: supported({
						ref: [
							{
								explanation:
									'Rainbow has a built-in cross-chain bridge/swap feature. On the amount-entry screen only a gas estimate is shown by default, and "Hold to Bridge" is available there. Tapping "Review" (a single action) reveals the itemized breakdown: destination network, minimum received, the "Included Rainbow Fee", and max slippage as separate line items. The UI does not, however, explain the trust assumptions or risks of bridging across chains (no warning about external bridge providers, L2 risk, or possible loss of funds), and the Rainbow support documentation likewise omits these.',
								lastRetrieved: '2026-06-26',
								url: 'https://rainbow.me/support/app/bridge-and-swap-tokens',
							},
							{
								explanation:
									'The Rainbow browser extension "Review & Bridge" panel, reached by clicking "Review" (one action) on a USDC cross-chain bridge, itemizes the fee breakdown. It lists the minimum received, the bridging provider (Relay), and an "Included Rainbow fee" shown as a token amount (0.000586 USDC), alongside the estimated network fee.',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-03-chain-abstraction-browser-bridge-review.png',
								label:
									'Rainbow browser extension bridge Review panel itemizing the "Included Rainbow fee" (0.000586 USDC) alongside the network fee',
								lastRetrieved: '2026-07-03',
							},
							{
								explanation:
									'Clicking the info icon on the "Included Rainbow fee" line in the browser extension bridge Review surfaces a "Rainbow Fee" note stating "Rainbow takes a 0.25% fee from bridges."',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-03-chain-abstraction-browser-bridge-rainbow-fee.png',
								label:
									'Rainbow browser extension "Rainbow Fee" note disclosing the bridge fee as 0.25%',
								lastRetrieved: '2026-07-03',
							},
							{
								explanation:
									'The Rainbow browser extension "Review & Bridge" panel for a 1 USDC bridge lists the minimum received, the bridging provider (Relay), and an "Included Rainbow fee" of 0.0025 USDC.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-26-chain-abstraction-browser.png',
								label: 'Rainbow browser extension bridge Review panel for a 1 USDC bridge',
								lastRetrieved: '2026-06-26',
							},
						],
						feesLargerThan1bps: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: true,
								[FeeType.WALLET_FEE]: true,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
									WalletServiceFeeDisplayUnit.PERCENTAGE,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: null,
							},
						},
						risksExplained: 'NOT_IN_UI',
					}),
					suggestedBridging: notSupportedWithRef({
						ref: {
							explanation:
								'Rainbow browser extension app Send screen: attempting to send 200 USDC on Base to Vitalik.eth (1 USDC held there, but more held on another chain) shows an "Insufficient Funds" block, with no prompt to bridge the shortfall from the other chain.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-26-chain-abstraction-insufficient-funds-browser.png',
							label:
								'Rainbow browser extension app screenshot of the Send screen showing an Insufficient Funds block',
							lastRetrieved: '2026-06-26',
						},
					}),
				},
				crossChainBalances: {
					ref: [
						{
							explanation:
								'Rainbow displays a single portfolio total summing the account value across all supported chains. It lists per-chain token balances as separate line items (e.g. ETH held on mainnet and on an L2 each appear as their own row with a chain badge). It does not, however, sum a single token across chains into one combined balance: the same asset on multiple chains is shown as multiple rows rather than a single total.',
							lastRetrieved: '2026-06-26',
							url: 'https://rainbow.me/support/app/supported-networks',
						},
						{
							explanation:
								'Sum of all token values shown. No per-network sum, or sum of all tokens across multiple chains.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-26-chain-abstraction-browser-extension-view.png',
							label:
								'Rainbow browser extension app screenshot of the home screen showing token balances',
							lastRetrieved: '2026-06-26',
						},
					],
					ether: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
					globalAccountValue: featureSupported,
					perChainAccountValue: notSupported,
					usdc: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
				},
			},
			[Variant.MOBILE]: {
				bridging: {
					builtInBridging: supported({
						ref: [
							{
								explanation:
									'Rainbow has a built-in cross-chain bridge/swap feature. On the amount-entry screen only a gas estimate is shown by default, and "Hold to Bridge" is available there. Tapping "Review" (a single action) reveals the itemized breakdown: destination network, minimum received, the "Included Rainbow Fee", and max slippage as separate line items. The UI does not, however, explain the trust assumptions or risks of bridging across chains (no warning about external bridge providers, L2 risk, or possible loss of funds), and the Rainbow support documentation likewise omits these.',
								lastRetrieved: '2026-06-17',
								url: 'https://rainbow.me/support/app/bridge-and-swap-tokens',
							},
							{
								explanation:
									'Rainbow mobile app bridge amount-entry screen: by default only a gas estimate is shown (labeled "Free", roughly 0.0001 ETH), with the "Included Rainbow Fee" and slippage not visible. "Hold to Bridge" is available here, so a user can confirm without ever seeing the itemized fee.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-17-chain-abstraction-bridge-input-gas-only.jpg',
								label:
									'Rainbow mobile app screenshot of the bridge amount-entry screen showing only a gas estimate',
								lastRetrieved: '2026-06-17',
							},
							{
								explanation:
									'Rainbow mobile app bridge "Review" screen, reached by tapping "Review" (one action). Fees are itemized as separate line items: destination network, minimum received, the "Included Rainbow Fee", and max slippage. The "Included Rainbow Fee" is shown as a token amount (e.g. 0.00125 USDC). There is no warning explaining bridge trust assumptions or cross-chain risk.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-17-chain-abstraction-bridge-review-fees.jpg',
								label:
									'Rainbow mobile app screenshot of the bridge Review screen with itemized fees',
								lastRetrieved: '2026-06-17',
							},
							{
								explanation:
									'On mobile, a tap on the "Included Rainbow Fee" line of the bridge Review screen (a second tap, after Review) is required to reveal the fee as a percentage: "Included Rainbow Fee 0.25%".',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-04-chain-abstraction-mobile-bridge-percentage-fee.png',
								label:
									'Rainbow iOS bridge Review showing the Included Rainbow Fee as 0.25% after tapping the fee line',
								lastRetrieved: '2026-07-04',
							},
						],
						feesLargerThan1bps: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: true,
								[FeeType.WALLET_FEE]: true,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
									WalletServiceFeeDisplayUnit.PERCENTAGE,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: null,
							},
						},
						risksExplained: 'NOT_IN_UI',
					}),
					// Sending more of a token on one chain than is held there, while
					// holding enough of it on another chain, just yields an "Insufficient
					// Funds" block rather than a prompt to bridge the shortfall
					// (USDC send on Polygon).
					suggestedBridging: notSupportedWithRef({
						ref: {
							explanation:
								'Rainbow mobile app Send screen: attempting to send 1 USDC on Polygon (0.50 USDC held there, but more held on another chain) shows an "Insufficient Funds" block, with no prompt to bridge the shortfall from the other chain.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-17-chain-abstraction-send-insufficient-funds.jpg',
							label:
								'Rainbow mobile app screenshot of the Send screen showing an Insufficient Funds block',
							lastRetrieved: '2026-06-17',
						},
					}),
				},
				crossChainBalances: {
					ref: [
						{
							explanation:
								'Rainbow displays a single portfolio total summing the account value across all supported chains. It lists per-chain token balances as separate line items (e.g. ETH held on mainnet and on an L2 each appear as their own row with a chain badge). It does not, however, sum a single token across chains into one combined balance: the same asset on multiple chains is shown as multiple rows rather than a single total.',
							lastRetrieved: '2026-06-17',
							url: 'https://rainbow.me/support/app/supported-networks',
						},
						{
							explanation:
								'Rainbow mobile app home screen: a single account-value total at the top, with ETH and WETH each appearing as separate per-chain rows (mainnet and an L2, distinguished by chain badges) rather than a single summed-per-token balance.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-17-chain-abstraction-portfolio-per-chain-balances.jpg',
							label:
								'Rainbow mobile app screenshot of the home screen showing per-chain token balances',
							lastRetrieved: '2026-06-17',
						},
					],
					ether: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
					globalAccountValue: featureSupported,
					perChainAccountValue: featureSupported,
					usdc: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
				},
			},
		},
		chainConfigurability: {
			[Variant.BROWSER]: notSupportedWithRef({
				ref: {
					explanation:
						"The extension lets you set a custom RPC, but sends its traffic through Rainbow's servers unless the node runs on the same computer at port 8545.",
					url: [
						{
							label: 'Browser extension lets you add a custom RPC to a network',
							url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/pages/settings/customChain/AddRpcForm.tsx#L41-L51',
						},
						{
							label:
								"Browser extension routes custom RPCs through Rainbow's servers except for a few local addresses",
							url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/core/providers/proxy.ts#L21-L38',
						},
						{
							label:
								'Browser extension can only reach the computer it runs on and a fixed list of servers run by Rainbow and other companies',
							url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/static/allowlist.json#L2-L27',
						},
						{
							label:
								'Browser extension tells the browser to block any server not on its allowed list, including a node on your home network',
							url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/webpack.config.js#L30-L33',
						},
					],
				},
			}),
			[Variant.MOBILE]: notSupportedWithRef({
				ref: {
					explanation: 'The mobile app has no custom RPC setting.',
					label: "Mobile app only uses Rainbow's default RPC outside developer mode",
					url: 'https://github.com/rainbow-me/rainbow/blob/b7da6becc0229396f53a5d4c838ac0cb1a0812a3/src/handlers/web3.ts#L137-L156',
				},
			}),
		},
		ecosystem: {
			// Delegation is never offered at EOA creation or import; it is applied lazily,
			// bundled into the first operation (e.g. a swap) that benefits from it.
			delegation: {
				duringEOACreation: 'NO',
				duringEOAImport: 'NO',
				duringFirst7702Operation: supported({
					type: 'DELEGATION_BUNDLED_WITH_OTHER_OPERATIONS',
					// The bundled swap/send is shown with its normal transaction details; the
					// delegation is carried alongside rather than replacing the operation UI.
					nonDelegationTransactionDetailsIdenticalToNormalFlow: true,
				}),
				fee: {
					// No evidence Rainbow lets the user pay the delegation gas with a token on
					// another chain.
					crossChainGas: notSupported,
					// Sponsored: prepared managed calls set `fees.payer: 'sponsor'`
					// (src/features/delegation/calls.ts) and are submitted via Rainbow's own relay
					// (relayService.ts, RAINBOW_RELAY_*). Sponsorship is gated on delegation —
					// `predictSponsoredCallsExecution` requires `canUseDelegatedExecution` — and
					// limited to sponsorship-eligible chains and the sponsor wallet's balance.
					walletSponsored: featureSupported,
				},
			},
			frameTransactions: notSupportedWithRef({ ref: refTodo }),
		},
		integration: {
			browser: {
				ref: [
					{
						explanation: 'Rainbow supports EIP-1193 and EIP-2700.',
						url: [
							{
								label: 'Provider class in the Rainbow provider library',
								url: 'https://github.com/rainbow-me/provider/blob/dfceaa7fb049cc486de43fc7af1bf68b458d39b9/src/RainbowProvider.ts#L12-L117',
							},
							{
								label: 'Provider events emitted by the extension',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/inpage/index.ts#L40-L61',
							},
						],
					},
					{
						explanation: 'Rainbow supports EIP-6963.',
						label: 'EIP-6963 provider announcement in the extension source code',
						url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/inpage/index.ts#L65-L80',
					},
				],
				'1193': featureSupported,
				'2700': featureSupported,
				'6963': featureSupported,
			},
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: [
					{
						explanation: 'Rainbow uses the GPL-3.0 license for its source code',
						label: 'Rainbow License File',
						url: 'https://github.com/rainbow-me/rainbow/blob/c26561eefb4251146db71e5b39f6f0b7233fa647/LICENSE#not-line-specific',
					},
				],
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			// Source: Rainbow team responses via Walletbeat questionnaire
			ref: [
				{
					explanation: 'Rainbow fee revenue data is publicly available on DeFiLlama.',
					url: 'https://defillama.com/protocol/fees/rainbow',
				},
				{
					explanation: 'Rainbow investor information is publicly available.',
					url: 'https://investors.rainbow.me/',
				},
				{
					explanation:
						'Rainbow raised an $18M Series A led by Seven Seven Six, following a $1.5M seed round.',
					url: 'https://techcrunch.com/2022/02/15/web3-mobile-wallet-startup-rainbow-raises-18m-series-a-from-alexis-ohanians-fund/',
				},
				{
					explanation:
						'Rainbow token has ~180 million tokens circulating of 1 billion total supply (~18% float) as of April 2026.',
					url: 'https://www.coingecko.com/en/coins/rainbow-3',
				},
				{
					explanation:
						'Rainbow sold RNBW tokens to the public on CoinList (11–18 December 2025): 30 million tokens (3% of supply) at $0.10, followed by an open Uniswap continuous auction at the 5 February 2026 TGE.',
					url: 'https://coinlist.co/rainbow',
				},
			],
			revenueBreakdownIsPublic: true,
			strategies: {
				donations: false, // Rainbow's public investor page enumerates its funding sources; it does not solicit user donations
				ecosystemGrants: false, // Rainbow's public investor page enumerates its funding sources; no ecosystem/foundation grants are listed
				governanceTokenLowFloat: true, // ~180M circulating of 1B total supply (~18% float) per CoinGecko as of 2026 04 24
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: true, // Questionnaire: fees on perpetual futures and prediction markets are not explicitly displayed
				publicOffering: true, // Public RNBW sale on CoinList (Dec 2025, 3% of supply at $0.10) plus a public Uniswap continuous auction at the Feb 2026 TGE
				selfFunded: false, // VC-backed ($19.5M across seed + Series A) and token-funded, not developer self-funded
				transparentConvenienceFees: true, // Questionnaire: swap review sheet shows fees
				ventureCapital: true, // $18M Series A led by Seven Seven Six, $1.5M seed including Y Combinator
			},
		},
		multiAddress: featureSupported,
		privacy: {
			analytics: {
				crashReports: supported<WalletAnalytics>({
					ref: [
						{
							explanation:
								'Both Rainbow clients integrate Sentry for crash and error reporting. In the mobile app, `initSentry` runs in all production builds (disabled only for dev/test sessions).',
							url: 'https://github.com/rainbow-me/rainbow/blob/903d96e1075054ede51a721f5430b09c530fedf9/src/logger/sentry.ts#not-line-specific',
						},
						{
							explanation:
								'The in-app Analytics toggle (Settings > Privacy) only disables usage analytics via `analytics.disable()`. It does not stop Sentry crash reporting.',
							url: 'https://github.com/rainbow-me/rainbow/blob/bcaa23256cdab40bea73a5bf89a232d8f13f9ac0/src/screens/SettingsSheet/components/PrivacySection.tsx#not-line-specific',
						},
						{
							explanation:
								'In the browser extension, `initializeSentry` runs in all non-dev builds and is not gated by the analytics opt-out, so the user cannot disable crash reporting.',
							url: 'https://github.com/rainbow-me/browser-extension/blob/566dbc30d057e007a6f05ca2694cc600683e4ae8/src/core/sentry/index.ts#not-line-specific',
						},
						{
							explanation:
								'The in-app Privacy settings state that when the Analytics toggle is disabled, "only essential crash diagnostics are collected". Hence, crash reporting **cannot** be turned off by the user.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-08-privacy-analytics-settings.png',
							label: 'Rainbow mobile app privacy settings',
						},
					],
					entity: sentry,
					// Sentry crash reporting runs in all production builds of both clients and is
					// not gated by the in-app analytics opt-out, so users cannot disable it.
					policy: CollectionPolicy.ALWAYS,
				}),
				usage: supported<WalletAnalytics>({
					ref: [
						{
							explanation:
								'The mobile app collects product usage analytics via RudderStack. Analytics are active by default and become disabled only when the `doNotTrack` device flag is set.',
							url: 'https://github.com/rainbow-me/rainbow/blob/fa6b1e08a12d964cc82f61ff657ec586dd5086e5/src/analytics/index.ts#not-line-specific',
						},
						{
							explanation:
								'The browser extension also collects usage analytics via RudderStack, enabled by default (gated by the `analyticsDisabled` setting).',
							url: 'https://github.com/rainbow-me/browser-extension/blob/b5da91cd683f1b9cdd2eb4a43b3b8314986cf1af/src/analytics/index.ts#not-line-specific',
						},
						{
							explanation:
								'Usage analytics can be disabled by the user via the in-app Analytics toggle (Settings > Privacy), which calls `analytics.disable()` and sets `doNotTrack`.',
							url: 'https://github.com/rainbow-me/rainbow/blob/bcaa23256cdab40bea73a5bf89a232d8f13f9ac0/src/screens/SettingsSheet/components/PrivacySection.tsx#not-line-specific',
						},
						{
							explanation:
								'The in-app Privacy settings describe the Analytics toggle as "allowing analytics of usage data", confirming it governs usage analytics collection.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-08-privacy-analytics-settings.png',
							label: 'Rainbow mobile app privacy settings',
						},
					],
					// Usage analytics is collected by Rainbow, implemented via the RudderStack
					// SDK. The data plane host is configured through a build-time environment
					// variable, so whether events also reach RudderStack as an external recipient
					// cannot be verified from the public source; collection is attributed to
					// Rainbow, the recipient we can confirm.
					entity: rainbowEntity,
					policy: CollectionPolicy.BY_DEFAULT,
				}),
			},
			appIsolation: {
				[Variant.BROWSER]: {
					// The connection flow only lets the user pick from existing
					// accounts; there is no option to create a fresh address for the app
					// being connected.
					createInAppConnectionFlow: notSupportedWithRef({
						ref: {
							explanation:
								'The Rainbow browser extension connection dialog only offers a "Switch Wallets" picker over existing accounts. It provides no option to create a new address as part of connecting to an app.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-18-app-isolation-connect-wallet-picker.png',
							label:
								'Rainbow browser extension connect dialog showing only an existing-wallet picker, no create option',
							lastRetrieved: '2026-06-18',
						},
					}),
					// The Walletbeat test page wallet_connect call returns an error
					// ("wallet may not support ERC-7846"), so Rainbow does not implement
					// the ERC-7846 privacy-preserving connection RPC.
					erc7846WalletConnect: notSupportedWithRef({
						ref: {
							explanation:
								'Calling wallet_connect (ERC-7846) from the Walletbeat test page against the Rainbow browser extension returns an error ("wallet may not support ERC-7846 / Request failed"), so Rainbow does not support the ERC-7846 privacy-preserving connection RPC.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-18-app-isolation-wallet-connect-unsupported.png',
							label:
								'Walletbeat test page showing Rainbow wallet_connect (ERC-7846) returning an error',
							lastRetrieved: '2026-06-18',
						},
					}),
					// On connect, Rainbow shows a single-account picker ("Switch
					// Wallets") that defaults to the currently active account, and
					// `eth_accounts` then returns only that one account. Switching the
					// active account in the wallet and reconnecting defaults the picker
					// to the new active account, confirming ACTIVE_ACCOUNT_ONLY.
					ethAccounts: supported<WithRef<ExposedAccountSet>>({
						ref: [
							{
								explanation:
									'Rainbow browser extension connection dialog: the "Wallet" field is a single-select "Switch Wallets" picker that defaults to the currently active account. Connecting exposes only that one account. When tested against the Walletbeat test page, eth_accounts returned exactly the single selected account.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-18-app-isolation-eth-accounts-single.png',
								label:
									'Walletbeat test page showing Rainbow eth_accounts returning a single account',
								lastRetrieved: '2026-06-18',
							},
							{
								explanation:
									'Rainbow browser extension connection dialog with the wallet picker expanded: it is a single-select list of existing accounts ("Switch Wallets"), pre-highlighting the currently active account, with no option to expose more than one account.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-18-app-isolation-connect-wallet-picker.png',
								label:
									'Rainbow browser extension connect dialog with the single-select wallet picker expanded',
								lastRetrieved: '2026-06-18',
							},
						],
						defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
					}),
					// Reconnecting to a previously-connected app does not restore the
					// address used before: with a different account set active, the
					// connect dialog defaults to the active account, not the one the app
					// was last connected with.
					useAppSpecificLastConnectedAddresses: notSupportedWithRef({
						ref: {
							explanation:
								'When reconnecting to the same app after disconnecting and switching the active account in the wallet, the connection dialog defaults to the now-active account rather than the previously-connected one. Rainbow does not remember the per-app last-connected address.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-18-app-isolation-connect-defaults-to-active-account.png',
							label:
								'Rainbow browser extension reconnect dialog defaulting to the active account, not the previously-connected one',
							lastRetrieved: '2026-06-18',
						},
					}),
				},
				[Variant.MOBILE]: {
					// The mobile connection sheet's account picker does surface an
					// "+ Add" button that can create a new wallet, but creating one exits
					// the connection flow back to the home screen instead of connecting
					// the app to the newly-created account. So a fresh address cannot be
					// created as part of the connection flow itself; the connection can
					// only be completed by selecting an existing account.
					createInAppConnectionFlow: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The Rainbow mobile connection sheet exposes a single "Wallet" picker (alongside a network picker) with Cancel/Connect actions. Expanding the picker reveals the account list with an "+ Add" button.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-connect-sheet.png',
								label:
									'Rainbow mobile app connection sheet with the wallet picker and Connect action',
								lastRetrieved: '2026-06-19',
							},
							{
								explanation:
									'The expanded account picker inside the connection sheet does include an "+ Add" button that can create a new wallet. However, creating one leaves the connection flow and returns to the wallet home screen. A fresh address cannot be created and used as part of the app connection flow. The connection can only be completed by selecting an existing account.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-connect-sheet-add-account.jpg',
								label:
									'Rainbow mobile connection sheet account picker expanded, showing the "+ Add" option among existing accounts',
								lastRetrieved: '2026-06-19',
							},
						],
					}),
					// The Walletbeat test page wallet_connect call (run in Rainbow's
					// in-app browser) returns an error, so mobile does not implement the
					// ERC-7846 privacy-preserving connection RPC either.
					erc7846WalletConnect: notSupportedWithRef({
						ref: {
							explanation:
								'Calling wallet_connect (ERC-7846) from the Walletbeat test page inside the Rainbow mobile app in-app browser returns an error ("wallet may not support ERC-7846 / Request failed"), so Rainbow mobile does not support the ERC-7846 privacy-preserving connection RPC.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-wallet-connect-unsupported.png',
							label:
								'Walletbeat test page in the Rainbow mobile in-app browser showing wallet_connect (ERC-7846) returning an error',
							lastRetrieved: '2026-06-19',
						},
					}),
					// Mobile exposes only a single account and live-tracks the active
					// account: the connection sheet defaults to the currently active
					// wallet, eth_accounts returns just that one account, and switching
					// the active account in-wallet pushes the new account to the
					// already-connected site without reconnecting. (This differs from the
					// browser extension, which stays pinned to the originally-connected
					// account until the user disconnects.)
					ethAccounts: supported<WithRef<ExposedAccountSet>>({
						ref: [
							{
								explanation:
									'Rainbow mobile in-app browser on the Walletbeat test page: with one account active, eth_accounts returns exactly that single account, never the full account list.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-eth-accounts-single.png',
								label:
									'Walletbeat test page in the Rainbow mobile in-app browser showing eth_accounts returning a single account',
								lastRetrieved: '2026-06-19',
							},
							{
								explanation:
									'Rainbow mobile connection sheet: a single "Wallet" picker that defaults to the currently active account ("Test"), so the account exposed to the app is whichever account is active in the wallet.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-connect-sheet.png',
								label:
									'Rainbow mobile connection sheet with the wallet picker defaulting to the active account',
								lastRetrieved: '2026-06-19',
							},
							{
								explanation:
									'Rainbow mobile after switching the active account in-wallet (from "Test" to "Test 2"): the already-connected test page\'s "Connected as" indicator updates on its own to the newly-active account, without reconnecting.',
								file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-eth-accounts-after-account-switch.png',
								label:
									"Walletbeat test page in the Rainbow mobile in-app browser, connected account following the wallet's active account switch",
								lastRetrieved: '2026-06-19',
							},
						],
						defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
					}),
					// Reconnecting to a previously-connected app does not restore the
					// address used before: the connection sheet defaults to the currently
					// active account, not the one the app was last connected with.
					useAppSpecificLastConnectedAddresses: notSupportedWithRef({
						ref: {
							explanation:
								'When reconnecting to the same app after disconnecting and switching the active account in the wallet, the connection sheet defaults to the now-active account rather than the previously-connected one. Rainbow mobile does not remember the per-app last-connected address.',
							file: 'public/references/wallets/rainbow/screenshots/2026-06-19-app-isolation-mobile-connect-sheet.png',
							label:
								'Rainbow mobile connection sheet defaulting to the active account rather than a remembered per-app address',
							lastRetrieved: '2026-06-19',
						},
					}),
				},
			},
			dataCollection: {
				[UserFlow.INSTALL]: {
					collected: [],
				},
				[UserFlow.APP_CONNECTION]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: { gapMs: 0, kind: 'ipTime', strength: 1800000 },
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.MAKE_TRANSACTION]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.NATIVE_SWAP]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.SWAP_QUOTE,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_USDC]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_ETHER]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.cloudinary,
							byEntity: cloudinary,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.STATIC_ASSETS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.ONBOARDING_NEW]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
					publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
				},
				[UserFlow.ONBOARDING_IMPORT]: {
					collected: [
						{
							ref: dataLeakReferences.rainbow,
							byEntity: rainbowEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.rudderstack,
							byEntity: rudderstack,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.cloudinary,
							byEntity: cloudinary,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.STATIC_ASSETS],
							role: EntityRole.OPERATOR,
						},
					],
					publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
				},
			},
			defaultL1Rpc: null,
			privacyPolicy: 'https://rainbow.me/privacy',
			transactionPrivacy: {
				defaultFungibleTokenTransferMode: 'PUBLIC',
				[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
				[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
				[PrivateTransferTechnology.PRIVACY_POOLS]: notSupported,
				[PrivateTransferTechnology.RAILGUN]: notSupported,
			},
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				// Rainbow prompts about backups, but never on a schedule, so none of these
				// prompts is a drill. The three surfaces that look like one:
				// the seed quiz runs only from onboarding or when the user opens it in
				// settings; the extension's backup reminder recurs, but only for a wallet
				// that is not backed up yet, and it asks the user to make a backup rather
				// than to prove they still hold one; and mobile's "Authentication Needed"
				// screen is a keychain integrity check that fires when the device
				// identifier changes (reinstall or new phone), not a test of the user's
				// recovery material.
				drills: notSupportedWithRef({
					ref: [
						{
							explanation:
								"The extension's seed phrase quiz records where it was started from, and the only two options are onboarding and the settings menu. Nothing schedules it, so the wallet never asks a user to re-verify a phrase they have already confirmed.",
							lastRetrieved: '2026-07-29',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/analytics/event.ts#L1177-L1192',
						},
						{
							explanation:
								'The extension only reminds the user to back up while a wallet has no backup yet, and it asks the user to make one rather than to show they still hold it. Nothing puts the reminder on a schedule, and it stops once the wallet is backed up.',
							lastRetrieved: '2026-07-29',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/popup/hooks/useWalletBackups.ts#L49-L68',
						},
						{
							explanation:
								'Dismissing that reminder hides it for the moment, but the dismissal is not saved, so the reminder comes back the next time the extension is opened.',
							lastRetrieved: '2026-07-29',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/state/walletBackups/index.ts#L8-L19',
						},
						{
							explanation:
								'On mobile, the closest thing to a periodic check compares a stored device identifier against the current one and only interrupts the user when it has changed, which happens on a reinstall or a new phone. It verifies that the keychain still holds matching private keys rather than asking the user to produce their recovery phrase.',
							lastRetrieved: '2026-07-29',
							url: 'https://github.com/rainbow-me/rainbow/blob/84494d81757fb9e745ee592b067bb617a9f2074b/src/features/backup/backup.ts#L698-L712',
						},
					],
				}),
				// Source: Rainbow team responses via Walletbeat questionnaire
				// Rainbow supports cloud backup (iCloud/Google Drive) but not guardian-based recovery.
				guardianRecovery: supported({
					ref: {
						explanation:
							'Rainbow encrypts the seed phrase with a user-chosen password and stores the encrypted backup in iCloud (iOS) or Google Drive (Android).',
						url: 'https://rainbow.me/support/app/restore-from-a-backup',
					},
					minimumGuardianPolicy: {
						type: GuardianPolicyType.SECRET_SPLIT_ACROSS_GUARDIANS,
						descriptionMarkdown:
							'Rainbow encrypts the seed phrase with the user wallet password and stores it in iCloud or Google Drive. Recovery requires the backup password and access to either cloud provider.',
						optionalGuardians: [
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'iCloud account',
								entity: apple,
							},
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'Google Drive account',
								entity: alphabet,
							},
						],
						optionalGuardiansMinimumConfigurable: 1,
						optionalGuardiansMinimumNeededForRecovery: 1,
						requiredGuardians: [
							{
								type: GuardianType.WALLET_PASSWORD,
							},
						],
						secretReconstitution: 'CLIENT_SIDE',
					},
				}),
			},
			bugBountyProgram: notSupported,
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: {
							explanation: 'The extension is unlocked with a password.',
							label: 'Extension unlock screen source code',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/popup/pages/unlock/index.tsx#not-line-specific',
						},
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
							[BasicUnlockMechanism.PASSWORD]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.BIOMETRIC]: notSupported,
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
					},
					duressMode: notSupported,
				},
				[Variant.MOBILE]: {
					basicUnlock: {
						ref: [
							{
								explanation:
									'Opening the mobile app requires the phone to authenticate the user first.',
								label: 'App unlock check in the mobile app source code',
								url: 'https://github.com/rainbow-me/rainbow/blob/e3df13be2e139357770c4dd20573fc96836bd1ee/src/features/local-auth/isAuthenticated.ts#L16-L33',
							},
							{
								explanation:
									'That authentication is Face ID or Touch ID on iOS and fingerprint or face unlock on Android, with the phone passcode accepted in their place.',
								label: 'Biometric unlock settings in the mobile app source code',
								url: 'https://github.com/rainbow-me/rainbow/blob/e3df13be2e139357770c4dd20573fc96836bd1ee/src/features/local-auth/keychain.ts#L399-L414',
							},
							{
								explanation: 'On an Android phone with no screen lock set, the app asks for a PIN.',
								label: 'PIN screen in the mobile app source code',
								url: 'https://github.com/rainbow-me/rainbow/blob/e3df13be2e139357770c4dd20573fc96836bd1ee/src/features/local-auth/pinAuthentication.ts#L116-L123',
							},
						],
						mechanisms: {
							[BasicUnlockMechanism.PIN]: supported({
								type: BasicUnlockMechanismSupport.OPTIONAL,
							}),
							[BasicUnlockMechanism.PASSWORD]: notSupported,
							[BasicUnlockMechanism.BIOMETRIC]: supported({
								type: BasicUnlockMechanismSupport.OPTIONAL,
							}),
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
					},
					duressMode: notSupported,
				},
			},
			hardwareWalletSupport: {
				[Variant.BROWSER]: {
					ref: [
						{
							explanation:
								'Rainbow documents connecting Ledger and Trezor devices to the extension.',
							label: 'Connecting a hardware wallet to the Rainbow extension',
							lastRetrieved: '2026-09-03',
							url: 'https://rainbow.me/support/extension/connect-your-hardware-wallet',
						},
						{
							explanation: 'The extension signs with Ledger devices over WebHID.',
							label: 'Extension opening the Ledger device over WebHID to sign',
							url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/handlers/ledger.ts#L12-L55',
						},
						{
							explanation:
								'The extension connects to Trezor devices over WebUSB, through Trezor Connect.',
							url: [
								{
									label: 'Trezor Connect transports the extension configures',
									url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/App.tsx#L53-L61',
								},
								{
									label: 'Trezor Connect used by the extension to sign',
									url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/popup/handlers/trezor.ts#L13-L75',
								},
								{
									label: 'WebUSB permission page the extension ships for Trezor Connect',
									url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/static/vendor/trezor-usb-permissions.js#L58-L67',
								},
							],
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webHID],
						}),
						[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
					},
				},
				[Variant.MOBILE]: {
					ref: [
						{
							explanation:
								'Rainbow documents connecting Ledger devices to the mobile app over Bluetooth.',
							label: 'Adding a wallet from Ledger to the Rainbow mobile app',
							lastRetrieved: '2026-09-03',
							url: 'https://rainbow.me/support/app/add-a-wallet-from-ledger-to-rainbow',
						},
						{
							explanation: 'The mobile app signs with Ledger devices over Bluetooth Low Energy.',
							label: 'Mobile app opening the Ledger device over Bluetooth to sign',
							url: 'https://github.com/rainbow-me/rainbow/blob/c838187d2d993c0ecff1281923fb8da705cf589d/src/features/hardware-wallet/utils/ledger.ts#L1-L48',
						},
						{
							explanation: 'The mobile app does not connect to Trezor devices.',
							url: [
								{
									label: 'Mobile app source code calling Trezor unsupported',
									url: 'https://github.com/rainbow-me/rainbow/blob/c838187d2d993c0ecff1281923fb8da705cf589d/src/analytics/userProperties.ts#L28-L29',
								},
								{
									label: 'Account types the mobile app supports',
									url: 'https://github.com/rainbow-me/rainbow/blob/c838187d2d993c0ecff1281923fb8da705cf589d/src/helpers/walletTypes.ts#L1-L7',
								},
								{
									label: 'Hardware wallet libraries in the mobile app dependencies',
									url: 'https://github.com/rainbow-me/rainbow/blob/c838187d2d993c0ecff1281923fb8da705cf589d/package.json#L194-L195',
								},
							],
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.bluetooth],
						}),
					},
				},
			},
			keysHandling: {
				ref: {
					explanation:
						"The browser extension and the mobile app both generate the recovery phrase on the user's device.",
					url: [
						{
							label: 'Browser extension recovery-phrase generation',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L149',
						},
						{
							label: 'Mobile app recovery-phrase generation',
							url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/model/wallet.ts#L656',
						},
					],
				},
				keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
				multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
			},

			lightClient: {
				ethereumL1: notSupported,
			},
			passkeyVerification: notSupported,
			postQuantumAccount: null,
			postQuantumRiskWarnings: null,
			publicSecurityAudits: [],
			// Mobile only. The leak fields come from the app's network traffic,
			// captured through a local proxy to see which service performs each
			// lookup.
			scamAlerts: {
				[Variant.BROWSER]: {
					contractTransactionWarning: supported<WithRef<ContractTransactionWarning>>({
						ref: [
							{
								explanation:
									'Rainbow checks transactions for scams using Blockaid. Every request is compared against a database of known scams and malicious contracts, and Rainbow shows a warning when a request is flagged.',
								lastRetrieved: '2026-07-28',
								url: 'https://www.blockaid.io/blog/rainbow-wallet-mobile-app-and-browser-extension-powered-by-blockaid',
							},
							{
								explanation:
									'Before you can confirm a transaction or signature, the extension sends it to its own servers to be simulated and scanned. That request includes the account address, the contract being interacted with, the transaction data, and the URL of the page that requested it. The servers return a risk verdict, a human-readable description, and the simulated balance changes.',
								lastRetrieved: '2026-07-28',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/graphql/queries/metadata.graphql#L149-L205',
							},
							{
								explanation:
									'The extension asks its own server for a scan verdict on every transaction and signature request, and the scan result also carries contract metadata such as whether its source code is verified and when it was created.',
								lastRetrieved: '2026-07-28',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/popup/pages/messages/SendTransaction/SendTransactionsInfo.tsx#L206-L281',
							},
						],
						contractRegistry: true,
						leaksContractAddress: true,
						leaksUserAddress: true,
						leaksUserIp: true,
						previousContractInteractionWarning: false,
						recentContractWarning: false,
					}),
					scamUrlWarning: supported<ScamUrlWarning>({
						ref: [
							{
								explanation:
									"When a website asks to connect, the extension checks that site's reputation against its own servers. The check carries the page's URL and a short name for the app. The wallet address is not part of it.",
								lastRetrieved: '2026-07-28',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/graphql/queries/metadata.graphql#L106-L120',
							},
							{
								explanation:
									'The extension does not reduce a site to its domain before sending this check. The full page URL from the browser tab, including path and query string, is sent both for the connect-time reputation check and as the domain parameter on every later transaction/signature scan.',
								lastRetrieved: '2026-07-28',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/resources/metadata/dapp.ts#L48-L65',
							},
							{
								explanation:
									'If the check flags the site as a scam, the extension shows the app\'s host in red with a shield-warning badge next to it. It also adds a card titled "This app is likely malicious," telling the user that signing could cost them their assets.',
								lastRetrieved: '2026-07-28',
								url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/popup/pages/messages/RequestAccounts/RequestAccountsInfo.tsx#L20-L69',
							},
						],
						leaksUserAddress: false,
						leaksUserIp: true,
						leaksVisitedUrl: 'FULL_URL',
					}),
					sendTransactionWarning: notSupported,
					unlimitedApprovalWarning: notSupportedWithRef({
						ref: {
							explanation:
								'The extension shows that an approval is unlimited, but does not warn about it.',
							lastRetrieved: '2026-07-28',
							url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/popup/pages/messages/Simulation.tsx#L111-L213',
						},
					}),
				},
				[Variant.MOBILE]: {
					contractTransactionWarning: supported<WithRef<ContractTransactionWarning>>({
						ref: [
							{
								explanation:
									'Rainbow checks transactions for scams using Blockaid. Every request is compared against a database of known scams and malicious contracts, and Rainbow shows a warning when a request is flagged.',
								lastRetrieved: '2026-07-26',
								url: 'https://www.blockaid.io/blog/rainbow-wallet-mobile-app-and-browser-extension-powered-by-blockaid',
							},
							{
								explanation:
									'Before you can confirm a transaction, Rainbow sends it to its own servers to be simulated and scanned. That request includes your account address, the contract you are interacting with, the transaction data, and the website that requested it. The servers return a risk verdict and a link to the full scan report.',
								lastRetrieved: '2026-07-26',
								url: 'https://github.com/rainbow-me/rainbow/blob/a37815f49d1a08fa3eab1be820691c8a57a44e27/src/graphql/queries/metadata.graphql#L168',
							},
							{
								explanation:
									"Rainbow doesn't warn you about a contract if it was deployed recently or if you've never interacted with it before.",
								file: 'public/references/wallets/rainbow/screenshots/2026-07-18-scam-alerts-recent-deploy-contract-no-warning.png',
								label:
									"Rainbow mobile transaction request for Walletbeat's test contract with no risk warning.",
								lastRetrieved: '2026-07-18',
							},
							{
								explanation:
									'When a request does come back flagged, Rainbow heads the sheet "Suspicious Transaction" in red and tells you that signing could result in losing access to everything in your wallet.',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-26-scam-alerts-suspicious-transaction-warning.png',
								label:
									'Rainbow mobile signature request from a flagged app, showing a "Suspicious Transaction" warning above an unlimited USDC approval.',
								lastRetrieved: '2026-07-26',
							},
						],
						contractRegistry: true,
						leaksContractAddress: true,
						leaksUserAddress: true,
						leaksUserIp: true,
						previousContractInteractionWarning: false,
						recentContractWarning: false,
					}),
					scamUrlWarning: supported<ScamUrlWarning>({
						ref: [
							{
								explanation:
									"When a website asks to connect, Rainbow checks that site's reputation against its own servers. The check carries the site's address and a short name for it. Your wallet address is not part of it.",
								lastRetrieved: '2026-07-26',
								url: 'https://github.com/rainbow-me/rainbow/blob/a37815f49d1a08fa3eab1be820691c8a57a44e27/src/graphql/queries/metadata.graphql#L98',
							},
							{
								explanation:
									"Rainbow's own browser reduces a site to its domain before that check is sent, both when a site asks to connect and when it makes any later request. The individual pages you visit on the site are not disclosed.",
								lastRetrieved: '2026-07-26',
								url: 'https://github.com/rainbow-me/rainbow/blob/a37815f49d1a08fa3eab1be820691c8a57a44e27/src/features/dapp-browser/services/handleProviderRequest.ts#L116-L139',
							},
							{
								explanation:
									'If that check flags the site as a scam, Rainbow shows the site\'s address in red with a warning symbol, and adds an alert titled "This app is likely malicious" telling you that signing could cost you your assets. The same connection screen is used for WalletConnect and for sites opened in Rainbow\'s built-in browser.',
								lastRetrieved: '2026-07-26',
								url: 'https://github.com/rainbow-me/rainbow/blob/a37815f49d1a08fa3eab1be820691c8a57a44e27/src/screens/WalletConnectApprovalSheet.tsx#L181',
							},
							{
								explanation:
									'Connecting to an app that Rainbow flags shows this warning in practice. The app\'s address appears in red beside a warning symbol, above an alert reading "This app is likely malicious".',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-26-scam-alerts-malicious-dapp-connect-warning.png',
								label:
									'Rainbow mobile connection screen for a flagged app, showing its address in red and an alert reading "This app is likely malicious".',
								lastRetrieved: '2026-07-26',
							},
						],
						leaksUserAddress: false,
						leaksUserIp: true,
						leaksVisitedUrl: 'DOMAIN_ONLY',
					}),
					// Look-alike recipients were tested by sending to one address, then
					// to a second sharing its first four and last four characters, so
					// that the two are indistinguishable wherever an address appears
					// truncated. The second send drew no warning.
					sendTransactionWarning: notSupportedWithRef({
						ref: [
							{
								explanation:
									'Rainbow does not warn you about who you are sending funds to, even when the request comes from an app it has already flagged as malicious. Asked to send funds to the burn address by such an app, Rainbow showed an ordinary transfer sheet, moments after warning about that same app at the connection screen.',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-26-scam-alerts-flagged-app-send-no-warning.png',
								label:
									'Rainbow mobile transaction request from a flagged app, sending 0.0001 ETH to the burn address with no warning shown.',
								lastRetrieved: '2026-07-26',
							},
							{
								explanation:
									'Rainbow does not flag look-alike addresses, the kind used in address poisoning scams. Sending to an address matching the first four and last four characters of an earlier recipient drew no warning. The screen notes a recipient you have not sent to before, but states it plainly rather than cautioning you, and offers to save the address as a contact.',
								file: 'public/references/wallets/rainbow/screenshots/2026-07-26-scam-alerts-lookalike-recipient-no-warning.png',
								label:
									'Rainbow mobile send screen for an address resembling an earlier recipient, showing a plain "First time send" note and no warning.',
								lastRetrieved: '2026-07-26',
							},
						],
					}),
					unlimitedApprovalWarning: notSupportedWithRef({
						ref: {
							explanation:
								'Rainbow shows you that an approval is unlimited, but does not warn you about it. It warns when the request itself is assessed as malicious, such as a permit granting an allowance to a known bad address. An unlimited approval that is not otherwise flagged is presented plainly as "Approve Unlimited USDC", with no cautionary color, icon, or wording. The size of the allowance is never itself the trigger.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-18-scam-alerts-unlimited-approval-neutral-label.png',
							label:
								'Rainbow mobile approval request showing "Approve Unlimited USDC" in ordinary styling, with no risk warning',
							lastRetrieved: '2026-07-18',
						},
					}),
				},
			},
			securityBestPractices: {
				browser: {
					ref: [
						{
							explanation:
								'The browser extension encrypts its keychain "vault" with a user-chosen password using `@metamask/browser-passworder` (PBKDF2, 600k iterations) before persisting it. The decrypted keychains live in memory only while unlocked.',
							url: 'https://github.com/rainbow-me/browser-extension/blob/132521f80261f1c4473c33965ee27976d8506630/src/core/keychain/KeychainManager.ts#not-line-specific',
						},
						{
							explanation:
								"When creating a new browser-extension wallet, Rainbow generates a BIP-39 recovery phrase on the user's device using `@scure/bip39`, at the library's default 128-bit entropy (12 words). `@scure/bip39` draws that entropy from `@noble/hashes`, whose `randomBytes` calls the browser-provided `crypto.getRandomValues` and throws rather than returning bytes if no secure provider is available. The extension pins `@scure/bip39` 1.6.0, which requires `@noble/hashes` `~1.8.0`, resolved to 1.8.0 by its lockfile.",
							lastRetrieved: '2026-08-02',
							url: [
								{
									label: 'Recovery-phrase generation',
									url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L149',
								},
								{
									label: '`@scure/bip39` import',
									url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/keychain/keychainTypes/hdKeychain.ts#L4-L5',
								},
								{
									label: '`@scure/bip39` 1.6.0 dependency pin',
									url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/package.json#L122',
								},
								{
									label: '`@noble/hashes` 1.8.0 lockfile resolution',
									url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/yarn.lock#L4136-L4139',
								},
							],
						},
					],
					browserExtensionHardening: parseBrowserExtensionManifest(rainbowRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: {
					ref: [
						{
							explanation:
								'The mobile app stores the seed phrase in `react-native-keychain`, gated by biometrics or device passcode (iOS `USER_PRESENCE`, Android `BIOMETRY_CURRENT_SET_OR_DEVICE_PASSCODE`) wrapped by an RSA key held in OS keystore. The secret cannot be extracted by other software.',
							url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/features/local-auth/keychain.ts#not-line-specific',
						},
						{
							explanation:
								"When creating a new mobile wallet, Rainbow generates a BIP-39 recovery phrase on the user's device using `bip39` 3.0.2, at the library's default 128-bit entropy (12 words). `bip39` draws entropy from `randombytes` 2.1.0, which the React Native bundler resolves to its browser build under the default `react-native, browser, main` field precedence. That build calls `global.crypto.getRandomValues` and refuses to produce bytes if no secure provider is present. Rainbow installs that provider by importing `react-native-get-random-values` 1.5.0 from the app shim loaded at startup. The provider returns bytes from Java `SecureRandom` on Android and `SecRandomCopyBytes` on iOS, throwing if the iOS call fails.",
							lastRetrieved: '2026-08-02',
							url: [
								{
									label: 'Recovery-phrase generation',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/model/wallet.ts#L656',
								},
								{
									label: '`bip39` import',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/src/model/wallet.ts#L11',
								},
								{
									label: '`bip39` 3.0.2 dependency pin',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/package.json#L241',
								},
								{
									label: '`randombytes` 2.1.0 lockfile resolution',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/yarn.lock#L21931-L21933',
								},
								{
									label: '`react-native-get-random-values` 1.5.0 dependency pin',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/package.json#L319',
								},
								{
									label: 'App shim imports the random-values polyfill',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/shim.js#L1',
								},
								{
									label: 'App entry point loads the shim',
									url: 'https://github.com/rainbow-me/rainbow/blob/8be7a792ef6258197a95ff275181cb2dc94e73da/index.js#L31',
								},
							],
						},
					],
					keyStorageMechanism: KeyStorageMechanism.HARDWARE_SECURITY_MODULE,
					mobileAppHardening: parseMobileManifestJson(rainbowAndroidParsed, rainbowIosParsed),
					secureRng: SecureRngSource.OS_CSPRNG,
				},
			},
			transactionLegibility: {
				ref: refTodo,
				erc4361: notSupportedWithRef({
					ref: [
						{
							file: 'public/references/wallets/rainbow/screenshots/2026-07-24-browser-siwe.png',
							label: 'Rainbow browser extension not supporting SIWE',
						},
					],
				}),
				erc7730: supported({
					ref: [
						{
							explanation:
								'Rainbow does not decode a USDC approval. It only shows the simulated approval amount, without the spender.',
							file: 'public/references/wallets/rainbow/screenshots/2026-09-23-rainbow-erc7730-usdc-approval.png',
							label: 'Rainbow transaction request for a USDC approval',
						},
						{
							explanation:
								'Rainbow does not decode an Aave supply. It only shows the simulated amount sent.',
							file: 'public/references/wallets/rainbow/screenshots/2026-09-23-rainbow-erc7730-aave-supply.png',
							label: 'Rainbow transaction request for an Aave supply',
						},
						{
							explanation:
								'Rainbow does not decode the Aave supply nested within a Safe{Wallet} transaction. The simulation shows no changes detected.',
							file: 'public/references/wallets/rainbow/screenshots/2026-09-23-rainbow-erc7730-safe-aave-supply.png',
							label: 'Rainbow transaction request for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'Rainbow does not decode the inner calls of a Safe{Wallet} MultiSend batching a USDC approval and Aave supply. The simulation shows no changes detected.',
							file: 'public/references/wallets/rainbow/screenshots/2026-09-23-rainbow-erc7730-safe-batch-approve-supply.png',
							label: 'Rainbow transaction request for a Safe{Wallet} batched approve and supply',
						},
						{
							explanation:
								'Rainbow does not decode a batched USDC approval and Aave supply from an EOA. It only shows the simulated amounts sent and approved.',
							file: 'public/references/wallets/rainbow/screenshots/2026-09-23-rainbow-erc7730-batch-approve-supply.png',
							label: 'Rainbow batch request for a batched approve and supply',
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						decoded: DataDisplayOptions.NOT_IN_UI,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						decoded: DataDisplayOptions.NOT_IN_UI,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
						decoded: DataDisplayOptions.NOT_IN_UI,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						{
							decoded: DataDisplayOptions.NOT_IN_UI,
						},
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
						decoded: DataDisplayOptions.NOT_IN_UI,
					},
				}),
				erc8213: supported({
					ref: refTodo,
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.NOT_IN_UI,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
					messageSigningLegibility: {
						[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.SHOWN_BY_DEFAULT,
						[MessageSigningDetails.DOMAIN_HASH]: DataDisplayOptions.NOT_IN_UI,
						[MessageSigningDetails.MESSAGE_HASH]: DataDisplayOptions.NOT_IN_UI,
						[MessageSigningDetails.EIP712_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
				}),
				transactionDetailsDisplay: {
					chain: DataDisplayOptions.SHOWN_BY_DEFAULT,
					from: DataDisplayOptions.SHOWN_BY_DEFAULT,
					gas: DataDisplayOptions.SHOWN_BY_DEFAULT,
					nonce: DataDisplayOptions.NOT_IN_UI,
					to: DataDisplayOptions.SHOWN_BY_DEFAULT,
					value: DataDisplayOptions.SHOWN_BY_DEFAULT,
				},
				transactionSimulations: supported({
					[BasicBenchmarkTransactions.ERC_20_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_721_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						{
							transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
						},
					[BasicBenchmarkTransactions.ETH_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[SimulationBenchmarkTransactions.FAILED_TRANSACTION]: {
						failure: 'DETECTED' as const,
					},
					[SimulationBenchmarkTransactions.NONDETERMINISTIC_TRANSACTION]: {
						nondeterminism: 'STATIC_SINGLE_OUTCOME' as const,
					},
				}),
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				ref: [
					{
						explanation:
							'Rainbow "Review & Swap" screen for a 1 USDC to ETH swap, showing the swap amounts and fees before confirming with "Swap USDC to ETH".',
						file: 'public/references/wallets/rainbow/screenshots/2026-09-08-rainbow-swap-review.png',
						label: 'Rainbow "Review & Swap" screen for a 1 USDC to ETH swap',
						lastRetrieved: '2026-09-08',
					},
					{
						explanation:
							'The onchain Approval event emitted for the swap shows value = 1000000, exactly 1 USDC, matching the swap amount.',
						file: 'public/references/wallets/rainbow/screenshots/2026-09-08-rainbow-approve-exact-amount-event.png',
						label:
							'Decoded Approval event log showing a value of 1000000 (exactly 1 USDC) for the swap',
						lastRetrieved: '2026-09-08',
					},
				],
				approvalsManagement: notSupported,
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
			},
			transactionSubmission: {
				l1: {
					ref: {
						explanation:
							"Rainbow's browser extension sends custom RPC traffic through its own servers unless the node runs on the same computer at port 8545, and the mobile app has no custom RPC setting.",
						url: [
							{
								label:
									"Browser extension routes custom RPCs through Rainbow's servers except for a few local addresses",
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/core/providers/proxy.ts#L21-L38',
							},
							{
								label:
									'Browser extension swaps the custom RPC you set for a Rainbow server address',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/core/viem/clientRpc.ts#L11-L33',
							},
							{
								label:
									"Browser extension connects through Rainbow's servers instead of directly to your custom RPC",
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/core/viem/clientToProvider.ts#L20-L22',
							},
							{
								label:
									'Browser extension can only reach the computer it runs on and a fixed list of servers run by Rainbow and other companies',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/static/allowlist.json#L2-L27',
							},
							{
								label:
									'Browser extension tells the browser to block any server not on its allowed list, including a node on your home network',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/webpack.config.js#L30-L33',
							},
							{
								label: "Mobile app only uses Rainbow's default RPC outside developer mode",
								url: 'https://github.com/rainbow-me/rainbow/blob/b7da6becc0229396f53a5d4c838ac0cb1a0812a3/src/handlers/web3.ts#L137-L156',
							},
						],
					},
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: notSupported,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					[TransactionSubmissionL2Type.opStack]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					ref: {
						explanation:
							"Arbitrum and OP Stack transactions only go to the network's sequencer. The app has no way to submit them via Ethereum.",
						url: [
							{
								label: "Browser extension sends transactions through the network's RPC",
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/src/entries/background/procedures/popup/wallet/sendTransaction.ts#L12-L15',
							},
							{
								label: "Mobile app sends transactions through the network's RPC",
								url: 'https://github.com/rainbow-me/rainbow/blob/b7da6becc0229396f53a5d4c838ac0cb1a0812a3/src/model/wallet.ts#L159-L181',
							},
						],
					},
				},
			},
		},
		transparency: {
			operationFees: {
				// Source: testing in the Rainbow iOS app (2026-07-03).
				// Corrects an earlier questionnaire-sourced NONE: the default swap
				// screen already shows a network fee (so shownByDefault is AGGREGATED, not
				// NONE), and tapping "Review" (one action) reveals a comprehensive
				// breakdown including an itemized "Included Rainbow Fee" line, shown as
				// a token amount (ETH); tapping that fee line (mobile) or its info icon
				// (browser) reveals the rate as a percentage (0.85%), so the unit set
				// is {TOKEN_AMOUNT, PERCENTAGE}.
				builtInErc20Swap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'By default the Rainbow built-in swap screen shows the exchange rate and a single network-fee estimate (e.g. "$0.07"), but does not itemize the Rainbow service fee.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-builtin-swap-default.png',
							label:
								'Rainbow iOS built-in swap screen showing a network-fee estimate by default, with the Rainbow service fee not itemized',
							lastRetrieved: '2026-07-03',
						},
						{
							explanation:
								'Tapping "Review" (a single action) reveals an itemized breakdown: network, minimum received, the "Included Rainbow Fee" shown as a token amount (0.00000262 ETH), max slippage, and the estimated network fee.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-builtin-swap-review.png',
							label:
								'Rainbow iOS built-in swap Review panel itemizing the "Included Rainbow Fee" (in ETH) alongside network fee, minimum received, and max slippage',
							lastRetrieved: '2026-07-03',
						},
						{
							explanation:
								'On mobile, a tap on the "Included Rainbow Fee" line of the swap Review screen (a second tap, after Review) is required to reveal the fee as a percentage: "Included Rainbow Fee 0.85%".',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-04-operation-fees-mobile-swap-percentage-fee.png',
							label:
								'Rainbow iOS swap Review showing the Included Rainbow Fee as 0.85% after tapping the fee line',
							lastRetrieved: '2026-07-04',
						},
						{
							explanation:
								'On the browser extension, clicking the info icon on the swap Rainbow fee surfaces a "Rainbow Fee" note: "Rainbow takes a 0.85% fee from swaps."',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-04-operation-fees-browser-swap-percentage-fee.png',
							label:
								'Rainbow browser extension "Rainbow Fee" note disclosing the swap fee as 0.85%',
							lastRetrieved: '2026-07-04',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: true,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								WalletServiceFeeDisplayUnit.PERCENTAGE,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
				// Source: testing in the Rainbow iOS app (2026-07-03).
				// For all three flows below, the transaction screen shows a single
				// aggregate "Estimated fee" figure by default, and one tap on the gas
				// control opens a sheet itemizing base fee / miner tip / max
				// transaction fee. None of these flows carry a Rainbow platform fee,
				// so WALLET_FEE is false.
				erc20L1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'By default the USDC (ERC-20) L1 send screen shows only a single aggregate "Estimated fee" figure with no itemized breakdown.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-erc20-l1-send-screen.png',
							label:
								'Rainbow iOS USDC (ERC-20) send screen showing a single aggregate "Estimated fee" figure by default, with no itemized breakdown',
							lastRetrieved: '2026-07-03',
						},
						{
							explanation:
								'One tap on the gas control opens this sheet itemizing current base fee, max base fee, miner tip, and max transaction fee. No wallet platform fee applies to a plain ERC-20 transfer, so this network-fee breakdown is the complete breakdown. The same sheet is reachable from every transaction type tested.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-gas-options-breakdown.png',
							label:
								'Rainbow iOS gas-fee options sheet (one tap from the transaction screen) itemizing current base fee, max base fee, miner tip, and max transaction fee',
							lastRetrieved: '2026-07-03',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
				ethL1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'By default the ETH L1 send screen shows only a single aggregate "Estimated fee" figure with no itemized breakdown. The fee shown by default is therefore aggregated.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-eth-l1-send-screen.png',
							label:
								'Rainbow iOS ETH send screen showing a single aggregate "Estimated fee" figure by default, with no itemized breakdown',
							lastRetrieved: '2026-07-03',
						},
						{
							explanation:
								'One tap on the gas control opens this sheet itemizing current base fee, max base fee, miner tip, and max transaction fee. No wallet platform fee applies to a plain ETH transfer, so this network-fee breakdown is the complete breakdown. The same sheet is reachable from every transaction type tested.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-gas-options-breakdown.png',
							label:
								'Rainbow iOS gas-fee options sheet (one tap from the transaction screen) itemizing current base fee, max base fee, miner tip, and max transaction fee',
							lastRetrieved: '2026-07-03',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
				uniswapUSDCToEtherSwap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'For a USDC-to-ETH swap initiated through the Uniswap frontend (app.uniswap.org), the Rainbow approval popup shows a single aggregate "Estimated fee" by default, alongside the simulated result. The Uniswap protocol fee is reflected in the simulated receive amount, not itemized separately.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-uniswap-swap.png',
							label:
								'Rainbow iOS transaction approval for a USDC-to-ETH swap initiated on app.uniswap.org, with transaction details expanded. The fee is the single aggregate "Estimated fee".',
							lastRetrieved: '2026-07-03',
						},
						{
							explanation:
								'One tap on the gas control opens this sheet itemizing current base fee, max base fee, miner tip, and max transaction fee. This is a swap through an external app, so no Rainbow platform fee applies. The same sheet is reachable from every transaction type tested.',
							file: 'public/references/wallets/rainbow/screenshots/2026-07-03-operation-fees-gas-options-breakdown.png',
							label:
								'Rainbow iOS gas-fee options sheet (one tap from the transaction screen) itemizing current base fee, max base fee, miner tip, and max transaction fee',
							lastRetrieved: '2026-07-03',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: notSupported,
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							explanation:
								'The browser extension CI runs `yarn install --immutable` and a dedicated `yarn check-lockfile` step, failing the build if yarn.lock is out of sync.',
							url: 'https://github.com/rainbow-me/browser-extension/blob/e600feb293b94aa16f7bb54aef9fa58f00c1422e/.github/workflows/build.yml#not-line-specific',
						},
						{
							explanation:
								'The mobile wallet Android release build installs dependencies with `yarn install --immutable`, which fails if yarn.lock would change.',
							url: 'https://github.com/rainbow-me/rainbow/blob/d79896d683cfa0ef8a8a6133057c4060acdbe63c/.github/workflows/android-play-store.yml#not-line-specific',
						},
						{
							explanation:
								'The mobile wallet iOS release build installs dependencies with `yarn install --immutable`, which fails if yarn.lock would change.',
							url: 'https://github.com/rainbow-me/rainbow/blob/4782c0a9010ea5783761144fb46ef0b55f4cc572/.github/actions/ios-build/action.yaml#not-line-specific',
						},
					],
				}),
				dependencySandboxing: {
					[Variant.BROWSER]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The production release builds the extension with the standard build, which does not sandbox code libraries.',
								label: 'Chrome release build step',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/.github/workflows/publish-prod-chrome.yml#L31-L32',
							},
							{
								explanation:
									'The standard build uses LavaMoat only while the extension is being built, which protects the build machine but not users. The separate step that would sandbox libraries inside the extension is not part of the release.',
								label: 'Extension build scripts',
								url: 'https://github.com/rainbow-me/browser-extension/blob/62ea10cc0e98cf05eab68b6dafc8d392183f87dc/package.json#L17-L22',
							},
						],
					}),
					[Variant.MOBILE]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The mobile app uses LavaMoat only to control which libraries may run scripts when they are installed. It does not sandbox libraries while the app runs.',
								label: 'LavaMoat install script settings',
								url: 'https://github.com/rainbow-me/rainbow/blob/1753c733bf204c0046b9f16b6e43b594e78f2c81/package.json#L469-L490',
							},
						],
					}),
				},
				dependencyVulnerabilityScanning: supported({
					ref: [
						{
							explanation:
								'The browser extension runs `yarn audit:ci` (audit-ci) as a CI step, failing the build on vulnerable dependencies.',
							url: 'https://github.com/rainbow-me/browser-extension/blob/e600feb293b94aa16f7bb54aef9fa58f00c1422e/.github/workflows/build.yml#not-line-specific',
						},
						{
							explanation:
								'The mobile wallet runs `yarn audit-ci` as a CI step, failing the build on vulnerable dependencies.',
							url: 'https://github.com/rainbow-me/rainbow/blob/c203ae4e9cb48627310f37ebbab05dbb43211286/.github/workflows/unit-test.yml#not-line-specific',
						},
					],
				}),
				hasPublicChangelog: {
					[Variant.BROWSER]: supported({
						ref: {
							explanation: 'Rainbow publishes browser extension release notes via GitHub Releases.',
							url: 'https://github.com/rainbow-me/browser-extension/releases',
						},
					}),
					[Variant.MOBILE]: supported({
						ref: {
							explanation: 'Rainbow publishes mobile wallet release notes via GitHub Releases.',
							url: 'https://github.com/rainbow-me/rainbow/releases',
						},
					}),
				},
				hermeticBuilds: notSupportedWithRef({
					ref: [
						{
							explanation:
								'The browser extension build job checks out an external repository (`rainbow-me/browser-extension-env`) and reruns `yarn setup` (which runs `yarn install` and `yarn ds:install`) during the build. This means build inputs are fetched from the network rather than from a pre-fetched, integrity-verified input set.',
							url: 'https://github.com/rainbow-me/browser-extension/blob/e600feb293b94aa16f7bb54aef9fa58f00c1422e/.github/workflows/build.yml#not-line-specific',
						},
						{
							explanation:
								'The mobile wallet Android release build runs `yarn install --immutable && yarn setup` and resolves Gradle dependencies while assembling the release, fetching build inputs from the network.',
							url: 'https://github.com/rainbow-me/rainbow/blob/d79896d683cfa0ef8a8a6133057c4060acdbe63c/.github/workflows/android-play-store.yml#not-line-specific',
						},
						{
							explanation:
								'The mobile wallet iOS build runs `yarn install --immutable && yarn setup` and `fastlane match`, which fetches signing certificates from a remote git repository during the build, fetching build inputs from the network.',
							url: 'https://github.com/rainbow-me/rainbow/blob/4782c0a9010ea5783761144fb46ef0b55f4cc572/.github/actions/ios-build/action.yaml#not-line-specific',
						},
					],
				}),
				repositoryChangeControls: null,
				// Rainbow publishes no reproducible-build tooling, documentation, or
				// verification process, and its release builds are not hermetic (they fetch
				// inputs from the network during the build), so an independent party cannot
				// rebuild the released artifacts and confirm a bit-for-bit match.
				reproducibleBuilds: notSupported,
			},
		},
		// EIP-5792 is supported by the browser extension only, and only for accounts with an EIP-7702 delegation.
		walletCall: {
			[Variant.BROWSER]: supported({
				ref: [
					{
						explanation:
							'The extension can execute EIP-5792 multicall transactions only if the account has been upgraded with EIP-7702.',
						label: 'Batching support in the extension source code',
						url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/entries/background/handlers/handleProviderRequest.ts#L429-L484',
					},
					{
						explanation:
							'Multicall transactions are atomic: they will either execute all transactions in the batch or revert.',
						label: 'Batch execution in the extension source code',
						url: 'https://github.com/rainbow-me/browser-extension/blob/5caa9e2aaef2e28367d2e5c06f0b95db98e40451/src/core/sendCalls/executeSendCallsBatch.ts#L23-L58',
					},
				],
				atomicMultiTransactions: featureSupported,
			}),
			[Variant.MOBILE]: notSupportedWithRef({
				ref: [
					{
						explanation:
							'Asking the wallet to send a bundle of transactions from the Walletbeat test page in the Rainbow in-app browser returns an error saying the method is not supported.',
						file: 'public/references/wallets/rainbow/screenshots/2026-08-20-wallet-call-mobile-batch-unsupported.png',
						label: 'Walletbeat test page in the Rainbow in-app browser',
						lastRetrieved: '2026-08-20',
					},
					{
						explanation: 'The mobile app has no EIP-5792 Wallet Call API code in its source.',
						label: 'Rainbow mobile app source code',
						url: 'https://github.com/rainbow-me/rainbow/blob/bb6110b846ca6955125d490c0eb1f0812fccadf7/src/features/dapp-browser/services/handleProviderRequest.ts#L350-L362',
					},
				],
			}),
		},
	},
	variants: {
		[Variant.MOBILE]: true,
		[Variant.BROWSER]: true,
	},
}
