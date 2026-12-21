import { mattmatt } from '@/data/contributors/0xmattmatt'
import { minimalsm } from '@/data/contributors/minimalsm'
import { ren2140 } from '@/data/contributors/ren2140'
import { flashbots } from '@/data/entities/flashbots'
import { github } from '@/data/entities/github'
import { trailOfBits } from '@/data/entities/trail-of-bits'
import { uniswapLabs } from '@/data/entities/uniswap-labs'
import type { SoftwareWallet } from '@/data/software-wallets'
import { AccountType } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { ExposedAccountsBehavior } from '@/schema/features/privacy/app-isolation'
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
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
} from '@/schema/features/security/bug-bounty-program'
import {
	BasicUnlockMechanism,
	BasicUnlockMechanismSupport,
} from '@/schema/features/security/duress-resistance'
import {
	KeyGenerationLocation,
	MultiPartyKeyReconstruction,
} from '@/schema/features/security/keys-handling'
import type { ScamUrlWarning, SendTransactionWarning } from '@/schema/features/security/scam-alerts'
import {
	type SecurityAudit,
	SecurityFlawSeverity,
} from '@/schema/features/security/security-audits'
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
import { type ChainConfigurability } from '@/schema/features/self-sovereignty/chain-configurability'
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
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { type MustRef, type References, refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { parseMobileManifestJson } from '@/tools/manifest-collector/mobile-manifest-parser'
import { mdParagraph } from '@/types/content'
import { nonEmptySet } from '@/types/utils/non-empty'

import { uniswapCalibur } from '../wallet-contracts/uniswap-calibur'
import uniswapAndroidParsed from './manifests/uniswapWallet/android.parsed.json'
import uniswapIosParsed from './manifests/uniswapWallet/ios.parsed.json'
import uniswapRawExtManifest from './manifests/uniswapWallet/nnpmfplkfogfpmcngplhnbdnnilmcdcg.manifest.json'

const trailOfBitsAudits: SecurityAudit[] = [
	{
		ref: 'https://github.com/trailofbits/publications/blob/403930ed221a320151dad68b2ab2d66f27ba3036/reviews/2023-09-uniswap-wallet-securityreview.pdf#binary-file',
		auditDate: '2023-11-02',
		auditor: trailOfBits,
		codeSnapshot: {
			commit:
				'https://github.com/Uniswap/interface/commit/392a770fce5656119c0b20816b70321972796a07',
			date: '2023-09-25',
		},
		unpatchedFlaws: [
			{
				name: 'External applications can take and read screenshots of the Android client screen (TOB-UNIMOB2-12)',
				presentStatus: 'NOT_FIXED',
				severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
			},
			{
				name: 'Local biometric authentication is prone to bypasses (TOB-UNIMOB2-13)',
				presentStatus: 'NOT_FIXED',
				severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
			},
		],
		variantsScope: { [Variant.MOBILE]: true },
	},
	{
		ref: 'https://github.com/trailofbits/publications/blob/c9f97c0e83bde3d1e1dc7ccec0e9ac2260439f28/reviews/2024-02-uniswap-wallet-browserextension-securityreview.pdf#binary-file',
		auditDate: '2024-04-30',
		auditor: trailOfBits,
		codeSnapshot: {
			commit: 'https://github.com/Uniswap/universe/commit/5632372416423c9e755492c8f3ffd1f94b863d79',
			date: '2024-02-05',
		},
		unpatchedFlaws: [
			{
				name: 'Sidebar approval screen may be suddenly switched (TOB-UNIEXT-1)',
				presentStatus: 'NOT_FIXED',
				severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
			},
			{
				name: 'Data displayed for user confirmation may differ from actually signed data (TOB-UNIEXT-20)',
				presentStatus: 'NOT_FIXED',
				severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
			},
		],
		variantsScope: { [Variant.BROWSER]: true },
	},
]

const dataLeakReferences: Record<string, References> = {
	alphabet: [
		{
			explanation: 'The extension is installed from the Chrome Web Store.',
			url: 'https://chromewebstore.google.com/detail/uniswap-extension/nnpmfplkfogfpmcngplhnbdnnilmcdcg',
		},
	],
	flashbots: [
		{
			explanation:
				'Swaps on Ethereum mainnet are broadcast through Flashbots Protect, which receives the signed transaction and the account address, and is then polled for the transaction status.',
			url: ['https://rpc.flashbots.net/fast', 'https://protect.flashbots.net'],
		},
	],
	github: [
		{
			explanation:
				'Token icons are loaded from the Uniswap and Trust Wallet asset repositories on GitHub.',
			url: [
				'https://raw.githubusercontent.com/Uniswap/assets',
				'https://raw.githubusercontent.com/trustwallet/assets',
			],
		},
	],
	uniswapAnalytics: [
		{
			explanation:
				"Product analytics events are sent to Uniswap's Amplitude proxy with a persistent `device_id` and `session_id`, the screens and actions taken, and the domain of connected apps. When importing a wallet, the `Onboarding Completed` event lists every imported address.",
			url: 'https://metrics.extension.gateway.uniswap.org/v1/amplitude-proxy',
		},
		{
			explanation:
				"Feature flag and experiment events are sent to Uniswap's Statsig proxy with a persistent stable ID and the active account address.",
			url: 'https://gating.extension.gateway.uniswap.org/v1/statsig-proxy',
		},
	],
	uniswapLabs: [
		{
			explanation:
				"Portfolio, balance, transaction history, token price, and NFT lookups go through Uniswap's API gateway. Balance lookups for all the wallet's addresses are batched into a single request.",
			url: 'https://entry-gateway.backend-prod.api.uniswap.org/data.v1.DataApiService/GetWalletsBalances',
		},
		{
			explanation:
				"RPC calls, including `eth_sendRawTransaction` for sends and app transactions, go through Uniswap's RPC proxy.",
			url: 'https://entry-gateway.backend-prod.api.uniswap.org/rpc/1',
		},
		{
			explanation:
				'Swap quotes, swap transactions, and address compliance screening are requested from Uniswap services.',
			url: [
				'https://entry-gateway.backend-prod.api.uniswap.org/quote',
				'https://entry-gateway.backend-prod.api.uniswap.org/swap',
			],
		},
		{
			explanation:
				'When connecting to an app, the app URL is scanned for scams through a Blockaid proxy on the Uniswap API gateway.',
			url: 'https://entry-gateway.backend-prod.api.uniswap.org/infra/blockaid/v0/site/scan',
		},
	],
}

export const uniswapWallet: SoftwareWallet = {
	metadata: {
		id: 'uniswap-wallet',
		displayName: 'Uniswap Wallet',
		tableName: 'Uniswap',
		coinspectId: 'uniswap',
		contributors: [ren2140, minimalsm, mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-18',
		urls: {
			androidManifestXml:
				'https://raw.githubusercontent.com/Uniswap/interface/main/apps/mobile/android/app/src/main/AndroidManifest.xml',
			docs: ['https://docs.uniswap.org/'],
			extensions: [
				'https://chromewebstore.google.com/detail/uniswap-extension/nnpmfplkfogfpmcngplhnbdnnilmcdcg',
			],
			iosInfoPlist:
				'https://raw.githubusercontent.com/Uniswap/interface/main/apps/mobile/ios/Uniswap/Info.plist',
			repositories: ['https://github.com/Uniswap/interface'],
			socials: {
				discord: 'https://discord.com/invite/uniswap',
				farcaster: 'https://farcaster.xyz/uniswap',
				x: 'https://x.com/Uniswap',
			},
			websites: ['https://wallet.uniswap.org/'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eoa,
			eip7702: supported({
				ref: {
					explanation:
						'Uniswap smart wallet uses the Calibur implementation with EIP-7702 delegation across supported networks.',
					url: 'https://developers.uniswap.org/docs/protocols/smart-wallet/overview',
				},
				contract: uniswapCalibur,
			}),
			eoa: supported({
				ref: refTodo,
				canExportPrivateKey: false,
				canExportSeedPhrase: true,
				keyDerivation: {
					type: 'BIP32',
					canExportSeedPhrase: true,
					derivationPath: 'BIP44',
					seedPhrase: 'BIP39',
				},
			}),
			mpc: notSupported,
			rawErc4337: notSupported,
			safe: notSupported,
		},
		addressResolution: {
			ref: [
				{
					explanation:
						'Entering an ENS name like vitalik.eth in the Send flow resolves it to the corresponding address, regardless of the destination chain.',
					file: 'public/references/wallets/uniswap-wallet/screenshots/non-chain-specific-ens-resolution.png',
					label: 'Uniswap Wallet Send flow resolving vitalik.eth to an address',
				},
				{
					explanation:
						'`getOnChainEnsFetch()` builds an ethers `JsonRpcProvider` for Ethereum mainnet and performs every ENS lookup through `provider.resolveName`.',
					url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/uniswap/src/features/ens/api.ts#L84-L113',
				},
			],
			chainSpecificAddressing: {
				erc7828: notSupported,
				erc7831: notSupported,
			},
			nonChainSpecificEnsResolution: supported<AddressResolutionData>({
				medium: 'CHAIN_CLIENT',
			}),
		},
		chainAbstraction: {
			/** Chain bridging features. */
			bridging: {
				/** Does the wallet have a built-in bridging feature? */
				builtInBridging: supported({
					ref: refTodo,
					feesLargerThan1bps: {
						ref: [
							{
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-swap-info-default.png',
								label:
									'Uniswap Wallet swap review screen, collapsed, showing only aggregated network cost',
							},
							{
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-swap-info-comprehensive.png',
								label:
									'Uniswap Wallet swap review screen, expanded, showing rate, network cost, slippage, and route',
							},
						],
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
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupported,
			},
			crossChainBalances: {
				ref: {
					file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-tokens-aggregated.png',
					label: 'Uniswap Wallet Tokens tab, showing aggregated per-token balances across chains',
				},
				ether: supported({
					ref: {
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-eth-comprehensive.png',
						label: 'Uniswap Wallet Tokens tab, expanded, showing per-chain ETH balances',
					},
					crossChainSumView: featureSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				}),
				globalAccountValue: featureSupported,
				perChainAccountValue: notSupported,
				usdc: supported({
					ref: {
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-usdc-comprehensive.png',
						label: 'Uniswap Wallet Tokens tab, expanded, showing per-chain USDC balances',
					},
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				}),
			},
		},
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: {
				explanation:
					'The Settings screen has no network-management section, confirming the wallet does not let users add or configure chains or RPC endpoints.',
				file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-no-network-settings.png',
				label: 'Uniswap Wallet Settings screen, with no network management option',
			},
			customChainRpcEndpoint: notSupported,
			l1: notSupported,
			nonL1: notSupported,
		}),
		ecosystem: {
			delegation: {
				duringEOACreation: 'NO',
				duringEOAImport: 'NO',
				duringFirst7702Operation: supported({
					type: 'DELEGATION_BUNDLED_WITH_OTHER_OPERATIONS',
					nonDelegationTransactionDetailsIdenticalToNormalFlow: false,
				}),
				fee: {
					crossChainGas: featureSupported,
					walletSponsored: notSupported,
				},
			},
		},
		integration: {
			browser: {
				ref: refTodo,
				'1193': featureSupported,
				'2700': featureSupported,
				'6963': featureSupported,
			},
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: {
					explanation:
						'The Uniswap Wallet mobile app is explicitly licensed under GPL 3.0 or later. The browser extension directory in the same monorepo does not contain a `LICENSE` file. Development happens in a private repository and only production-ready code is published.',
					url: 'https://github.com/Uniswap/interface/blob/64ff3de5ac6c4840ca6b32947b3529aea49930cc/apps/mobile/LICENSE#not-line-specific',
				},
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'Uniswap Labs raised $165M in a Series B led by Polychain Capital in October 2022, with participation from a16z, Paradigm, SV Angel, and Variant, at a $1.66B valuation. Total funding across all rounds is approximately $176M.',
					url: 'https://techcrunch.com/2022/10/13/uniswap-labs-raises-165-million-in-new-funding/',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: true,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: false,
				transparentConvenienceFees: true,
				ventureCapital: true,
			},
		},
		multiAddress: featureSupported,
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			appIsolation: {
				createInAppConnectionFlow: notSupported,
				erc7846WalletConnect: notSupported,
				ethAccounts: supported({
					ref: refTodo,
					defaultBehavior: ExposedAccountsBehavior.APP_SPECIFIC_ACCOUNT,
				}),
				useAppSpecificLastConnectedAddresses: notSupported,
			},
			dataCollection: {
				[UserFlow.INSTALL]: {
					collected: [],
				},
				[UserFlow.APP_CONNECTION]: {
					collected: [
						{
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.SCAM_DETECTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.MAKE_TRANSACTION]: {
					collected: [
						{
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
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
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_ETHER]: {
					collected: [
						{
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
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
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_USDC]: {
					collected: [
						{
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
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
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.NATIVE_SWAP]: {
					collected: [
						{
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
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
								DataCollectionPurpose.SWAP_QUOTE,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.flashbots,
							byEntity: flashbots,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.github,
							byEntity: github,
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
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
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
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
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
							ref: dataLeakReferences.uniswapLabs,
							byEntity: uniswapLabs,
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
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.uniswapAnalytics,
							byEntity: uniswapLabs,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.github,
							byEntity: github,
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
			privacyPolicy:
				'https://support.uniswap.org/hc/en-us/articles/30934457771405-Uniswap-Labs-Privacy-Policy',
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
				drills: notSupported,
				guardianRecovery: notSupported,
			},
			bugBountyProgram: supported({
				ref: [
					{
						explanation:
							'Uniswap Labs runs a bug bounty program through Cantina. The wallet mobile app and browser extension are in scope, with rewards up to $50K for critical wallet vulnerabilities.',
						url: 'https://cantina.xyz/bounties/f9df94db-c7b1-434b-bb06-d1360abdd1be',
					},
				],
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: 'FULL_SCOPE' as const,
				dateStarted: '2024-11-26' as const,
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.CANTINA,
				rewards: supported({
					currency: 'USD',
					maximum: 50000,
					minimum: 0,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: [
							{
								explanation: 'The browser extension asks for a password to unlock.',
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-12-15-uniswap-wallet-browser-unlock-password.png',
								label: 'Uniswap Wallet browser extension unlock screen',
								lastRetrieved: '2026-12-15',
							},
							{
								explanation:
									'The extension unlock screen dispatches an Unlock auth action with the user-entered password, confirming password is a supported basic-unlock mechanism.',
								url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/extension/src/app/features/lockScreen/useUnlockWithPassword.ts#L1-L17',
							},
							{
								explanation:
									'`authenticateWithBiometricCredential()` calls `navigator.credentials.get()` (WebAuthn) with `userVerification`: "required" and uses the resulting credential to derive a CryptoKey that decrypts a stored copy of the user\'s password, i.e. biometric unlock is implemented and used to unlock the extension.',
								url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/extension/src/app/features/biometricUnlock/biometricAuthUtils.ts#L18-L50',
							},
						],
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
						ref: {
							explanation:
								'`tryLocalAuthenticate()` calls expo-local-authentication\'s `authenticateAsync()` with `biometricsSecurityLevel`: "strong" to unlock via the OS biometric prompt (Face ID / Touch ID / Android fingerprint), confirming biometric is the app\'s unlock mechanism.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/mobile/src/features/biometrics/biometrics-utils.ts#L34-L84',
						},
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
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
				ref: {
					explanation:
						'Uniswap Wallet only offers creating a new wallet or importing a recovery phrase, and can only store one recovery phrase at a time. It has no option to connect a hardware wallet.',
					file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-no-hw-import.png',
					label: 'Uniswap Wallet import flow without a hardware wallet option',
				},
				wallets: {},
			},
			keysHandling: {
				ref: [
					{
						explanation:
							"`generateAndStoreMnemonic()` on the browser extension calls ethers `Wallet.createRandom()` locally and stores the resulting mnemonic client-side, with no network call, confirming key generation happens entirely on the user's device for this wallet mode.",
						url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/wallet/Keyring/Keyring.web.ts#L274-L284',
					},
					{
						explanation:
							'`generateAndStoreMnemonic()` on mobile delegates to the `RNEthersRS` native module, whose Swift/Kotlin implementation (see below) shows the actual key generation is a local FFI call, not a network request.',
						url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/wallet/Keyring/Keyring.native.ts#L76-L78',
					},
					{
						explanation:
							'The iOS native module calls `generate_mnemonic()`, a local FFI call into a bundled Rust library whose source is not present in this repo. It stores the result directly in the iOS Keychain with `.accessibleWhenUnlockedThisDeviceOnly`. This confirms on-device generation and storage with no server round trip.',
						url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/mobile/ios/Uniswap/RNEthersRs/RNEthersRS.swift#L98-L119',
					},
				],
				keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
				multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
			},
			lightClient: {
				ethereumL1: notSupported,
			},
			passkeyVerification: notSupported,
			publicSecurityAudits: trailOfBitsAudits,
			scamAlerts: {
				contractTransactionWarning: supported({
					ref: [
						{
							explanation:
								'For every app transaction request, the wallet (shared by extension and mobile) builds a Blockaid scan request from the transaction and runs it before rendering the preview, then derives a risk level and readable sections from the scan result.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/components/dappRequests/DappTransactionScanningContent.tsx#L63-L84',
						},
						{
							explanation:
								'The Blockaid scan request contains the user account address (`account_address` and `data.from`), the target contract (`data.to`), calldata, value, and the app domain, with validation and simulation options enabled.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/dappRequests/utils/buildBlockaidScanTransactionRequest.ts#L17-L35',
						},
						{
							explanation:
								"Signature requests (`personal_sign`, `eth_signTypedData`) and `wallet_sendCalls` batches are scanned the same way through Blockaid's JSON-RPC scan endpoint, again including the account address and app domain.",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/dappRequests/utils/buildBlockaidScanJsonRpcRequest.ts#L18-L32',
						},
						{
							explanation:
								"The scan requests are sent as POST requests to Blockaid endpoints (`/v0/evm/transaction/scan`, `/v0/evm/json-rpc/scan`) through a fetch client whose base URL is Uniswap's Blockaid proxy, authenticated with the Uniswap API key.",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/uniswap/src/data/apiClients/blockaidApi/BlockaidApiClient.ts#L5-L14',
						},
						{
							explanation:
								"The risk level shown to the user is the highest of Blockaid's `result_type` verdict, its feature types, and its classification string (a Malicious verdict becomes Critical, and a Warning verdict stays Warning).",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/dappRequests/utils/blockaidUtils.ts#L230-L272',
						},
						{
							explanation:
								"The contract name displayed for the target address is looked up from Blockaid's simulation `address_details`, i.e. a remote contract registry.",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/dappRequests/utils/blockaidUtils.ts#L476-L493',
						},
						{
							explanation:
								'An app approve request to a contract the user has never interacted with only shows a generic "Contract interaction" label, with no warning about the contract being new or recently deployed.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-29-uniswap-contract-interaction-no-recent-warning.png',
							label: 'Uniswap Wallet transaction request with no recent-contract warning',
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
								"The `scanSite` function sends the app URL to Blockaid's `/v0/site/scan` endpoint (via Uniswap's proxy) and maps the result to Verified, Threat (`is_malicious`) or Unverified (unknown site or failed lookup).",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/api/src/clients/blockaid/createBlockaidApiClient.ts#L34-L66',
						},
						{
							explanation:
								'`useBlockaidVerification` queries `scanSite` on demand for the app URL (cached for five minutes), rather than downloading a blocklist, so every checked site is disclosed to the scanning service.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/dappRequests/hooks/useBlockaidVerification.ts#L19-L33',
						},
						{
							explanation:
								'In the extension, the `dappUrl` scanned is reduced to the origin of the requesting tab via `extractBaseUrl` (which returns `URL.origin`), so the path and query are not sent.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/extension/src/app/features/dappRequests/DappRequestQueueContext.tsx#L72',
						},
						{
							explanation: '`extractBaseUrl` returns the parsed URL origin (scheme and host).',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/utilities/src/format/urls.ts#L177-L179',
						},
						{
							explanation:
								'On mobile, WalletConnect requests are scanned using the app-supplied metadata URL and the Blockaid result is merged with WalletConnect Verify.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/mobile/src/components/Requests/RequestModal/WalletConnectRequestModalContent.tsx#L94-L96',
						},
					],
					leaksUserAddress: false,
					leaksUserIp: true,
					leaksVisitedUrl: 'DOMAIN_ONLY',
				}),
				sendTransactionWarning: supported<SendTransactionWarning>({
					ref: [
						{
							explanation:
								'Before a send, `RecipientSelectSpeedBumps` (used by both the extension and mobile Send flows) shows a new-address warning when the user has no prior Send transactions to that recipient and it is not one of their own accounts. It also shows separate warnings for smart contract, ERC-20 contract, view-only and self-send recipients.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/components/RecipientSearch/RecipientSelectSpeedBumps.tsx#L134-L153',
						},
						{
							explanation:
								"The prior-transaction check filters the wallet's locally stored transaction list for Send transactions to the recipient, with no network request.",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/transactions/hooks/useAllTransactionsBetweenAddresses.ts#L10-L23',
						},
						{
							explanation:
								'The smart contract recipient check calls `provider.getCode(recipient)` on the chain RPC provider.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/uniswap/src/features/address/useIsSmartContractAddress.tsx#L17-L38',
						},
						{
							explanation:
								'Sending to an address the user has not transacted with before shows a "New address" warning asking them to confirm the address before continuing.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-29-uniswap-new-recipient-warning.png',
							label: 'Uniswap Wallet "New address" warning in the Send flow',
						},
					],
					addressPoisoningDetection: false,
					leaksRecipient: true,
					leaksUserAddress: false,
					leaksUserIp: true,
					newRecipientWarning: true,
					userWhitelist: false,
				}),
				unlimitedApprovalWarning: notSupported,
			},
			securityBestPractices: {
				browser: {
					ref: [
						{
							explanation:
								"The extension derives the mnemonic-encryption key from the user's password via PBKDF2 (Web Crypto's `deriveKey`, 100,000 iterations, SHA-256), then encrypts the mnemonic with `AES-GCM`.",
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/packages/wallet/src/features/wallet/Keyring/crypto.ts#L100-L118',
						},
					],
					browserExtensionHardening: parseBrowserExtensionManifest(uniswapRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: {
					ref: [
						{
							explanation:
								'On Android, mnemonics are stored in `EncryptedSharedPreferences` backed by an Android Keystore hardware master key (AES-256). iOS mirrors this by storing mnemonics directly in the native Keychain (hardware-backed Secure Enclave).',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/mobile/android/app/src/main/java/com/uniswap/RnEthersRs.kt#L24-L34',
						},
					],
					keyStorageMechanism: KeyStorageMechanism.HARDWARE_SECURITY_MODULE,
					mobileAppHardening: parseMobileManifestJson(uniswapAndroidParsed, uniswapIosParsed),
					secureRng: SecureRngSource.LIBRARY_RNG,
				},
			},
			transactionLegibility: {
				ref: [
					{
						explanation:
							'The send confirmation shows the amount sent (in USD and ETH), the recipient address and label, the sending wallet and the network cost. The nonce and an explicit chain/network row are not shown.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-transaction-details-send.png',
						label: 'Uniswap Wallet send confirmation',
					},
					{
						explanation:
							'For a contract call that sends no value, Uniswap Wallet shows the function name and raw data, but not the contract being called.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-30-uniswap-tx-details-no-value.png',
						label: 'Uniswap Wallet transaction request for a mint without value',
					},
					{
						explanation:
							'For a contract call that sends ETH, Uniswap Wallet shows the contract being called under the expanded details.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-30-uniswap-tx-details-with-value.png',
						label: 'Uniswap Wallet transaction request for a mint that sends ETH',
					},
					{
						explanation:
							'Uniswap Wallet simulates an ERC-20 token transfer and shows the amount received.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-erc20-receive.png',
						label: 'Uniswap Wallet simulation of an ERC-20 transfer',
					},
					{
						explanation: 'Uniswap Wallet simulates an ERC-721 transfer and shows the NFT received.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-erc721-receive.png',
						label: 'Uniswap Wallet simulation of an ERC-721 transfer',
					},
					{
						explanation:
							'Uniswap Wallet does not explain the outcome of an outgoing ERC-1155 transfer. The simulated result is empty.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-erc1155-transfer.png',
						label: 'Uniswap Wallet simulation of an ERC-1155 transfer',
					},
					{
						explanation: 'Uniswap Wallet simulates a USDC approval and shows the approved amount.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-usdc-approval.png',
						label: 'Uniswap Wallet simulation of a USDC approval',
					},
					{
						explanation:
							'Uniswap Wallet simulates an Aave supply and shows the amount of USDC sent.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-aave-supply.png',
						label: 'Uniswap Wallet simulation of an Aave supply',
					},
					{
						explanation:
							'Uniswap Wallet detects a transaction that will fail and shows a "cannot estimate" error, disabling confirmation.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-failed-transaction.png',
						label: 'Uniswap Wallet simulation of a failing transaction',
					},
					{
						explanation:
							'For a transaction with a nondeterministic outcome, Uniswap Wallet shows a single static simulated outcome, without warning that the outcome may differ.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-simulation-nondeterministic-transaction.png',
						label: 'Uniswap Wallet simulation of a nondeterministic transaction',
					},
				],
				erc4361: notSupportedWithRef({
					ref: {
						explanation:
							'Uniswap Wallet does not format SIWE requests for easy readability. It shows the raw message text in a generic signature request.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-erc4361-siwe.png',
						label: 'Uniswap Wallet signature request for an ERC-4361 message',
					},
				}),
				erc7730: supported({
					ref: [
						{
							explanation: 'Uniswap Wallet decodes a USDC approval, showing the approved amount.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-23-uniswap-erc7730-usdc-approval.png',
							label: 'Uniswap Wallet transaction request for a USDC approval',
						},
						{
							explanation:
								'Uniswap Wallet does not decode an Aave supply. It only shows the amount sent.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-23-uniswap-erc7730-aave-supply.png',
							label: 'Uniswap Wallet transaction request for an Aave supply',
						},
						{
							explanation:
								'Uniswap Wallet does not decode the Aave supply nested within a Safe{Wallet} transaction. It only shows a contract interaction with the `execTransaction` function.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-23-uniswap-erc7730-safe-aave-supply.png',
							label: 'Uniswap Wallet transaction request for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'Uniswap Wallet does not decode the inner calls of a Safe{Wallet} MultiSend batching a USDC approval and Aave supply. It only shows a contract interaction with the `execTransaction` function.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-23-uniswap-erc7730-safe-batch-approve-supply.png',
							label:
								'Uniswap Wallet transaction request for a Safe{Wallet} batched approve and supply',
						},
						{
							explanation:
								'Uniswap Wallet does not decode a batched USDC approval and Aave supply from an EOA. It only shows a contract interaction with the execute function and a warning that the request contains multiple transactions.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-23-uniswap-erc7730-batch-approve-supply.png',
							label: 'Uniswap Wallet transaction request for a batched approve and supply',
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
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
					ref: [
						{
							explanation:
								'Uniswap Wallet only lists the EIP-712 domain and message values as flattened key/value pairs, the EIP-712 struct itself is not shown. No domain hash, message hash or EIP-712 digest is shown.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-erc8213-eip712-message.png',
							label: 'Uniswap Wallet signature request for an EIP-712 message',
						},
						{
							explanation:
								'Expanding the transaction details shows the function name and a truncated raw calldata hex `0x617b…0000` with a copy button. The full raw hex, formatted calldata and calldata digest are not shown.',
							file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-24-uniswap-erc8213-calldata.png',
							label: 'Uniswap Wallet transaction details with truncated raw calldata',
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.NOT_IN_UI,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.NOT_IN_UI,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
					messageSigningLegibility: {
						[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.NOT_IN_UI,
						[MessageSigningDetails.DOMAIN_HASH]: DataDisplayOptions.NOT_IN_UI,
						[MessageSigningDetails.MESSAGE_HASH]: DataDisplayOptions.NOT_IN_UI,
						[MessageSigningDetails.EIP712_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
				}),
				transactionDetailsDisplay: {
					chain: DataDisplayOptions.NOT_IN_UI,
					from: DataDisplayOptions.SHOWN_BY_DEFAULT,
					gas: DataDisplayOptions.SHOWN_BY_DEFAULT,
					nonce: DataDisplayOptions.NOT_IN_UI,
					to: DataDisplayOptions.SHOWN_OPTIONALLY,
					value: DataDisplayOptions.SHOWN_BY_DEFAULT,
				},
				transactionSimulations: supported({
					[BasicBenchmarkTransactions.ETH_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_20_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_721_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED, // Only receiving explained, transfer out nothing.
					},
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						{
							transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
						},
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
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
							'Uniswap Wallet swap review screen for a 1 USDC to ETH swap, before confirming with "Swap". No approve step or approval amount is shown to the user here.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-16-swap-review.png',
						label: 'Uniswap Wallet swap review screen for a 1 USDC to ETH swap',
						lastRetrieved: '2026-09-16',
					},
					{
						explanation:
							'The onchain Approval event emitted for that swap shows an unlimited approval to the `Permit2` contract, not the 1 USDC swap amount, and not disclosed anywhere in the swap review UI.',
						file: 'public/references/wallets/uniswap-wallet/screenshots/2026-09-16-approve-unlimited-event.png',
						label: 'Decoded Approval event log showing an unlimited (max) approval value',
						lastRetrieved: '2026-09-16',
					},
				],
				approvalsManagement: notSupported,
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.UNLIMITED_AND_UNDISCLOSED,
			},
			transactionSubmission: {
				l1: {
					ref: refTodo,
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: notSupported,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					[TransactionSubmissionL2Type.opStack]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					ref: refTodo,
				},
			},
		},
		transparency: {
			operationFees: {
				[Variant.BROWSER]: {
					builtInErc20Swap: supported({
						ref: [
							{
								explanation:
									'The swap review screen shows the network cost in US dollars and a separate fee line that says the swap is free.',
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-12-18-uniswap-browser-swap.png',
								label: 'Uniswap extension swap review screen for ETH to USDC on Ethereum',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
						},
					}),
					erc20L1Transfer: supported({
						ref: [
							{
								explanation: 'The send review screen shows the network cost in US dollars.',
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-12-18-uniswap-browser-erc20-send.png',
								label: 'Uniswap extension review screen for a USDC send on Ethereum',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
						},
					}),
					ethL1Transfer: supported({
						ref: [
							{
								explanation: 'The send review screen shows the network cost in US dollars.',
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-12-18-uniswap-browser-eth-send.png',
								label: 'Uniswap extension review screen for an ETH send on Ethereum',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
						},
					}),
					uniswapUSDCToEtherSwap: supported({
						ref: [
							{
								explanation:
									'The approval screen shows the network cost in US dollars. No wallet fee is added to transactions from Uniswap.',
								file: 'public/references/wallets/uniswap-wallet/screenshots/2026-12-18-uniswap-browser-uniswap-swap.png',
								label:
									'Uniswap extension approval screen for a swap request from the Uniswap web app',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
						},
					}),
				},
				[Variant.MOBILE]: null,
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: notSupported,
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							explanation:
								'The committed `bun.lock` pins exact versions for the `@uniswap/extension` workspace (`apps/extension`) and its transitive JavaScript dependencies.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/bun.lock#not-line-specific',
						},
						{
							explanation:
								'iOS: the committed `Podfile.lock` pins every CocoaPods dependency version and records the Podfile checksum used to resolve them.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/apps/mobile/ios/Podfile.lock#not-line-specific',
						},
						{
							explanation:
								'Android (and iOS JS layer): the committed `bun.lock` pins exact versions for the `apps/mobile` workspace, locking the React Native JavaScript dependencies bundled into the Android app. Native Gradle dependencies have no lockfile.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/bun.lock#L305-L502',
						},
					],
				}),
				dependencySandboxing: {
					[Variant.BROWSER]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The extension package has no LavaMoat or SES dependency, and the shipped v1.84.0.2 extension contains no LavaMoat or SES runtime.',
								url: 'https://github.com/Uniswap/interface/blob/7cb227b6abbb9398dd0dc4bf26eb006b3bb05ada/apps/extension/package.json#not-line-specific',
							},
						],
					}),
					[Variant.MOBILE]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The mobile app package has no LavaMoat, SES or other dependency isolation.',
								url: 'https://github.com/Uniswap/interface/blob/7cb227b6abbb9398dd0dc4bf26eb006b3bb05ada/apps/mobile/package.json#not-line-specific',
							},
						],
					}),
				},
				dependencyVulnerabilityScanning: notSupported,
				hasPublicChangelog: supported<MustRef<{}>>({
					ref: [
						{
							explanation:
								'Uniswap publishes GitHub releases with per-version notes for each platform, tagged `extension/<version>` and `mobile/<version>` alongside `web/<version>`.',
							url: 'https://github.com/Uniswap/interface/releases',
						},
						{
							explanation:
								'On each push to main, the workflow reads the `VERSION` and `RELEASE` files, tags the commit, and creates a GitHub release whose body is the `RELEASE` notes.',
							url: 'https://github.com/Uniswap/interface/blob/da6d36f71c4d2fd665b0aae1a052a4ffda917b31/.github/workflows/tag_and_release.yml#L27-L54',
						},
					],
				}),
				hermeticBuilds: null,
				repositoryChangeControls: null,
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: supported({
			ref: {
				explanation:
					'An EIP-5792 wallet capability test shows `wallet_sendCalls` is supported, but atomicity support is not declared, so batched calls are not guaranteed atomic.',
				file: 'public/references/wallets/uniswap-wallet/screenshots/2026-08-31-browser-tests.png',
				label: 'EIP-5792 wallet capability test results for Uniswap Wallet',
			},
			atomicMultiTransactions: notSupported,
		}),
	},
	overrides: {
		attributes: {
			ecosystem: {
				addressResolution: {
					note: mdParagraph(`
						In the Send flow, Uniswap Wallet resolves the typed text two ways
						in parallel: onchain ENS resolution via \`useAddressFromEns\`, and
						Uniswap's own offchain Unitags API via \`useUnitagsUsernameQuery\`
						(for Uniswap handles, a separate feature from ENS resolution). The
						resolved address is picked with the raw address first, the ENS
						result second, and the Unitag result last.
					`),
				},
			},
			security: {
				transactionLegibility: {
					note: mdParagraph(`
						Uniswap Wallet only shows the contract being called when the
						transaction sends value. Contract calls that send no value show
						the function name and raw data, but not the contract address.
					`),
				},
			},
		},
	},
	variants: {
		[Variant.MOBILE]: true,
		[Variant.BROWSER]: true,
	},
}
