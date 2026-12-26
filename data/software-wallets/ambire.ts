import { mattmatt } from '@/data/contributors/0xmattmatt'
import { jiojosbg } from '@/data/contributors/jiojosbg'
import { minimalsm } from '@/data/contributors/minimalsm'
import { nconsigny } from '@/data/contributors/nconsigny'
import { polymutex } from '@/data/contributors/polymutex'
import { ren2140 } from '@/data/contributors/ren2140'
import { superkalo } from '@/data/contributors/superkalo'
import type { SoftwareWallet } from '@/data/software-wallets'
import { overrideCoinspect } from '@/schema/coinspect'
import type { WalletAnalytics } from '@/schema/features'
import { AccountType, TransactionGenerationCapability } from '@/schema/features/account-support'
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
	type BugBountyProgramImplementation,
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
import {
	ChainDataVerification,
	EthereumL1ChainData,
	EthereumL1LightClient,
	type EthereumL1LightClientSupport,
} from '@/schema/features/security/light-client'
import type {
	ContractTransactionWarning,
	ScamUrlWarning,
	SendTransactionWarning,
} from '@/schema/features/security/scam-alerts'
import type { SecurityAudit } from '@/schema/features/security/security-audits'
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
import { TransactionSubmissionL2Support } from '@/schema/features/self-sovereignty/transaction-submission'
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
import { type ArtifactSigningDetails } from '@/schema/features/transparency/release-transparency'
import { type References, refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import { zeroXBow } from '../entities/0xbow'
import { ambireEntity } from '../entities/ambire'
import { biconomy } from '../entities/biconomy'
import { citrea } from '../entities/citrea'
import { github } from '../entities/github'
import { hunterSecurity } from '../entities/hunter-security'
import { lifi } from '../entities/lifi'
import { monad } from '../entities/monad'
import { pashov } from '../entities/pashov-audit-group'
import { pimlico } from '../entities/pimlico'
import { sentry } from '../entities/sentry'
import { ambireAccountContract } from '../wallet-contracts/ambire-account'
import { ambireDelegatorContract } from '../wallet-contracts/ambire-delegator'
import ambireRawExtManifest from './manifests/ambire/ehgjhhccekdedpbkifaojjaefeohnoea.manifest.json'

const v2Audits: SecurityAudit[] = [
	{
		ref: 'https://github.com/AmbireTech/ambire-common/blob/4be3dfec816cdd11039c1d260943a1a98affdc92/audits/Pashov-Ambire-third-security-review.md#not-line-specific',
		auditDate: '2024-01-26',
		auditor: pashov,
		codeSnapshot: {
			commit:
				'https://github.com/AmbireTech/ambire-common/tree/da3ba641a004d1f0143a20ddde48049b619431ad',
			date: '2023-11-08',
		},
		unpatchedFlaws: 'ALL_FIXED',
		variantsScope: { [Variant.BROWSER]: true },
	},
	{
		ref: 'https://github.com/AmbireTech/ambire-common/blob/2bf3233cd22c28eca7f87a6ef997325936ca3214/audits/Ambire-EIP-7702-Update-Hunter-Security-Audit-Report-0.1.pdf#binary-file',
		auditDate: '2025-02-20',
		auditor: hunterSecurity,
		codeSnapshot: {
			commit:
				'https://github.com/AmbireTech/ambire-common/commit/de88e26041db8777468f384e56d5ad0cb96e29a5',
			date: '2025-02-17',
		},
		unpatchedFlaws: 'NONE_FOUND',
		variantsScope: { [Variant.BROWSER]: true },
	},
]

const dataLeakReferences: Record<string, References> = {
	ambire: [
		{
			explanation:
				"All RPC traffic for default chains passes through Ambire's proxy - Invictus RPC",
			url: 'https://invictus.ambire.com',
		},
		{
			explanation:
				"Token prices and additional token info are fetched from Ambire's 'cena' service.",
			url: 'https://cena.ambire.com',
		},
		{
			explanation:
				"Ambire's backend is responsible for features such as the Gas Tank, Velcro (for finding your tokens), finding linked account and others.",
			url: 'https://relayer.ambire.com',
		},
		{
			explanation:
				'Ambire does a single batch request for token discovery on multiple chains for a single account. This feature utilizes the Ambire relayer.',
			lastRetrieved: '2025-07-28',
			urls: [
				{
					label: 'A single account-network pair is queued',
					url: 'https://github.com/AmbireTech/ambire-common/blob/729f19c91bf07d49b78f22dcf30822c88587bd2a/src/libs/portfolio/portfolio.ts#L146-L150',
				},
				{
					label:
						"All the queued requests are batched. Since the debounce time is 0, only queue elements requested 'at the same time' get batched together",
					url: 'https://github.com/AmbireTech/ambire-common/blob/729f19c91bf07d49b78f22dcf30822c88587bd2a/src/libs/portfolio/batcher.ts#L143',
				},
			],
		},
		{
			explanation: "Ambire's NFT CDN is responsible for fetching NFT media.",
			url: 'https://nftcdn.ambire.com',
		},
	],
	biconomy: [
		{
			explanation: 'Biconomy is used as a Bundler.',
			url: 'https://bundler.biconomy.io',
		},
	],
	github: [
		{
			explanation: 'Used for static content and info lists.',
			url: ['https://raw.githubusercontent.com', 'https://github.com', 'https://api.github.com'],
		},
	],
	lifi: [
		{
			explanation: 'Ambire uses LiFi as bridge and swap API.',
			url: 'https://li.quest',
		},
	],
	pimlico: [
		{
			explanation: 'Pimlico is used as a Bundler and gas estimation helper.',
			url: 'https://api.pimlico.io',
		},
	],
}

const scamAlertsAndSendTxWarningRefs: WithRef<{}>['ref'] = [
	{
		explanation:
			'When interacting with a new address, the extension fetches info about that address from an external Ambire API.',
		lastRetrieved: '2026-01-29',
		urls: [
			{
				label: 'Implementation',
				url: 'https://github.com/AmbireTech/ambire-common/blob/2216ea165a56b01ccb76ab2895fa1295577af10e/src/controllers/phishing/phishing.ts#not-line-specific',
			},
		],
	},
	{
		explanation:
			'When attempting to send tokens via the built-in interface, Ambire displays warning based on the time since last transfer.',
		lastRetrieved: '2026-01-29',
		url: {
			label: 'Implementation',
			url: 'https://github.com/AmbireTech/ambire-common/blob/389365fa505b4a32ac378bdf64d59752160ae8eb/src/services/validations/validate.ts#L122-L133',
		},
	},
]

export const ambire: SoftwareWallet = {
	metadata: {
		id: 'ambire',
		displayName: 'Ambire',
		tableName: 'Ambire',
		coinspectId: 'ambire',
		contributors: [jiojosbg, nconsigny, mattmatt, polymutex, ren2140, minimalsm, superkalo],
		iconExtension: 'svg',
		lastUpdated: '2026-12-02',
		urls: {
			docs: ['https://help.ambire.com/hc/en-us'],
			extensions: [
				'https://chromewebstore.google.com/detail/ambire-web3-wallet/ehgjhhccekdedpbkifaojjaefeohnoea',
			],
			repositories: ['https://github.com/AmbireTech/extension'],
			socials: {
				discord: 'https://discord.com/invite/ambire',
				reddit: 'https://www.reddit.com/r/Ambire_Wallet/',
				telegram: 'https://t.me/AmbireOfficial',
				x: 'https://x.com/ambire',
				youtube: 'https://www.youtube.com/@AmbireTech',
			},
			websites: ['https://www.ambire.com'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eip7702,
			eip7702: supported({
				ref: {
					explanation:
						'Ambire is AA wallet by default. With the introduction of EIP-7702 it allows you to use your existing EOA just like you would use any smart account wallet!',
					url: 'https://blog.ambire.com/eip-7702-wallet/',
				},
				contract: ambireDelegatorContract,
			}),
			eoa: supported({
				ref: [
					{
						explanation:
							'Ambire derives accounts from a standard seed phrase, and users can view both the phrase and individual private keys.',
						url: [
							{
								label: 'Standard derivation path',
								url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/consts/derivation.ts#L1-L6',
							},
							{
								label: 'BIP-39 seed phrase generation',
								url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/libs/entropyGenerator/entropyGenerator.ts#L33-L39',
							},
							{
								label: 'Key derivation from the seed phrase',
								url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/libs/keyIterator/keyIterator.ts#L22-L39',
							},
							{
								label: 'Derivation path assigned to a new seed phrase',
								url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/controllers/keystore/keystore.ts#L709-L717',
							},
						],
					},
					{
						file: 'public/references/wallets/ambire/screenshots/2026-09-26-ambire-seed-phrase-export.png',
						label: 'Seed phrase export',
					},
					{
						file: 'public/references/wallets/ambire/screenshots/2026-09-26-ambire-private-key-export.png',
						label: 'Private key export',
					},
				],
				canExportPrivateKey: true,
				keyDerivation: {
					type: 'BIP32',
					canExportSeedPhrase: true,
					derivationPath: 'BIP44',
					seedPhrase: 'BIP39',
				},
			}),
			mpc: notSupported,
			rawErc4337: supported({
				ref: {
					explanation: 'Ambire supports ERC-4337 smart contract wallets',
					url: 'https://github.com/AmbireTech/ambire-common/blob/4cce586884a8224a8ea2a696150207ad37680dc9/contracts/AmbireAccount.sol#not-line-specific',
				},
				contract: ambireAccountContract,
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
			}),
			safe: supported({
				ref: {
					explanation: 'Ambire Extension Now Supports Safe Accounts',
					url: 'https://blog.ambire.com/ambire-supports-safe-accounts/',
				},
				canDeployNew: false,
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration: TransactionGenerationCapability.RELYING_ON_EXTERNAL_API,
				supportedOwners: 'ANY_NUMBER_OF_SIGNERS',
				tokenTransferTransactionGeneration: TransactionGenerationCapability.RELYING_ON_EXTERNAL_API,
			}),
		},
		addressResolution: {
			ref: {
				explanation: 'Ambire supports sending funds to ENS names using onchain data.',
				url: [
					{
						label: 'Browser extension looking up a recipient name',
						url: 'https://github.com/AmbireTech/extension/blob/3f6c7af91fde4c056da96ff9ede5c39f53ed7083/src/common/hooks/useAddressInput/useAddressInput.tsx#L149',
					},
					{
						label: 'Browser extension uses the Ethereum RPC to look up ENS names',
						url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/services/nameResolvers/resolvers/EnsCompatibleResolver.ts#L84-L104',
					},
				],
			},
			chainSpecificAddressing: {
				erc7828: notSupportedWithRef({
					ref: {
						explanation: "Ambire doesn't support ERC-7828 names.",
						file: 'public/references/wallets/ambire/screenshots/2026-10-04-ambire-browser-erc7828-rejected.png',
						label: 'Browser extension fails to resolve an ERC-7828 name',
					},
				}),
				erc7831: notSupportedWithRef({
					ref: {
						explanation: "Ambire doesn't support ERC-7831 names.",
						file: 'public/references/wallets/ambire/screenshots/2026-10-04-ambire-browser-erc7831-rejected.png',
						label: 'Browser extension fails to resolve an ERC-7831 name',
					},
				}),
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
					ref: {
						explanation: 'All fees are displayed when agreeing to the bridge',
						url: 'https://www.ambire.com/',
					},
					feesLargerThan1bps: {
						ref: [],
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
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.PERCENTAGE),
						},
					},
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupported,
			},
			crossChainBalances: {
				ref: {
					explanation:
						'Ambire supports filtering by token name and chain, as well as displaying the total balance from the resulting tokens',
					label: 'Implementation of token filtering by name',
					url: 'https://github.com/AmbireTech/extension/blob/851dc597dbe02143876ccc9f013d25cce9b20a51/src/common/modules/dashboard/components/Tokens/Tokens.tsx#L89-L106',
				},
				ether: supported({
					ref: {
						explanation: 'Ambire supports filtering by token name.',
						label: 'Implementation of token filtering by name',
						url: 'https://github.com/AmbireTech/extension/blob/851dc597dbe02143876ccc9f013d25cce9b20a51/src/common/modules/dashboard/components/Tokens/Tokens.tsx#L89-L106',
					},
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				}),
				globalAccountValue: featureSupported,
				perChainAccountValue: featureSupported,
				usdc: supported({
					ref: {
						explanation: 'Ambire supports filtering by token name.',
						url: 'https://www.ambire.com/',
					},
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				}),
			},
		},
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					explanation: "Ambire executes generic RPC requests to get user's balance and ENS.",
					label: 'List of RPCs Ambire uses for default chains',
					url: [
						'https://github.com/AmbireTech/ambire-common/blob/22678d08810b6f28fa55886c4214d3bc54260d1f/src/consts/networks.ts#not-line-specific',
						'https://github.com/AmbireTech/ambire-common/blob/e3a749a1cb2e4bf098b18e547b363a1931a81d29/src/services/ensDomains/ensDomains.ts#not-line-specific',
						'https://github.com/AmbireTech/ambire-common/blob/362e2dc1e2e769d23f5de1717b66ff295c8e91bc/src/libs/portfolio/getOnchainBalances.ts#not-line-specific',
					],
				},
				{
					explanation:
						'Ambire lets you customize the chain provider before any request is made to it.',
					label: 'Ambire tweet announcing onboarding-time chain provider configuration',
					url: ['https://x.com/ambire/status/2016861388103373134'],
				},
			],
			customChainRpcEndpoint: featureSupported,
			l1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_BEFORE_ANY_REQUEST,
				withNoConnectivityExceptL1RPCEndpoint: {
					accountCreation: featureSupported,
					accountImport: featureSupported,
					erc20BalanceLookup: featureSupported,
					erc20TokenSend: featureSupported,
					etherBalanceLookup: featureSupported,
				},
			}),
			nonL1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_BEFORE_ANY_REQUEST,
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
					crossChainGas: featureSupported,
					walletSponsored: featureSupported,
				},
			},
		},
		integration: {
			browser: {
				ref: {
					url: 'https://github.com/AmbireTech/extension/blob/104b0a29114a2133c19dcb833c7425de096fbb92/src/web/extension-services/background/background.ts#not-line-specific',
				},
				'1193': featureSupported,
				'2700': featureSupported,
				'6963': featureSupported,
			},
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: 'https://github.com/AmbireTech/extension/blob/82c86aa342b85ece2afbe3689a5b52be9c6e1ff9/LICENSE#not-line-specific',
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: [
				{
					explanation: 'Ambire raised $2.5M in a round led by LAUNCHub Ventures in December 2021.',
					label: 'We raised $2.5m in funding for Ambire Wallet',
					url: 'https://blog.ambire.com/we-raised-2-5m-in-funding-for-ambire-wallet/',
				},
				{
					explanation:
						'Ambire was one of 18 projects awarded an Ethereum Foundation account abstraction grant in 2023.',
					label: 'Ambire wins an EF account abstraction grant 2023',
					url: 'https://blog.ambire.com/ambire-wins-an-ef-aa-grant/',
				},
				{
					explanation: 'Ambire charges 0.5% on swaps and bridges.',
					label: 'Ambire governance proposal: swap and bridge fee increase',
					url: 'https://blog.ambire.com/swap-bridge-fee-increase/',
				},
				{
					explanation:
						'A public sale on Huobi in January 2022 offered 6 million $WALLET, 0.6% of the supply, at $0.03.',
					label: 'Announcing the $WALLET token',
					url: 'https://blog.ambire.com/announcing-the-wallet-token/',
				},
				{
					explanation:
						'723.9 million $WALLET are circulating of a 1 billion maximum supply, a float of about 72%, as of August 2026.',
					url: 'https://www.coingecko.com/en/coins/ambire-wallet',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: true,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: true,
				hiddenConvenienceFees: false,
				publicOffering: true,
				selfFunded: true,
				transparentConvenienceFees: true,
				ventureCapital: true,
			},
		},
		multiAddress: featureSupported,
		privacy: {
			analytics: {
				crashReports: supported<WalletAnalytics>({
					ref: [
						{
							explanation:
								'Ambire integrates Sentry for anonymous crash/error reporting in the web extension context.',
							url: 'https://github.com/AmbireTech/extension/blob/5942801f127d41d25170ef079e94aa64eb606210/src/common/config/analytics/CrashAnalytics.web.ts#not-line-specific',
						},
						{
							explanation:
								'Sentry is initialized in the background service worker, and events are only sent when crash analytics are enabled.',
							url: 'https://github.com/AmbireTech/extension/blob/104b0a29114a2133c19dcb833c7425de096fbb92/src/web/extension-services/background/background.ts#not-line-specific',
						},
						{
							explanation:
								'Ambire provides a user toggle for enabling/disabling crash analytics in settings.',
							url: 'https://github.com/AmbireTech/extension/blob/b4e45b584754694555d433a52e8aab8f4e0ac539/src/common/modules/settings/components/General/CrashAnalyticsControlOption/CrashAnalyticsControlOption.tsx#not-line-specific',
						},
					],
					entity: sentry,
					// Ambire enables anonymous crash reporting by default (except dev/Firefox).
					policy: CollectionPolicy.BY_DEFAULT,
				}),
				usage: notSupported,
			},
			appIsolation: {
				[Variant.BROWSER]: {
					createInAppConnectionFlow: notSupported,
					erc7846WalletConnect: notSupported,
					ethAccounts: supported({
						ref: refTodo,
						defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
					}),
					useAppSpecificLastConnectedAddresses: notSupported,
				},
				[Variant.MOBILE]: null,
				[Variant.DESKTOP]: null,
			},
			dataCollection: {
				[UserFlow.INSTALL]: { collected: [] },
				[UserFlow.NATIVE_SWAP]: {
					collected: [
						{
							ref: dataLeakReferences.lifi,
							byEntity: lifi,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [DataCollectionPurpose.ASSET_METADATA],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.ONBOARDING_NEW]: {
					collected: [
						{
							ref: dataLeakReferences.ambire,
							byEntity: ambireEntity,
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
							ref: refTodo,
							byEntity: monad,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: refTodo,
							byEntity: citrea,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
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
				[UserFlow.ONBOARDING_IMPORT]: {
					collected: [
						{
							ref: dataLeakReferences.ambire,
							byEntity: ambireEntity,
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
							ref: refTodo,
							byEntity: monad,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
						{
							ref: refTodo,
							byEntity: citrea,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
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
				[UserFlow.SEND_ETHER]: {
					collected: [],
				},
				[UserFlow.SEND_USDC]: {
					collected: [
						{
							ref: dataLeakReferences.ambire,
							byEntity: ambireEntity,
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
					],
				},
				[UserFlow.APP_CONNECTION]: {
					collected: [],
				},
				[UserFlow.MAKE_TRANSACTION]: {
					collected: [
						{
							ref: dataLeakReferences.ambire,
							byEntity: ambireEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.pimlico,
							byEntity: pimlico,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.TRANSACTION_BROADCAST],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.biconomy,
							byEntity: biconomy,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.TRANSACTION_BROADCAST],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.UNCLASSIFIED]: {
					collected: [
						{
							ref: dataLeakReferences.github,
							byEntity: github,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: null,
							},
							purposes: [
								DataCollectionPurpose.UPDATE_CHECKING,
								DataCollectionPurpose.STATIC_ASSETS,
							],
							role: EntityRole.OPERATOR,
						},
						// ENS resolution when the user opens the wallet
						{
							ref: dataLeakReferences.ambire,
							byEntity: ambireEntity,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES,
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
					],
				},
			},
			privacyPolicy: 'https://www.ambire.com/Ambire%20ToS%20and%20PP%20(26%20November%202021).pdf',
			transactionPrivacy: {
				defaultFungibleTokenTransferMode: 'PUBLIC',
				[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
				[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
				[PrivateTransferTechnology.PRIVACY_POOLS]: supported({
					ref: [
						{
							file: 'public/references/wallets/ambire/screenshots/2026-12-02-ambire-send-public-private-toggle.png',
							label: 'Browser extension send screen with Public and Private transfer options',
						},
						{
							file: 'public/references/wallets/ambire/screenshots/2026-12-02-ambire-privacy-pools-rage-quit.png',
							label: 'Browser extension private ETH balance with Rage quit option',
						},
						{
							file: 'public/references/wallets/ambire/screenshots/2026-12-02-ambire-privacy-pools-transfer-privacy-details.png',
							label: 'Transfer privacy details advising to wait at least a day after depositing',
						},
						{
							file: 'public/references/wallets/ambire/screenshots/2026-12-02-ambire-privacy-pools-usdc-deposit.png',
							label: 'Send screen depositing USDC into the private account',
						},
						{
							file: 'public/references/wallets/ambire/screenshots/2026-12-03-ambire-privacy-pools-send-through-relayer.png',
							label: 'Send through screen with 0xBow selected as the default relayer',
						},
						{
							label: 'The two relayer options offered for private transfers',
							url: 'https://github.com/AmbireTech/extension/blob/d88f61391e82c7188278fc0ded43199780d3784f/src/web/modules/privacy-pools/components/PrivacyPoolsBroadcasterBottomSheet/PrivacyPoolsBroadcasterBottomSheet.tsx#L46-L61',
						},
						{
							label: 'Default relayer for private transfers',
							url: 'https://github.com/AmbireTech/ambire-common/blob/cf34582591db0befa38eed79bbc6365439acd28a/src/consts/privacyPools.ts#L228-L232',
						},
					],
					capabilities: {
						etherL1Pool: featureSupported,
						importDeposits: notSupported,
						ragequit: featureSupported,
						usdcL1Pool: featureSupported,
						warnAboutSuccessiveOperations: featureSupported,
						withdrawalWithoutRelayer: notSupported,
						withdrawalWithRelayer: supported({
							customizableRelayer: notSupported,
							defaultRelayer: zeroXBow,
							relayerLearnsUserIpAddress: true,
						}),
					},
					depositData: {
						type: 'LOCAL_ONLY',
						exportable: notSupported,
					},
				}),
				[PrivateTransferTechnology.RAILGUN]: notSupported,
			},
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				drills: notSupported,
				// Supported in v1 but not v2.
				guardianRecovery: notSupported,
			},
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: [
					{
						explanation: 'As from August 2025, this bug bounty program is no longer active.',
						url: 'https://blog.ambire.com/ambire-x-immunefy-bug-bounty-audit-our-code-and-earn-rewards/',
					},
				],
				availability: BugBountyProgramAvailability.INACTIVE,
				coverageBreadth: 'FULL_SCOPE',
				dateStarted: '2021-12-17' as const,
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.SELF_HOSTED,
				rewards: notSupported,
				upgradePathAvailable: false,
			}),
			duressResistance: {
				basicUnlock: {
					ref: refTodo,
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
			hardwareWalletSupport: {
				ref: [
					{
						explanation:
							'You can natively sign transactions with Ledger, Trezor, or GridPlus Lattice1 in Ambire.',
						url: 'https://www.ambire.com/',
					},
					{
						explanation:
							'Ambire additionally supports the Keystone and Keycard hardware wallets via QR-code signing through its "Connect QR wallet" flow. The wallet\'s QR hardware-wallet registry lists Keystone and Keycard.',
						url: 'https://github.com/AmbireTech/extension/blob/2a5bfb52fc07d6ab23a30aed001cade45dde6824/src/common/modules/hardware-wallets/qr/wallets/index.ts#not-line-specific',
					},
					{
						file: 'public/references/wallets/ambire/screenshots/2026-07-22-ambire-qr-hardware-wallets.png',
						label: 'Ambire "Connect QR wallet" flow, showing Keystone and Keycard',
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
					[HardwareWalletType.KEYCARD]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.QR],
					}),
				},
			},
			keysHandling: {
				ref: {
					explanation: "The browser extension generates the recovery phrase on the user's device.",
					url: [
						{
							label: 'Browser extension new-wallet flow',
							url: 'https://github.com/AmbireTech/extension/blob/e7575c1c35d8a69bfb5a5b8173199c927036fddb/src/common/modules/auth/hooks/useCreateNewSeedAccount/useCreateNewSeedAccount.ts#L29-L35',
						},
						{
							label: 'The extension pins this ambire-common commit',
							url: 'https://github.com/AmbireTech/extension/tree/e7575c1c35d8a69bfb5a5b8173199c927036fddb/src',
						},
						{
							label: 'Background process creates the new recovery phrase',
							url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/controllers/main/main.ts#L2165-L2177',
						},
						{
							label: 'Keystore generates the phrase',
							url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/controllers/keystore/keystore.ts#L709-L711',
						},
						{
							label: 'Recovery-phrase generation from local randomness',
							url: 'https://github.com/AmbireTech/ambire-common/blob/7b1a7ac5ea1be15e6225f2a0a02998c068b97d79/src/libs/entropyGenerator/entropyGenerator.ts#L33-L39',
						},
					],
				},
				keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
				multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
			},
			lightClient: {
				ethereumL1: supported<WithRef<EthereumL1LightClientSupport>>({
					ref: {
						explanation:
							'Ambire can verify Ethereum L1 data through the Colibri Stateless light client, which checks RPC responses against Merkle proofs and zero-knowledge proofs of the sync committee. Verification is off by default and is turned on per network (Ethereum and Gnosis) in the network settings. Once turned on, it verifies the token balances shown in the portfolio and the address a name (e.g. ENS) resolves to. Transaction history, transaction simulations and token metadata are read from the RPC provider without verification. By default, prices, swap quotes and bridge quotes come from offchain APIs.',
						lastRetrieved: '2026-12-21',
						urls: [
							{
								label: 'Colibri provider requires verified responses with zero-knowledge proofs',
								url: 'https://github.com/AmbireTech/ambire-common/blob/b6449e735fd48165674ea1f810e3cb930e308cae/src/services/provider/colibri.ts#L17-L47',
							},
							{
								label: 'Colibri is off by default in the network settings',
								url: 'https://github.com/AmbireTech/extension/blob/4eb37040e8a275d508bf5b5413539fa5d6f508a7/src/common/modules/settings/components/Networks/NetworkForm/NetworkForm.tsx#L295',
							},
							{
								label: 'Networks with Colibri verification (Ethereum and Gnosis)',
								url: 'https://github.com/AmbireTech/ambire-common/blob/b6449e735fd48165674ea1f810e3cb930e308cae/src/libs/networks/colibri.ts#L3-L15',
							},
							{
								label:
									'Portfolio balances are verified only when Colibri is on, and not during simulations',
								url: 'https://github.com/AmbireTech/ambire-common/blob/b6449e735fd48165674ea1f810e3cb930e308cae/src/controllers/portfolio/portfolio.ts#L1899',
							},
							{
								label: 'Only token balances are compared against Colibri, not token metadata',
								url: 'https://github.com/AmbireTech/ambire-common/blob/b6449e735fd48165674ea1f810e3cb930e308cae/src/controllers/verification/verification.ts#L245-L280',
							},
							{
								label: 'ENS and other domain names are cross-checked against Colibri',
								url: 'https://github.com/AmbireTech/ambire-common/blob/b6449e735fd48165674ea1f810e3cb930e308cae/src/controllers/domains/domains.ts#L272-L294',
							},
						],
					},
					[EthereumL1LightClient.colibri]: supported({
						[EthereumL1ChainData.balances]: ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
						[EthereumL1ChainData.nameResolution]: ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
						[EthereumL1ChainData.transactionHistory]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.transactionSimulation]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.tokenMetadata]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.quotes]: ChainDataVerification.NOT_READ_FROM_CHAIN,
					}),
				}),
			},
			passkeyVerification: notSupported,
			publicSecurityAudits: v2Audits,
			scamAlerts: {
				contractTransactionWarning: supported<WithRef<ContractTransactionWarning>>({
					ref: scamAlertsAndSendTxWarningRefs,
					contractRegistry: true,
					leaksContractAddress: true,
					leaksUserAddress: false,
					leaksUserIp: true,
					previousContractInteractionWarning: true,
					recentContractWarning: false,
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: {
						explanation:
							"Every 6 hours, Ambire downloads a list of publicly available known scam URLs from an external API. Then, it checks if the website you're connecting to is on that list. If it is, a warning is displayed.",
						lastRetrieved: '2025-04-02',
						urls: [
							{
								label: 'Implementation',
								url: 'https://github.com/AmbireTech/ambire-common/blob/2216ea165a56b01ccb76ab2895fa1295577af10e/src/controllers/phishing/phishing.ts#not-line-specific',
							},
						],
					},
					leaksUserAddress: false,
					leaksUserIp: false,
					leaksVisitedUrl: 'NO',
				}),
				sendTransactionWarning: overrideCoinspect(
					supported<SendTransactionWarning>({
						ref: scamAlertsAndSendTxWarningRefs,
						addressPoisoningDetection: true,
						leaksRecipient: true,
						leaksUserAddress: false,
						leaksUserIp: true,
						newRecipientWarning: true,
						userWhitelist: false, // address book is no sufficient in functionality for this flag
					}),
					{
						'WSR-THRE-002.v1':
							'Coinspect tested a known-malicious address (a Tornado Cash attacker), not a poisoned lookalike. addressPoisoningDetection is about lookalike addresses.',
					},
				),
				unlimitedApprovalWarning: notSupported,
			},
			securityBestPractices: {
				browser: {
					ref: refTodo,
					browserExtensionHardening: parseBrowserExtensionManifest(ambireRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: 'NOT_A_MOBILE_APP',
			},
			transactionLegibility: {
				ref: [
					{
						file: 'public/references/wallets/ambire/screenshots/2026-06-11-transaction_legibility_1.png',
						label: 'Transaction legibility screenshot 1',
					},
					{
						file: 'public/references/wallets/ambire/screenshots/2026-06-11-transaction_legibility_2.png',
						label: 'Transaction legibility screenshot 2',
					},
				],
				erc4361: supported({
					ref: {
						explanation: 'Ambire formats SIWE requests for easy readability.',
						file: 'public/references/wallets/ambire/screenshots/2026-07-24-ambire-erc4361-siwe.png',
						label: 'Ambire sign-in dialog for an ERC-4361 signature request',
					},
				}),
				erc7730: supported({
					ref: [
						{
							explanation: 'Ambire decodes a USDC approval, showing the spender, and amount.',
							file: 'public/references/wallets/ambire/screenshots/2026-09-23-ambire-erc7730-usdc-approval.png',
							label: 'Ambire transaction builder showing a decoded USDC approval',
						},
						{
							explanation:
								'Ambire decodes an Aave supply, showing the amount and collateral recipient.',
							file: 'public/references/wallets/ambire/screenshots/2026-09-23-ambire-erc7730-aave-supply.png',
							label: 'Ambire transaction builder showing a decoded Aave supply',
						},
						{
							explanation:
								'Ambire decodes the inner Aave supply call nested within a Safe{Wallet} transaction.',
							file: 'public/references/wallets/ambire/screenshots/2026-09-23-ambire-erc7730-safe-aave-supply.png',
							label: 'Ambire transaction builder showing a decoded Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'Ambire decodes each call of a batched USDC approval and Aave supply from an EOA.',
							file: 'public/references/wallets/ambire/screenshots/2026-09-23-ambire-erc7730-batch-approve-supply.png',
							label: 'Ambire transaction builder showing a decoded batched approve and supply',
						},
						{
							explanation:
								'Ambire decodes each inner call of a Safe{Wallet} MultiSend batching a USDC approval and Aave supply.',
							file: 'public/references/wallets/ambire/screenshots/2026-09-23-ambire-erc7730-safe-batch-approve-supply.png',
							label:
								'Ambire transaction builder showing a decoded Safe{Wallet} batched approve and supply',
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						{
							decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
						},
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
				}),
				erc8213: supported({
					ref: [
						{
							explanation:
								'Ambire shows the domain hash, message hash and EIP-712 digest for typed data signature requests, each with a copy button.',
							file: 'public/references/wallets/ambire/screenshots/2026-11-25-ambire-erc8213-eip712-digest.png',
							label: 'Ambire signature request showing ERC-8213 hashes and EIP-712 digest',
						},
						{
							explanation:
								'Ambire shows the ERC-8213 calldata digest above the decoded transaction data, with a copy button.',
							file: 'public/references/wallets/ambire/screenshots/2026-11-25-ambire-erc8213-calldata-digest.png',
							label: 'Ambire transaction builder showing the ERC-8213 calldata digest',
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_BY_DEFAULT,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.NOT_IN_UI,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_BY_DEFAULT,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.SHOWN_OPTIONALLY,
					},
					messageSigningLegibility: {
						[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.SHOWN_BY_DEFAULT,
						[MessageSigningDetails.DOMAIN_HASH]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[MessageSigningDetails.MESSAGE_HASH]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[MessageSigningDetails.EIP712_DIGEST]: DataDisplayOptions.SHOWN_OPTIONALLY,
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
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: {
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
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
						transactionOutcome: TransactionOutcome.EXPLAINED,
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
							'Ambire\'s built-in swap confirmation screen shows a separate "Approve" line above the swap action itself. Swapping 1 USDC for ETH via 1inch, the Approve amount is exactly "1 USDC", matching the swap amount.',
						file: 'public/references/wallets/ambire/screenshots/2026-09-08-ambire-swap-approve-exact-amount.png',
						label: 'Ambire swap confirmation screen showing an Approve step for exactly 1 USDC.',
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
							file: 'public/references/wallets/ambire/screenshots/2026-09-28-ambire-browser-network-settings.png',
							label:
								'Ambire browser extension Networks settings with a custom Ethereum RPC set, listing OP Mainnet, Base and Arbitrum',
							lastRetrieved: '2026-09-28',
						},
						{
							explanation: 'Ambire supports custom RPCs and sends transactions directly to them.',
							url: [
								{
									label: 'Browser extension can use a custom RPC for each network',
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/services/provider/getRpcProvider.ts#L42-L45',
								},
								{
									label: 'Ambire connects to each network through the custom RPC',
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/controllers/providers/providers.ts#L212-L215',
								},
								{
									label: 'Bypassing the Ambire bundler when paying gas with ETH',
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/libs/account/EOA7702.ts#L131-L159',
								},
								{
									label: 'Transactions get routed to the custom RPC',
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/controllers/signAccountOp/signAccountOp.ts#L3620-L3626',
								},
								{
									label: 'The signed transaction is broadcast through the custom RPC',
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/libs/broadcast/broadcast.ts#L298-L300',
								},
							],
						},
					],
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: featureSupported,
				},
				l2: {
					ref: [
						{
							file: 'public/references/wallets/ambire/screenshots/2026-09-28-ambire-browser-network-settings.png',
							label:
								'Ambire browser extension Networks settings with a custom Ethereum RPC set, listing OP Mainnet, Base and Arbitrum',
							lastRetrieved: '2026-09-28',
						},
						{
							explanation:
								"Arbitrum and OP Stack transactions only go to the network's sequencer. The app has no way to submit them via Ethereum.",
							url: [
								{
									label: "Browser extension sends the signed transaction through the network's RPC",
									url: 'https://github.com/AmbireTech/ambire-common/blob/1444b312e28be8271632e6d869d4b60598d908fe/src/controllers/signAccountOp/signAccountOp.ts#L3620-L3626',
								},
							],
						},
					],
					arbitrum: TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					opStack: TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported({
					ref: [],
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
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.PERCENTAGE),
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
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: supported<ArtifactSigningDetails>({
					ref: [
						{
							explanation:
								'Release files and a `SHA256SUMS` checksum list are published as an immutable GitHub release. GitHub signs a release attestation that covers the release tag and the digest of each file.',
							url: 'https://github.com/AmbireTech/extension/blob/903426c773b390a29d1f454310ffc03f5f6f4b2e/.github/workflows/publish-public-release.yml#L146-L153',
						},
						{
							explanation: 'The build writes the `SHA256SUMS` checksum list for the release files.',
							url: 'https://github.com/AmbireTech/extension/blob/903426c773b390a29d1f454310ffc03f5f6f4b2e/.github/workflows/build-extensions.yml#L359-L364',
						},
						{
							explanation:
								'Anyone can verify the release attestation with `gh release verify` and each file with `gh release verify-asset`.',
							url: 'https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/immutable-releases',
						},
					],
					publication: 'GITHUB_RELEASE',
					signer: 'BUILD_INFRA_IDENTITY',
				}),
				dependencyAgeGate: supported({
					ref: [
						{
							explanation:
								'CI checks every pull request and push to the main and release branches for new dependency versions.',
							url: 'https://github.com/AmbireTech/extension/blob/903426c773b390a29d1f454310ffc03f5f6f4b2e/.github/workflows/dependency-age-gate.yml#L39-L46',
						},
						{
							explanation:
								'The check fails when a new dependency version in `yarn.lock` was published to npm less than 14 days ago.',
							url: 'https://github.com/AmbireTech/extension/blob/903426c773b390a29d1f454310ffc03f5f6f4b2e/check-dep-age.js#L140-L165',
						},
					],
					minimumAgeDays: 14,
				}),
				dependencyLocking: supported({
					ref: [
						{
							explanation:
								'The `setup:ci` script enforces lockfile sync with `yarn install --frozen-lockfile`.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/package.json#not-line-specific',
						},
						{
							explanation: 'CI workflows execute `yarn setup:ci` before builds.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/.github/workflows/build-extensions.yml#not-line-specific',
						},
					],
				}),
				dependencySandboxing: supported({
					ref: [
						{
							explanation:
								'The production extension runs each code library in a LavaMoat sandbox. A library can only reach what its policy allows.',
							label: 'LavaMoat setup in the extension build',
							url: 'https://github.com/AmbireTech/extension/blob/ce1c5b032b2cbceac8139d00cc908ed5db49dcaf/webpack/extension.js#L146-L169',
						},
						{
							explanation: 'The policy lists what each library is allowed to use.',
							label: 'LavaMoat policy',
							url: 'https://github.com/AmbireTech/extension/blob/ce1c5b032b2cbceac8139d00cc908ed5db49dcaf/lavamoat/webpack/policy.json#L1-L36',
						},
						{
							explanation:
								'LavaMoat is on for production builds for Chrome and Safari. The Firefox build runs without it.',
							label: 'Builds that use LavaMoat',
							url: 'https://github.com/AmbireTech/extension/blob/ce1c5b032b2cbceac8139d00cc908ed5db49dcaf/webpack/shared.js#L70',
						},
						{
							explanation: 'The scripts that the extension adds to web pages run without LavaMoat.',
							label: 'Scripts that run without LavaMoat',
							url: 'https://github.com/AmbireTech/extension/blob/ce1c5b032b2cbceac8139d00cc908ed5db49dcaf/webpack/extension.js#L19-L35',
						},
					],
				}),
				dependencyVulnerabilityScanning: notSupported /* we have it but it is not public */,
				hasPublicChangelog: supported({
					ref: 'https://github.com/AmbireTech/extension/releases',
				}),
				hermeticBuilds: notSupportedWithRef({
					ref: [
						{
							explanation:
								'The release build workflow updates git submodules during build execution, requiring network access rather than using a fully pre-fetched offline input set.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/.github/workflows/build-extensions.yml#not-line-specific',
						},
						{
							explanation:
								'Android build workflow runs `yarn setup:ci` during build, so JavaScript dependencies are resolved/fetched at build time.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/.github/workflows/_build-android.yml#not-line-specific',
						},
						{
							explanation:
								'iOS build workflow runs `bundle exec pod install`, which performs dependency resolution/fetching during the build job.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/.github/workflows/_build-ios.yml#not-line-specific',
						},
						{
							explanation:
								'Gecko ARM64 release build pulls base images and installs Alpine packages (`apk add`) at runtime, indicating non-hermetic networked build inputs.',
							url: 'https://github.com/AmbireTech/extension/blob/19c22dbba374dc12730f1f40e3fce33e71ad2f90/.github/workflows/build-extension-gecko.yml#not-line-specific',
						},
					],
				}),
				repositoryChangeControls: null,
				reproducibleBuilds: null,
			},
		},
		walletCall: supported({
			ref: 'https://github.com/AmbireTech/ambire-common/blob/eba5dda7bccbd1c404f293d75c4ea74d939c8d01/src/libs/account/EOA7702.ts#L181-L183',
			atomicMultiTransactions: featureSupported,
		}),
	},
	variants: {
		[Variant.BROWSER]: true,
	},
}
