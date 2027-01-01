import { mattmatt } from '@/data/contributors/0xmattmatt'
import { nconsigny } from '@/data/contributors/nconsigny'
import { polymutex } from '@/data/contributors/polymutex'
import { ren2140 } from '@/data/contributors/ren2140'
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
import { GuardianPolicyType, GuardianType } from '@/schema/features/security/account-recovery'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	LegalProtectionType,
} from '@/schema/features/security/bug-bounty-program'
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
import type { ScamUrlWarning } from '@/schema/features/security/scam-alerts'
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
import {
	type ChainConfigurability,
	RpcEndpointConfiguration,
} from '@/schema/features/self-sovereignty/chain-configurability'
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
import {
	FOSSLicense,
	LicensingType,
	SourceAvailableNonFOSSLicense,
} from '@/schema/features/transparency/license'
import {
	OnchainVerificationDocumentation,
	OrderflowDisclosureLevel,
	type OrderflowPracticesPageContents,
} from '@/schema/features/transparency/orderflow'
import {
	type ArtifactSigningDetails,
	RepositoryChangeControlState,
} from '@/schema/features/transparency/release-transparency'
import { type MustRef, type References, refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { parseMobileManifestJson } from '@/tools/manifest-collector/mobile-manifest-parser'
import { mdParagraph } from '@/types/content'
import { nonEmptySet } from '@/types/utils/non-empty'

import { alphabet } from '../entities/alphabet'
import { apple } from '../entities/apple'
import { consensys } from '../entities/consensys'
import { cure53 } from '../entities/cure53'
import { cyfrin } from '../entities/cyfrin'
import { diligence } from '../entities/diligence'
import { github } from '../entities/github'
import { hyperFoundation } from '../entities/hyper-foundation'
import { quicknode } from '../entities/quicknode'
import { segment } from '../entities/segment'
import { sentry } from '../entities/sentry'
import { metamask7702DelegatorContract } from '../wallet-contracts/metamask-7702-delegator'
import metamaskAndroidParsed from './manifests/metamask/android.parsed.json'
import metamaskIosParsed from './manifests/metamask/ios.parsed.json'
import metamaskRawExtManifest from './manifests/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn.manifest.json'

const dataLeakReferences: Record<string, References> = {
	alphabet: [
		{
			explanation: 'The extension is installed from the Chrome Web Store.',
			url: 'https://chromewebstore.google.com/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn',
		},
	],
	github: [
		{
			explanation:
				'After installation, MetaMask loads its phishing warning page from GitHub Pages. Token icons are loaded from the Trust Wallet asset repository on GitHub.',
			url: [
				'https://metamask.github.io/phishing-warning/',
				'https://raw.githubusercontent.com/trustwallet/assets',
			],
		},
	],
	hyperFoundation: [
		{
			explanation:
				"While the wallet is open, the active account address is sent to Hyperliquid's API to look up perpetuals positions.",
			url: 'https://api.hyperliquid.xyz/info',
		},
	],
	infura: [
		{
			explanation:
				'RPC traffic for default networks goes through Infura, operated by Consensys. Balances are refreshed with Multicall `eth_call` requests that each carry one account address, sent back to back for every account in the wallet.',
			url: 'https://mainnet.infura.io',
		},
	],
	metamaskApi: [
		{
			explanation:
				'MetaMask services operated by Consensys fetch balances, transaction history, token metadata, prices, and notifications. Notification requests list all accounts in the wallet in a single request.',
			url: [
				'https://accounts.api.cx.metamask.io',
				'https://notification.api.cx.metamask.io',
				'https://trigger.api.cx.metamask.io',
				'https://price.api.cx.metamask.io',
				'https://token.api.cx.metamask.io',
			],
		},
		{
			explanation:
				'When creating a wallet, the profile sync service receives the MetaMetrics ID together with the account addresses.',
			url: 'https://authentication.api.cx.metamask.io/api/v2/profile/accounts',
		},
		{
			explanation:
				'Transactions are simulated and submitted through the Transaction Sentinel service, and addresses, transactions, and connected apps are checked by the security alerts and app scanning services.',
			urls: [
				{
					label: 'Transaction Sentinel service',
					url: 'https://tx-sentinel-ethereum-mainnet.api.cx.metamask.io',
				},
				{
					label: 'Security alerts service',
					url: 'https://security-alerts.api.cx.metamask.io',
				},
				{
					label: 'App scanning service',
					url: 'https://dapp-scanning.api.cx.metamask.io/v2/scan',
				},
			],
		},
		{
			explanation: 'Swap quotes are fetched from the MetaMask bridge API.',
			url: 'https://bridge.api.cx.metamask.io/getQuoteStream',
		},
	],
	quicknode: [
		{
			explanation:
				'When importing a wallet, some balance lookups are sent to QuickNode endpoints on Arbitrum, Base, Optimism, and Monad.',
			url: 'https://www.quicknode.com/',
		},
	],
	segment: [
		{
			explanation:
				'MetaMetrics product analytics are sent to Segment with the MetaMetrics ID as `userId`, a profile ID, and the actions taken. Transaction events include the connected app as `referrer`. MetaMask asks for consent to MetaMetrics during onboarding.',
			url: 'https://api.segment.io/v1/batch',
		},
	],
	sentry: [
		{
			explanation: 'Sentry receives performance traces and error reports.',
			url: 'https://sentry.io/api/273505/envelope/',
		},
	],
	smartTransactions: [
		{
			explanation:
				'MetaMask documents Smart Transactions as routing eligible transactions privately and auctioning them to a network of block builders. The capture shows the transaction submitted to this infrastructure, not whether that particular transaction was auctioned.',
			url: 'https://metamask.io/news/introducing-smart-transactions',
		},
		{
			explanation:
				'The signed swap transaction is submitted to the Smart Transactions service, which returns an ID used for status polling.',
			url: 'https://tx-sentinel-ethereum-mainnet.api.cx.metamask.io/v1/networks/1/submitTransactions',
		},
		{
			explanation:
				'The status of the submitted transaction is then polled until it is mined or canceled.',
			url: 'https://tx-sentinel-ethereum-mainnet.api.cx.metamask.io/v1/networks/1/batchStatus',
		},
		{
			explanation:
				'Network capabilities and configuration, including Smart Transactions support, are fetched from the same service.',
			url: 'https://tx-sentinel-ethereum-mainnet.api.cx.metamask.io/networks',
		},
	],
}

export const metamask: SoftwareWallet = {
	metadata: {
		id: 'metamask',
		displayName: 'MetaMask',
		tableName: 'MetaMask',
		coinspectId: 'metamask',
		contributors: [polymutex, nconsigny, mattmatt, ren2140],
		iconExtension: 'svg',
		lastUpdated: '2026-08-31',
		urls: {
			androidManifestXml:
				'https://raw.githubusercontent.com/MetaMask/metamask-mobile/main/android/app/src/main/AndroidManifest.xml',
			docs: ['https://docs.metamask.io/'],
			extensions: [
				'https://chromewebstore.google.com/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn',
			],
			iosInfoPlist:
				'https://raw.githubusercontent.com/MetaMask/metamask-mobile/main/ios/MetaMask/Info.plist',
			repositories: ['https://github.com/MetaMask/metamask-extension'],
			socials: {
				farcaster: 'https://farcaster.xyz/metamask',
				linkedin: 'https://www.linkedin.com/company/metamask/',
				reddit: 'https://www.reddit.com/r/Metamask/',
				tiktok: 'https://www.tiktok.com/@metamask',
				x: 'https://x.com/MetaMask',
			},
			websites: ['https://metamask.io'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eoa,
			eip7702: supported({
				ref: refTodo,
				contract: metamask7702DelegatorContract,
				postQuantumMigration: null,
			}),
			eoa: supported({
				ref: [
					{
						explanation:
							'MetaMask derives accounts from a standard seed phrase, and users can view both the phrase and individual private keys.',
						url: [
							{
								label: 'Seed phrase and key derivation libraries',
								url: 'https://github.com/MetaMask/accounts/blob/0d93fda6eb25a29d91e5337001e705fcfa7fcccd/packages/keyring-eth-hd/src/hd-keyring.ts#L20-L34',
							},
							{
								label: 'BIP-44 derivation path',
								url: 'https://github.com/MetaMask/accounts/blob/0d93fda6eb25a29d91e5337001e705fcfa7fcccd/packages/keyring-eth-hd/src/hd-keyring.ts#L38',
							},
							{
								label: 'Deriving each account',
								url: 'https://github.com/MetaMask/accounts/blob/0d93fda6eb25a29d91e5337001e705fcfa7fcccd/packages/keyring-eth-hd/src/hd-keyring.ts#L208-L230',
							},
							{
								label: 'Browser extension depends on the keyring',
								url: 'https://github.com/MetaMask/metamask-extension/blob/5979179c6350d275dfefa395d913e1948703b498/package.json#L413',
							},
							{
								label: 'Mobile app depends on the keyring',
								url: 'https://github.com/MetaMask/metamask-mobile/blob/2f91f0a57015982016402125485e724a2013b625/package.json#L318',
							},
						],
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-09-26-metamask-browser-seed-phrase-export.png',
						label: 'Browser extension seed phrase export',
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-09-26-metamask-browser-private-key-export.png',
						label: 'Browser extension private key export',
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-09-26-metamask-mobile-seed-phrase-export.png',
						label: 'Mobile app seed phrase export',
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-09-26-metamask-mobile-private-key-export.png',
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
			ref: [
				{
					explanation: 'MetaMask supports ENS domain resolution.',
					url: 'https://support.metamask.io/more-web3/learn/sending-or-receiving-a-transaction-with-ens/',
				},
			],
			chainSpecificAddressing: {
				erc7828: notSupportedWithRef({
					ref: [
						{
							explanation: "MetaMask doesn't support ERC-7828 names.",
							file: 'public/references/wallets/metamask/screenshots/2026-10-04-metamask-browser-erc7828-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7828 name',
						},
						{
							file: 'public/references/wallets/metamask/screenshots/2026-10-04-metamask-mobile-erc7828-unresolved.png',
							label: 'Mobile app fails to resolve an ERC-7828 name',
						},
					],
				}),
				erc7831: notSupportedWithRef({
					ref: [
						{
							explanation: "MetaMask doesn't support ERC-7831 names.",
							file: 'public/references/wallets/metamask/screenshots/2026-10-04-metamask-browser-erc7831-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7831 name',
						},
						{
							file: 'public/references/wallets/metamask/screenshots/2026-10-04-metamask-mobile-erc7831-unresolved.png',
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
			bridging: {
				builtInBridging: supported({
					ref: [
						{
							explanation:
								'MetaMask has a built-in bridge feature that allows users to bridge assets between chains.',
							url: 'https://support.metamask.io/more-web3/learn/field-guide-to-bridges/',
						},
						{
							explanation:
								"MetaMask's Bridge feature uses the same swap engine as its built-in Swap feature, which discloses a 0.875% MetaMask fee as a percentage via the Rate info tooltip, revealed by hovering over the info icon.",
							file: 'public/references/wallets/metamask/screenshots/2026-07-27-metamask-swap-rate.png',
							label:
								'MetaMask swap confirmation screen showing the 0.875% MetaMask fee disclosed via the Rate info tooltip',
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
							units: nonEmptySet(WalletServiceFeeDisplayUnit.PERCENTAGE),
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
					explanation:
						'MetaMask displays tokens across multiple networks in a single aggregated view with estimated portfolio value',
					url: 'https://support.metamask.io/manage-crypto/tokens/how-to-view-your-token-balance-across-multiple-networks/',
				},
				ether: {
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				},
				// MetaMask supports aggregated balance across popular networks, but custom networks are not included
				globalAccountValue: featureSupported,
				perChainAccountValue: featureSupported,
				usdc: {
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				},
			},
		},
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					explanation: `
						MetaMask lets users set custom RPC endpoints for any network,
						including mainnet. Before that, it contacts default endpoints
						(mainnet.infura.io and some L2s) for nonsensitive RPCs
						(\`eth_blockNumber\`, \`net_version\`).
					`,
					url: 'https://support.metamask.io/configure/networks/how-to-add-a-custom-network-rpc/',
				},
			],
			customChainRpcEndpoint: featureSupported,
			l1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
				withNoConnectivityExceptL1RPCEndpoint: {
					accountCreation: featureSupported,
					accountImport: featureSupported,
					erc20BalanceLookup: featureSupported,
					erc20TokenSend: featureSupported,
					etherBalanceLookup: featureSupported,
				},
			}),
			nonL1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
			}),
		}),
		ecosystem: {
			delegation: {
				duringEOACreation: 'NO',
				duringEOAImport: 'NO',
				duringFirst7702Operation: supported({
					type: 'DELEGATION_BUNDLED_WITH_OTHER_OPERATIONS',
					nonDelegationTransactionDetailsIdenticalToNormalFlow: true,
				}),
				fee: {
					crossChainGas: notSupported,
					walletSponsored: notSupported,
				},
			},
			frameTransactions: notSupportedWithRef({ ref: refTodo }),
		},
		integration: {
			browser: {
				ref: [
					{
						explanation:
							'MetaMask browser extension supports standard Ethereum Provider APIs. Mobile app does not inject into web pages.',
						url: 'https://support.metamask.io/hc/en-us/articles/360015489471',
					},
				],
				'1193': featureSupported,
				'2700': featureSupported,
				'6963': featureSupported,
			},
		},
		licensing: {
			type: LicensingType.SEPARATE_CORE_CODE_LICENSE_VS_WALLET_CODE_LICENSE,
			coreLicense: {
				ref: {
					explanation:
						'The MetaMask core repository contains various packages reused across all MetaMask versions, licensed under MIT.',
					url: 'https://github.com/MetaMask/core/tree/main/packages',
				},
				license: FOSSLicense.MIT,
			},
			walletAppLicense: {
				[Variant.BROWSER]: {
					ref: {
						explanation:
							'The MetaMask browser extension uses a proprietary source-available license.',
						url: 'https://github.com/MetaMask/metamask-extension/blob/c83a307e909b1f767531162a8e30043254d0e9b7/LICENSE#not-line-specific',
					},
					license: SourceAvailableNonFOSSLicense.PROPRIETARY_SOURCE_AVAILABLE,
				},
				[Variant.MOBILE]: {
					ref: {
						explanation: 'The MetaMask mobile app uses a proprietary source-available license.',
						url: 'https://github.com/MetaMask/metamask-mobile/blob/d502f24bb850d279709081c2667adb53a1eff20f/LICENSE#not-line-specific',
					},
					license: SourceAvailableNonFOSSLicense.PROPRIETARY_SOURCE_AVAILABLE,
				},
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						"DeFiLlama publishes MetaMask's fee and revenue figures, broken down by product line (wallet swaps, perpetuals, predictions and MetaMask USD) and by chain.",
					url: 'https://defillama.com/protocol/fees/metamask',
				},
				{
					explanation:
						'Consensys, which develops MetaMask, raised a $450 million Series D round led by ParaFi Capital in March 2022.',
					label: 'Consensys Raises $450M Series D Funding',
					url: 'https://consensys.io/blog/consensys-raises-450m-series-d-funding',
				},
				{
					explanation:
						'MetaMask discloses a 0.875% fee on its built-in swaps as a percentage via the Rate info tooltip.',
					file: 'public/references/wallets/metamask/screenshots/2026-07-27-metamask-swap-rate.png',
					label:
						'MetaMask swap confirmation screen showing the 0.875% MetaMask fee disclosed via the Rate info tooltip',
				},
			],
			revenueBreakdownIsPublic: true,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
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
				createInAppConnectionFlow: supported({
					ref: refTodo,
				}),
				erc7846WalletConnect: notSupported,
				ethAccounts: supported({
					ref: refTodo,
					defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
				}),
				useAppSpecificLastConnectedAddresses: notSupported,
			},
			dataCollection: {
				[UserFlow.INSTALL]: {
					collected: [],
				},
				[UserFlow.NATIVE_SWAP]: {
					collected: [
						{
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.ALWAYS,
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
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.smartTransactions,
							byEntity: consensys,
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
								DataCollectionPurpose.ORDERFLOW_AUCTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.ONBOARDING_IMPORT]: {
					collected: [
						{
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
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
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.quicknode,
							byEntity: quicknode,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
					],
					publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
				},
				[UserFlow.ONBOARDING_NEW]: {
					collected: [
						{
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
								DataCollectionPurpose.ASSET_METADATA,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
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
				[UserFlow.APP_CONNECTION]: {
					collected: [
						{
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.SCAM_DETECTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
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
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: { gapMs: 1, kind: 'ipTime', strength: 1799999 },
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.SCAM_DETECTION,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.hyperFoundation,
							byEntity: hyperFoundation,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_USDC]: {
					collected: [
						{
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.SCAM_DETECTION,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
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
							ref: dataLeakReferences.infura,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.metamaskApi,
							byEntity: consensys,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ASSETS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.BALANCE]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.SCAM_DETECTION,
								DataCollectionPurpose.TOKEN_PRICE_LOOKUP,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.segment,
							byEntity: segment,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.PROMPTED,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.PHYSICAL_ADDRESS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.PROMPTED,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.PROMPTED,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.PROMPTED,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.PROMPTED,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
					],
				},
			},
			defaultL1Rpc: null,
			privacyPolicy: 'https://consensys.io/privacy-notice/',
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
				drills: notSupportedWithRef({
					ref: [
						{
							explanation:
								"MetaMask reminds users to back up their recovery phrase but only if they haven't had their recovery phrase backed up in the first place. Once the user confirms the backup, the reminder is permanently dismissed.",
							url: 'https://github.com/MetaMask/metamask-extension/blob/9c8c6bcb8b5b48718018b6e2c800d0e05c5d30a9/ui/components/app/recovery-phrase-reminder/recovery-phrase-reminder-container.tsx#L24-L26',
						},
					],
				}),
				guardianRecovery: supported({
					ref: [
						{
							label: 'MetaMask account recovery documentation',
							url: 'https://support.metamask.io/configure/wallet/social-login',
						},
					],
					minimumGuardianPolicy: {
						type: GuardianPolicyType.SECRET_SPLIT_ACROSS_GUARDIANS,
						descriptionMarkdown: `
							MetaMask's account recovery feature splits recovery key shares across Google
							and/or Apple. The user may configure a single one without the other,
							in which case the key is effectively a 1-of-1.

							MetaMask uses a key derived from the wallet password and these key shares
							to create an encrypted seed phrase backup stored in Consensys's data store service.
						`,
						optionalGuardians: [
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'Google account',
								entity: alphabet,
							},
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'Apple account',
								entity: apple,
							},
						],
						optionalGuardiansMinimumConfigurable: 1,
						optionalGuardiansMinimumNeededForRecovery: 1,
						requiredGuardians: [
							// Needed to decrypt encrypted backup.
							{ type: GuardianType.WALLET_PASSWORD },
							// MetaMask data store is a critical dependency here,
							// as without it the encrypted backup is not accessible.
							{
								type: GuardianType.WALLET_PROVIDER,
								description: 'MetaMask data store service',
								entity: consensys,
							},
						],
						secretReconstitution: 'CLIENT_SIDE',
					},
				}),
			},
			bugBountyProgram: supported({
				ref: [
					{
						explanation:
							'Metamask works with an active community of security researchers through their Bug Bounty Program to continually improve their security.',
						url: 'https://metamask.io/security/metamask-security-program',
					},
				],
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: 'FULL_SCOPE' as const,
				dateStarted: '2022-06-01' as const,
				disclosure: notSupported,
				legalProtections: supported({
					type: LegalProtectionType.SAFE_HARBOR,
					ref: {
						explanation:
							'Metamask waives any relevant restriction in our Terms of Service ("ToS") and/or Acceptable Use Policies ("AUP") that conflicts with the standard for Good Faith Security Research outlined here.',
						url: 'https://hackerone.com/metamask/safe_harbor',
					},
				}),
				platform: BugBountyPlatform.HACKER_ONE,
				rewards: supported({
					currency: 'USD',
					maximum: 1000000,
					minimum: 250,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: [
							{
								explanation: 'The extension unlocks with a password or passkey.',
								url: [
									{
										label: 'Extension unlock form source code',
										url: 'https://github.com/MetaMask/metamask-extension/blob/5c01524de33045157d1e344d989682993392d74f/ui/pages/unlock-page/unlock-page.component.tsx#L698-L753',
									},
									{
										label: 'Passkey unlock section of the extension unlock screen',
										url: 'https://github.com/MetaMask/metamask-extension/blob/5c01524de33045157d1e344d989682993392d74f/ui/pages/unlock-page/unlock-page.component.tsx#L829-L831',
									},
									{
										label: 'Passkey unlock build flag',
										url: 'https://github.com/MetaMask/metamask-extension/blob/5c01524de33045157d1e344d989682993392d74f/builds.yml#L446-L447',
									},
								],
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
						ref: [
							{
								explanation:
									"The app unlocks with fingerprint or face unlock, your phone's passcode or your wallet password.",
								label: 'Authentication method selection in the mobile app source code',
								url: 'https://github.com/MetaMask/metamask-mobile/blob/724b38f6f2777ba2bb6d88ccb4bd600220a89e2f/app/core/Authentication/Authentication.ts#L341-L390',
							},
						],
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
							[BasicUnlockMechanism.PASSWORD]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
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
				ref: [
					{
						explanation:
							'MetaMask supports Ledger, Trezor, Lattice (GridPlus), Keystone, OneKey, and KeepKey via its Hardware Wallet Hub.',
						url: 'https://support.metamask.io/more-web3/wallets/hardware-wallet-hub/',
					},
				],
				wallets: {
					[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.GRIDPLUS]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.KEYSTONE]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.QR],
					}),
				},
			},
			keysHandling: {
				ref: {
					explanation:
						"The browser extension and the mobile app both generate the recovery phrase on the user's device.",
					url: [
						{
							label: 'Browser extension new-wallet flow',
							url: 'https://github.com/MetaMask/metamask-extension/blob/5979179c6350d275dfefa395d913e1948703b498/app/scripts/services/legacy-background-api-service.ts#L4090-L4096',
						},
						{
							label: 'Mobile app new-wallet flow',
							url: 'https://github.com/MetaMask/metamask-mobile/blob/2f91f0a57015982016402125485e724a2013b625/app/core/Authentication/Authentication.ts#L331-L334',
						},
						{
							label: 'All MetaMask versions create a new vault and keychain',
							url: 'https://github.com/MetaMask/core/blob/f4ff5f5ab872f639b753ac8cad4542eaf6f2c29a/packages/multichain-account-service/src/MultichainAccountService.ts#L464-L471',
						},
						{
							label: 'A new HD keyring gets a random recovery phrase',
							url: 'https://github.com/MetaMask/core/blob/f6ab836adc93670f41b2f1ec965f2122ac35331c/packages/keyring-controller/src/KeyringController.ts#L2978-L2994',
						},
						{
							label: 'Recovery-phrase generation',
							url: 'https://github.com/MetaMask/accounts/blob/0d93fda6eb25a29d91e5337001e705fcfa7fcccd/packages/keyring-eth-hd/src/hd-keyring.ts#L141-L143',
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
			publicSecurityAudits: [
				{
					ref: 'https://assets.ctfassets.net/clixtyxoaeas/21m4LE3WLYbgWjc33aDcp2/8252073e115688b1dc1500a9c2d33fe4/metamask-delegator-framework-audit-2024-10.pdf',
					auditDate: '2024-10-25',
					auditor: diligence,
					codeSnapshot: {
						date: '2024-10-25',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://assets.ctfassets.net/clixtyxoaeas/4sNMB55kkGw6BtAiIn08mm/f1f4a78d3901dd03848d070e15a1ff12/pentest-report_metamask-signing-snap.pdf',
					auditDate: '2024-10-25',
					auditor: cure53,
					codeSnapshot: {
						date: '2024-03-25',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/Cyfrin/cyfrin-audit-reports/blob/1c439c5aecc7176328c87fa424455b2beb35acf3/reports/2025-03-18-cyfrin-Metamask-DelegationFramework1-v2.0.pdf#binary-file',
					auditDate: '2025-03-18',
					auditor: cyfrin,
					codeSnapshot: {
						date: '2025-02-07',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/Cyfrin/cyfrin-audit-reports/blob/1c439c5aecc7176328c87fa424455b2beb35acf3/reports/2025-04-01-cyfrin-Metamask-DelegationFramework2-v2.0.pdf#binary-file',
					auditDate: '2025-04-01',
					auditor: cyfrin,
					codeSnapshot: {
						date: '2025-04-01',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
			],
			scamAlerts: {
				contractTransactionWarning: supported({
					ref: [
						{
							explanation:
								'MetaMask uses Blockaid integration to provide privacy-preserving transaction simulation and malicious contract detection without sharing transaction details with parties other than Consensys.',
							url: 'https://metamask.io/news/latest/metamask-security-alerts-by-blockaid-the-new-normal-for-a-safer-transaction/',
						},
					],
					contractRegistry: true,
					leaksContractAddress: true,
					leaksUserAddress: true,
					leaksUserIp: true,
					previousContractInteractionWarning: true,
					recentContractWarning: true,
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: [
						{
							explanation:
								'MetaMask maintains a local phishing database to detect malicious apps and websites without revealing browsing activity to external services.',
							url: 'https://support.metamask.io/configure/wallet/how-to-turn-on-security-alerts',
						},
						{
							explanation:
								'Privacy preserving registry of malicious URLs implemented through eth-phishing-detect.',
							url: 'https://github.com/MetaMask/eth-phishing-detect',
						},
					],
					leaksUserAddress: false,
					leaksUserIp: false,
					leaksVisitedUrl: 'NO',
				}),
				sendTransactionWarning: supported({
					ref: [
						{
							explanation:
								'MetaMask provides address labeling and warns about address poisoning attacks using local address book and transaction history. For enhanced security validation, MetaMask may use Consensys services which share recipient and user addresses along with IP addresses. Users can disable external services to prevent this data sharing.',
							url: 'https://support.metamask.io/configure/privacy/how-to-adjust-metamask-privacy-settings/',
						},
						{
							explanation:
								'Metamask provides address poisoning alerts live on Metamask and Extension across all networks',
							url: 'https://x.com/MetaMask/status/2067299428680265791',
						},
					],
					addressPoisoningDetection: true,
					leaksRecipient: true,
					leaksUserAddress: true,
					leaksUserIp: true,
					newRecipientWarning: true,
					userWhitelist: true,
				}),
				unlimitedApprovalWarning: notSupported,
			},
			securityBestPractices: {
				browser: {
					ref: refTodo,
					browserExtensionHardening: parseBrowserExtensionManifest(metamaskRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: {
					ref: refTodo,
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					mobileAppHardening: parseMobileManifestJson(metamaskAndroidParsed, metamaskIosParsed),
					secureRng: SecureRngSource.OS_CSPRNG,
				},
			},
			transactionLegibility: {
				ref: [
					{
						explanation:
							'MetaMask shows the amount, sender, recipient, network, and network fee on an ETH transfer request.',
						file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_2.png',
						label: 'MetaMask transfer request for an ETH transfer',
					},
					{
						explanation:
							'MetaMask shows the nonce and decoded calldata only after you turn on advanced details, which are off by default.',
						label: 'MetaMask turns advanced details off by default',
						url: 'https://github.com/MetaMask/metamask-extension/blob/590c4e96293baf990aefd4922bf648dfc7d4f427/app/scripts/controllers/preferences-controller.ts#L189',
					},
					{
						label:
							'MetaMask shows the nonce and decoded calldata when advanced details is toggled on',
						url: 'https://github.com/MetaMask/metamask-extension/blob/590c4e96293baf990aefd4922bf648dfc7d4f427/ui/pages/confirmations/components/confirm/info/shared/advanced-details/advanced-details.tsx#L92-L112',
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-12-11-metamask-advanced-details-off.png',
						label: 'MetaMask Aave supply request with advanced details off by default',
					},
					{
						file: 'public/references/wallets/metamask/screenshots/2026-12-11-metamask-advanced-details-on.png',
						label: 'MetaMask Aave supply request with advanced details toggled on',
					},
					{
						explanation:
							'MetaMask simulates a transaction that reverts and warns that it is likely to fail.',
						file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_6.png',
						label: 'MetaMask transaction request warning that the transaction is likely to fail',
					},
					{
						explanation: 'MetaMask simulates an ERC-721 mint and shows the NFT the user receives.',
						file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_8.png',
						label: 'MetaMask transaction request for an ERC-721 mint',
					},
					{
						explanation:
							'MetaMask simulates an ERC-1155 mint and shows the token the user receives.',
						file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_9.png',
						label: 'MetaMask transaction request for an ERC-1155 mint',
					},
				],
				erc4361: supported({
					ref: {
						explanation: 'MetaMask formats SIWE requests for easy readability.',
						file: 'public/references/wallets/metamask/screenshots/2026-07-24-metamask-erc4361-siwe.png',
						label: 'MetaMask sign-in dialog for an ERC-4361 signature request',
					},
				}),
				erc7730: supported({
					ref: [
						{
							explanation:
								'MetaMask decodes a USDC approval as a spending cap request, showing the spender, and amount.',
							file: 'public/references/wallets/metamask/screenshots/2026-09-23-metamask-erc7730-usdc-approval.png',
							label: 'MetaMask spending cap request for a USDC approval',
						},
						{
							explanation:
								'MetaMask can decode an Aave supply transaction when advanced details is toggled on.',
							file: 'public/references/wallets/metamask/screenshots/2026-09-23-metamask-erc7730-aave-supply.png',
							label: 'MetaMask transaction request for an Aave supply',
						},
						{
							explanation:
								'With advanced details on, MetaMask decodes an Aave supply into its asset, amount, and the address it is credited to.',
							file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_5.png',
							label: 'MetaMask decoded calldata for an Aave supply',
						},
						{
							explanation:
								'MetaMask does not decode the Aave supply nested within a Safe{Wallet} transaction.',
							file: 'public/references/wallets/metamask/screenshots/2026-09-23-metamask-erc7730-safe-aave-supply.png',
							label: 'MetaMask transaction request for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'MetaMask does not decode the inner calls of a Safe{Wallet} MultiSend batching a USDC approval and Aave supply.',
							file: 'public/references/wallets/metamask/screenshots/2026-09-23-metamask-erc7730-safe-batch-approve-supply.png',
							label: 'MetaMask transaction request for a Safe{Wallet} batched approve and supply',
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						decoded: DataDisplayOptions.SHOWN_OPTIONALLY,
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
								'MetaMask shows the EIP-712 primary type and message fields of a typed data signature request.',
							file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_1.png',
							label: 'MetaMask signature request for EIP-712 typed data',
						},
						{
							explanation:
								'MetaMask decodes the calldata of a USDC approval into the function name, spender, and value, with a button to copy the raw data.',
							file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_3.png',
							label: 'MetaMask decoded calldata for a USDC approval',
						},
						{
							explanation:
								'MetaMask decodes the calldata of a USDC transfer into the function name, recipient, and value.',
							file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_4.png',
							label: 'MetaMask decoded calldata for a USDC transfer',
						},
						{
							explanation:
								'MetaMask decodes the calldata of an Aave supply into the function name and its parameters.',
							file: 'public/references/wallets/metamask/screenshots/2026-02-23-transaction_legibility_5.png',
							label: 'MetaMask decoded calldata for an Aave supply',
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_OPTIONALLY,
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
					nonce: DataDisplayOptions.SHOWN_OPTIONALLY,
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
						transactionOutcome: TransactionOutcome.EXPLAINED,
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
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[SimulationBenchmarkTransactions.FAILED_TRANSACTION]: {
						failure: 'DETECTED' as const,
					},
					[SimulationBenchmarkTransactions.NONDETERMINISTIC_TRANSACTION]: {
						nondeterminism: 'RESIMULATES_NO_WARNING' as const,
					},
				}),
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				ref: [
					{
						explanation:
							'MetaMask mobile swap review screen for a 3 USDC to ETH swap, showing the quote, rate, network fee, slippage, and MetaMask fee. Does not itself show a separate approve step or its requested amount.',
						file: 'public/references/wallets/metamask/screenshots/2026-09-08-metamask-swap-review.png',
						label: 'MetaMask mobile swap review screen for a 3 USDC to ETH swap',
						lastRetrieved: '2026-09-08',
					},
				],
				approvalsManagement: notSupported,
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
			},
			transactionSubmission: {
				l1: {
					ref: [
						{
							file: 'public/references/wallets/metamask/screenshots/2026-09-28-metamask-browser-custom-rpc.png',
							label: 'MetaMask browser extension Edit network page with a custom Ethereum RPC set',
							lastRetrieved: '2026-09-28',
						},
						{
							file: 'public/references/wallets/metamask/screenshots/2026-09-28-metamask-mobile-add-network.png',
							label: 'MetaMask mobile app Add a network form with an RPC URL field',
							lastRetrieved: '2026-09-28',
						},
						{
							explanation: 'MetaMask supports custom RPCs and sends transactions directly to them.',
							url: [
								{
									label: 'Browser extension only uses Smart Transactions on RPCs MetaMask allows',
									url: 'https://github.com/MetaMask/metamask-extension/blob/795627f6e64b74bc461409d24f9aed7b9f7cc6c4/shared/lib/selectors/smart-transactions.ts#L172-L202',
								},
								{
									label:
										"Browser extension only uses MetaMask's relay when gas is paid with an ERC-20 token or sponsored",
									url: 'https://github.com/MetaMask/metamask-extension/blob/795627f6e64b74bc461409d24f9aed7b9f7cc6c4/app/scripts/lib/transaction/hooks/delegation-7702-publish.ts#L125-L132',
								},
								{
									label: 'Mobile app only uses Smart Transactions on RPCs MetaMask allows',
									url: 'https://github.com/MetaMask/metamask-mobile/blob/fb064d202bc62b00c153c78a63d1de2bbd8f2765/app/util/smart-transactions/index.ts#L93-L113',
								},
								{
									label:
										"Mobile app only uses MetaMask's relay when gas is paid with an ERC-20 token or sponsored",
									url: 'https://github.com/MetaMask/metamask-mobile/blob/fb064d202bc62b00c153c78a63d1de2bbd8f2765/app/util/transactions/hooks/delegation-7702-publish.ts#L156-L163',
								},
								{
									label:
										'For sends paid in ETH, MetaMask skips the relay and broadcasts the transaction through the RPC',
									url: 'https://github.com/MetaMask/core/blob/e7b5a1b00b478fee51f7ade82ae90bccc2a68469/packages/transaction-controller/src/TransactionController.ts#L4478-L4486',
								},
								{
									label: 'Transactions get routed to the custom RPC',
									url: 'https://github.com/MetaMask/core/blob/e7b5a1b00b478fee51f7ade82ae90bccc2a68469/packages/transaction-controller/src/utils/provider.ts#L68-L79',
								},
								{
									label: 'Transactions are submitted with `eth_sendRawTransaction`',
									url: 'https://github.com/MetaMask/core/blob/e7b5a1b00b478fee51f7ade82ae90bccc2a68469/packages/transaction-controller/src/TransactionController.ts#L3262-L3267',
								},
							],
						},
					],
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: featureSupported,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					[TransactionSubmissionL2Type.opStack]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					ref: [
						{
							file: 'public/references/wallets/metamask/screenshots/2026-09-28-metamask-browser-network-list.png',
							label: 'MetaMask browser extension network picker listing Base, Arbitrum and OP',
							lastRetrieved: '2026-09-28',
						},
						{
							file: 'public/references/wallets/metamask/screenshots/2026-09-28-metamask-mobile-network-list.png',
							label: 'MetaMask mobile app Networks list with Base, Arbitrum and OP enabled',
							lastRetrieved: '2026-09-28',
						},
						{
							explanation:
								"Arbitrum and OP Stack transactions only go to the network's sequencer. The app has no way to submit them via Ethereum.",
							url: [
								{
									label: "Transactions are sent to the network's RPC",
									url: 'https://github.com/MetaMask/core/blob/e7b5a1b00b478fee51f7ade82ae90bccc2a68469/packages/transaction-controller/src/utils/provider.ts#L68-L79',
								},
							],
						},
					],
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported({
					ref: [
						{
							explanation:
								'MetaMask discloses its built-in swap fee (0.875%) as a percentage inside the Rate info tooltip, revealed by hovering over the info icon. The network fee is shown by default, but the wallet fee is not.',
							file: 'public/references/wallets/metamask/screenshots/2026-07-27-metamask-swap-rate.png',
							label:
								'MetaMask swap confirmation screen showing the 0.875% MetaMask fee disclosed via the Rate info tooltip',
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
							units: nonEmptySet(WalletServiceFeeDisplayUnit.PERCENTAGE),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
				erc20L1Transfer: supported({
					ref: [],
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
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
					},
				}),
				ethL1Transfer: supported({
					ref: [],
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
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
					},
				}),
				uniswapUSDCToEtherSwap: supported({
					ref: [],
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
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: null,
						},
					},
				}),
			},
			orderflowPractices: {
				disclosure: {
					ref: {
						explanation:
							'The swap review screen shows the rate, network fee, slippage, price impact, minimum received, and MetaMask fee, but does not mention that the transaction is routed through Smart Transactions or auctioned to block builders.',
						file: 'public/references/wallets/metamask/screenshots/2026-09-08-metamask-swap-review.png',
						label: 'MetaMask swap review screen',
					},
					afterSingleAction: OrderflowDisclosureLevel.NONE,
					byDefault: OrderflowDisclosureLevel.NONE,
				},
				practicesPage: supported({
					ref: {
						explanation:
							'The Smart Transactions support article explains that Smart Transactions is on by default and works by auctioning transactions to a network of trusted block builders, who may profit from some transactions without changing the trade price. It documents how to turn the feature off, but does not name the builders. It only notes that transactions appear on block explorers once confirmed.',
						url: 'https://support.metamask.io/manage-crypto/transactions/smart-transactions/',
					},
					contents: {
						documentsHowToChangeDefaults: true,
						explainsDefaultOrderflowAuctioning: true,
						listsEntitiesAndWhatTheyDo: false,
						onchainVerification: OnchainVerificationDocumentation.NO_METHOD_DOCUMENTED,
						pageLastUpdated: '2026-09-30',
					},
				} satisfies MustRef<{ contents: OrderflowPracticesPageContents }>),
				userCanRemoveAuctioning: supported({
					ref: {
						explanation:
							'Smart Transactions can be turned off in Settings > Transactions on the extension and Settings > Advanced on mobile. Setting a custom RPC for a supported network also overrides it.',
						url: 'https://support.metamask.io/manage-crypto/transactions/smart-transactions/',
					},
				}),
			},
			releaseTransparency: {
				artifactSigning: supported<ArtifactSigningDetails>({
					ref: [
						{
							explanation:
								'The release workflow attests build provenance for each artifact via `actions/attest-build-provenance`.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/.github/workflows/publish-release-from-release-head.yml#L138-L260',
						},
						{
							explanation:
								'Before upload to the Chrome Web Store, the attestation is verified with `gh attestation verify` against the publishing workflow and release-branch source ref.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/.github/workflows/upload-extension-to-cws.yml#L53,L340-L353',
						},
					],
					publication: 'SIGSTORE_REKOR',
					signer: 'BUILD_INFRA_IDENTITY',
				}),
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							explanation:
								'The repo pins a `yarn.lock` lockfile committed alongside `package.json`.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/package.json#not-line-specific',
						},
						{
							explanation: 'CI lints the lockfile and checks yarn resolutions on every run.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/.github/workflows/repository-health-checks.yml#L37-L47',
						},
					],
				}),
				dependencySandboxing: {
					[Variant.BROWSER]: supported({
						ref: [
							{
								explanation:
									'Production `build` and `dist` scripts run webpack under LavaMoat, enforcing a per-package policy on bundled dependencies.',
								url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/package.json#L49-L51',
							},
							{
								explanation:
									'Committed LavaMoat policies (with overrides) for each build type define what each dependency may access.',
								url: 'https://github.com/MetaMask/metamask-extension/tree/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/lavamoat/webpack',
							},
						],
					}),
					[Variant.MOBILE]: null,
				},
				dependencyVulnerabilityScanning: supported({
					ref: [
						{
							explanation:
								'CI runs `yarn audit` against a baseline artifact on every PR/push/cron, failing PRs on new production moderate+ advisories.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/.github/workflows/repository-health-checks.yml#L63-L132',
						},
						{
							explanation: 'A dedicated static security code scanner runs on push and PR.',
							url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/.github/workflows/security-code-scanner.yml#not-line-specific',
						},
					],
				}),
				hasPublicChangelog: supported({
					ref: {
						explanation:
							'The repo maintains a publicly accessible `CHANGELOG.md`, validated by CI on every run.',
						url: 'https://github.com/MetaMask/metamask-extension/blob/2be47e1c8d2ba00d3c24bad8d2723afbb238d38f/CHANGELOG.md#not-line-specific',
					},
				}),
				hermeticBuilds: notSupported,
				repositoryChangeControls: {
					ref: [
						{
							explanation:
								'Ruleset on the default branch requiring PR review before merge and blocking force pushes.',
							label: 'Default Branch - Require Pull Request, Restrict Force Push',
							url: 'https://github.com/MetaMask/metamask-extension/rules/833719',
						},
						{
							explanation:
								'Ruleset requiring changes to main to pass through a merge queue with required status checks.',
							label: 'Merge Queue Main',
							url: 'https://github.com/MetaMask/metamask-extension/rules/11609401',
						},
						{
							explanation: 'Ruleset blocking updates/deletion of tags, keeping them immutable.',
							label: 'Tag Ruleset - Block Updating Tags',
							url: 'https://github.com/MetaMask/metamask-extension/rules/895542',
						},
						{
							explanation: 'Ruleset blocking deletion of release-candidate branches.',
							label: 'Release Candidate (Restrict Deletions)',
							url: 'https://github.com/MetaMask/metamask-extension/rules/4683630',
						},
						{
							explanation: 'Ruleset blocking force pushes to release-candidate branches.',
							label: 'Release Candidate (Restrict Force Push)',
							url: 'https://github.com/MetaMask/metamask-extension/rules/18725950',
						},
					],
					branchDeletionBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					forcePushBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					requiredChecks: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					requiredReview: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					tagsImmutable: RepositoryChangeControlState.VERIFIABLY_PRESENT,
				},
				// MetaMask rebuilds and compares its own Firefox releases, but the harness
				// and reviewer instructions are private so it can't be independently
				// reproduced. The mobile app publishes no reproducible-build tooling at all.
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: supported({
			ref: refTodo,
			atomicMultiTransactions: featureSupported,
		}),
	},
	overrides: {
		attributes: {
			security: {
				scamPrevention: {
					note: mdParagraph(`
						MetaMask collaborated with Blockaid to create a
						[privacy-preserving security feature](https://metamask.io/news/metamask-security-alerts-by-blockaid-the-new-normal-for-a-safer-transaction)
						that simulates transactions and alerts users to malicious apps without
						sharing transaction data with parties outside of Consensys.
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
