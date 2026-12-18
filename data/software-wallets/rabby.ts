import { mattmatt } from '@/data/contributors/0xmattmatt'
import { mattpereira } from '@/data/contributors/mattpereira'
import { minimalsm } from '@/data/contributors/minimalsm'
import { nconsigny } from '@/data/contributors/nconsigny'
import { polymutex } from '@/data/contributors/polymutex'
import { ren2140 } from '@/data/contributors/ren2140'
import type { SoftwareWallet } from '@/data/software-wallets'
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
import type { ScamUrlWarning } from '@/schema/features/security/scam-alerts'
import { SecurityFlawSeverity } from '@/schema/features/security/security-audits'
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
import {
	BuiltInSwapDefaultApprovalBehavior,
	SpendingApprovalsControl,
} from '@/schema/features/self-sovereignty/permissions-management'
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
import { type References, refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { parseMobileManifestJson } from '@/tools/manifest-collector/mobile-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import { alphabet } from '../entities/alphabet'
import { cure53 } from '../entities/cure53'
import { deBank } from '../entities/debank'
import { hyperFoundation } from '../entities/hyper-foundation'
import { leastAuthority } from '../entities/least-authority'
import { sentry } from '../entities/sentry'
import { slowMist } from '../entities/slowmist'
import rabbyRawExtManifest from './manifests/rabby/acmacodkjbdgmoleebolmdjonilkdbch.manifest.json'
import rabbyAndroidParsed from './manifests/rabby/android.parsed.json'
import rabbyIosParsed from './manifests/rabby/ios.parsed.json'
const dataLeakReferences: Record<string, References> = {
	alphabet: [
		{
			explanation:
				'The extension is installed from the Chrome Web Store. Once installed, it sends page views to Google Analytics through the Measurement Protocol with a persistent `client_id`. Page URLs such as the seed phrase backup screen include the account address.',
			url: [
				'https://chromewebstore.google.com/detail/rabby-wallet/acmacodkjbdgmoleebolmdjonilkdbch',
				'https://www.google-analytics.com/mp/collect',
			],
		},
	],
	debank: [
		{
			explanation:
				"Rabby fetches the list of available RPC endpoints and its remote configuration from DeBank's servers on every launch.",
			url: ['https://api.rabby.io/v1/chainrpc', 'https://static.debank.com/rabby/config.json'],
		},
		{
			explanation: 'Gas prices are fetched from the Rabby API.',
			url: 'https://api.rabby.io/v2/wallet/gas_market',
		},
		{
			explanation:
				"The active address's total balance, balance history, and DeFi positions are fetched from the Rabby API, one address per request. When importing a wallet, the addresses being imported are looked up in separate requests sent within about two seconds of each other.",
			url: [
				'https://api.rabby.io/v1/user/total_balance',
				'https://api.rabby.io/v1/user/total_net_curve',
				'https://api.rabby.io/v1/user/complex_app_list',
			],
		},
		{
			explanation:
				'After a transaction is sent, its receipt is polled through the Rabby RPC proxy to check whether it has been included.',
			url: 'https://api.rabby.io/v1/wallet/eth_rpc',
		},
		{
			explanation:
				'When swapping, the Rabby API builds the complete unsigned transaction (sender, router, calldata, nonce, gas, and value) before the user signs it, routed through a decentralized exchange aggregator with a 0.25% fee. The Gas Account endpoint is queried for multiple addresses at the same time.',
			url: ['https://api.rabby.io/v1/wallet/swap_trade', 'https://api.rabby.io/v2/gas_account'],
		},
	],
	debankAnalytics: [
		{
			explanation:
				"Page views and events are sent to DeBank's Matomo instance with a persistent visitor ID (`_id`). Page URLs such as the seed phrase backup screen include the account address.",
			url: 'https://matomo.debank.com/matomo.php',
		},
		{
			explanation:
				'Events for each transaction step (created, signed, submitted, and completed) are sent to DeBank with the account type, chain, and source screen.',
			url: 'https://festats.debank.com/rabby/createTransaction',
		},
	],
	hyperFoundation: [
		{
			explanation:
				"Rabby Perps is built on Hyperliquid's API. Perpetuals positions for every address in the wallet are looked up on it, one request per address, sent within a few milliseconds of each other.",
			url: 'https://api.hyperliquid.xyz/info',
		},
	],
	sentry: [
		{
			explanation: 'Sentry receives session reports with a session ID, and error reports.',
			url: 'https://o4507018303438848.ingest.us.sentry.io',
		},
	],
}

export const rabby: SoftwareWallet = {
	metadata: {
		id: 'rabby',
		displayName: 'Rabby',
		tableName: 'Rabby',
		coinspectId: 'rabby-wallet',
		contributors: [polymutex, nconsigny, mattmatt, ren2140, minimalsm, mattpereira],
		iconExtension: 'svg',
		lastUpdated: '2026-12-15',
		urls: {
			androidManifestXml:
				'https://raw.githubusercontent.com/RabbyHub/rabby-mobile/develop/apps/mobile/android/app/src/main/AndroidManifest.xml',
			docs: ['https://rabbykit.rabby.io/'],
			extensions: [
				'https://chromewebstore.google.com/detail/rabby-wallet/acmacodkjbdgmoleebolmdjonilkdbch',
			],
			iosInfoPlist:
				'https://raw.githubusercontent.com/RabbyHub/rabby-mobile/develop/apps/mobile/ios/RabbyMobile/Info.plist',
			repositories: [
				'https://github.com/RabbyHub/Rabby',
				'https://github.com/RabbyHub/rabby-mobile',
			],
			socials: {
				discord: 'https://discord.com/invite/seFBCWmUre',
				x: 'https://x.com/Rabby_io',
			},
			websites: ['https://rabby.io'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eoa,
			eip7702: notSupportedWithRef({
				ref: 'https://github.com/RabbyHub/Rabby/blob/fa9d0988e944f67e70da67d852cf3041d3b162da/src/background/controller/provider/controller.ts#L402-L407',
			}),
			eoa: supported({
				ref: [
					{
						explanation:
							'Rabby derives accounts from a standard seed phrase, and users can view both the phrase and individual private keys.',
						url: [
							{
								label: "Rabby's keyring package, version 4.3.7",
								url: 'https://github.com/RabbyHub/eth-hd-keyring/blob/f0d4608eb8af7f1e58067d120ff23715ea213c03/package.json#L2-L3',
							},
							{
								label: 'Seed phrase and key derivation libraries',
								url: 'https://github.com/RabbyHub/eth-hd-keyring/blob/f0d4608eb8af7f1e58067d120ff23715ea213c03/index.ts#L2-L27',
							},
							{
								label: 'Default derivation path',
								url: 'https://github.com/RabbyHub/eth-hd-keyring/blob/f0d4608eb8af7f1e58067d120ff23715ea213c03/index.ts#L68',
							},
							{
								label: 'BIP-39 seed derivation',
								url: 'https://github.com/RabbyHub/eth-hd-keyring/blob/f0d4608eb8af7f1e58067d120ff23715ea213c03/index.ts#L400-L405',
							},
							{
								label: 'Key derivation from the seed',
								url: 'https://github.com/RabbyHub/eth-hd-keyring/blob/f0d4608eb8af7f1e58067d120ff23715ea213c03/index.ts#L135-L142',
							},
							{
								label: 'Browser extension uses this keyring',
								url: 'https://github.com/RabbyHub/Rabby/blob/f12cbb05eb7eed48ddb1c02dee887deff193ec55/package.json#L74',
							},
							{
								label: 'Mobile app uses this keyring',
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/apps/mobile/package.json#L95',
							},
						],
					},
					{
						file: 'public/references/wallets/rabby/screenshots/2026-09-26-rabby-browser-seed-phrase-export.png',
						label: 'Browser extension seed phrase export',
					},
					{
						file: 'public/references/wallets/rabby/screenshots/2026-09-26-rabby-browser-private-key-export.png',
						label: 'Browser extension private key export',
					},
					{
						file: 'public/references/wallets/rabby/screenshots/2026-09-26-rabby-mobile-seed-phrase-export.png',
						label: 'Mobile app seed phrase export',
					},
					{
						file: 'public/references/wallets/rabby/screenshots/2026-09-26-rabby-mobile-private-key-export.png',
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
			}),
			mpc: notSupported,
			rawErc4337: notSupported,
			safe: supported({
				ref: refTodo,
				canDeployNew: false,
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
				supportedOwners: 'ANY_NUMBER_OF_SIGNERS',
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
			}),
		},
		addressResolution: {
			ref: {
				explanation: 'Rabby supports sending funds to ENS names using onchain data.',
				url: [
					{
						label: 'Browser extension looking up a recipient name',
						url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/views/SelectToAddress/components/EnterAddress.tsx#L157',
					},
					{
						label: 'Browser extension uses the Ethereum RPC to look up ENS names',
						url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/utils/ens.ts#L14-L31',
					},
					{
						label: 'Mobile app looking up a recipient name',
						url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/components/AccountSelectModalTx/modalScreens/EnterAddress.tsx#L82',
					},
					{
						label: 'Mobile app uses the Ethereum RPC to look up ENS names',
						url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/utils/ens.ts#L9-L35',
					},
				],
			},
			chainSpecificAddressing: {
				erc7828: notSupportedWithRef({
					ref: [
						{
							explanation: "Rabby doesn't support ERC-7828 names.",
							file: 'public/references/wallets/rabby/screenshots/2026-10-04-rabby-browser-erc7828-rejected.png',
							label: 'Browser extension fails to resolve an ERC-7828 name',
						},
						{
							file: 'public/references/wallets/rabby/screenshots/2026-10-04-rabby-mobile-erc7828-rejected.png',
							label: 'Mobile app fails to resolve an ERC-7828 name',
						},
					],
				}),
				erc7831: notSupportedWithRef({
					ref: [
						{
							explanation: "Rabby doesn't support ERC-7831 names.",
							file: 'public/references/wallets/rabby/screenshots/2026-10-04-rabby-browser-erc7831-rejected.png',
							label: 'Browser extension fails to resolve an ERC-7831 name',
						},
						{
							file: 'public/references/wallets/rabby/screenshots/2026-10-04-rabby-mobile-erc7831-rejected.png',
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
					ref: refTodo,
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
							comprehensiveness: FeeDisplayLevel.NONE,
							units: null,
						},
					},
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupported,
			},
			crossChainBalances: {
				ref: refTodo,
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
		chainConfigurability: {
			[Variant.BROWSER]: supported<WithRef<ChainConfigurability>>({
				ref: [
					{
						explanation:
							"The extension lets you set a custom RPC, but still loads your balances and the tokens you send from Rabby's servers.",
						url: [
							{
								label: 'Browser extension has a Modify RPC URL setting',
								url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/views/Dashboard/components/Settings/index.tsx#L1091-L1112',
							},
							{
								label: "Browser extension loads token balances from Rabby's API",
								url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/utils/portfolio/tokenUtils.ts#L36-L68',
							},
							{
								label: "Browser extension Send page loads the token to send from Rabby's API",
								url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/views/SendToken/index.tsx#L2172-L2178',
							},
							{
								label: "Browser extension's API address is Rabby's server",
								url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/constant/index.ts#L528',
							},
						],
					},
					{
						label: 'Browser extension lets you add a custom network',
						url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/src/ui/views/Dashboard/components/Settings/index.tsx#L1073-L1090',
					},
				],
				customChainRpcEndpoint: featureSupported,
				l1: supported({
					rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
					withNoConnectivityExceptL1RPCEndpoint: {
						accountCreation: featureSupported,
						accountImport: featureSupported,
						erc20BalanceLookup: notSupported,
						erc20TokenSend: notSupported,
						etherBalanceLookup: notSupported,
					},
				}),
				nonL1: supported({
					rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
				}),
			}),
			[Variant.MOBILE]: notSupportedWithRef({
				ref: [
					{
						file: 'public/references/wallets/rabby/screenshots/2026-10-06-rabby-mobile-ethereum-custom-network-rejected.png',
						label: 'Rabby iOS app rejects a custom network with chain ID 1',
						lastRetrieved: '2026-10-06',
					},
					{
						explanation:
							"Rabby's mobile app doesn't let you set a custom RPC for Ethereum mainnet.",
						url: [
							{
								label: "Mobile app's Modify RPC URL setting is commented out",
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/screens/Settings/Settings.tsx#L834-L847',
							},
							{
								label: 'Mobile app rejects custom networks that reuse a built-in chain ID',
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/core/services/customTestnetService.ts#L122-L143',
							},
							{
								label: 'Mobile app ignores any saved custom RPC',
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/core/services/customRPCService.ts#L327-L330',
							},
						],
					},
				],
			}),
		},
		ecosystem: {
			delegation: 'EIP_7702_NOT_SUPPORTED',
			frameTransactions: null,
			postQuantumMigration: null,
		},
		integration: {
			browser: {
				ref: [
					{
						explanation:
							'Rabby implements the EIP-1193 Provider interface and injects it into web pages. EIP-2700 and EIP-6963 are also supported.',
						url: 'https://github.com/RabbyHub/Rabby/blob/163a6cce4e12b1403b31a99da88bd417029a9973/src/background/utils/buildinProvider.ts#not-line-specific',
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
				ref: [
					{
						explanation: "Rabby's rabby-api package is unlicensed.",
						url: 'https://www.npmjs.com/package/@rabby-wallet/rabby-api?activeTab=code',
					},
					{
						explanation:
							"Other than its rabby-api package, Rabby's core code is licensed under the MIT license.",
						url: 'https://github.com/RabbyHub/Rabby/blob/2194a1c8a4ec199e7b6fe0fa1dee5cd1997fcb1c/LICENSE#not-line-specific',
					},
				],
				license: SourceAvailableNonFOSSLicense.UNLICENSED_VISIBLE,
			},
			walletAppLicense: {
				[Variant.BROWSER]: {
					ref: [
						{
							explanation: "Rabby's browser extension is licensed under the MIT license.",
							url: 'https://github.com/RabbyHub/Rabby/blob/2194a1c8a4ec199e7b6fe0fa1dee5cd1997fcb1c/LICENSE#not-line-specific',
						},
					],
					license: FOSSLicense.MIT,
				},
				[Variant.MOBILE]: {
					ref: [
						{
							explanation: "Rabby's mobile app is unlicensed.",
							url: 'https://github.com/RabbyHub/rabby-mobile',
						},
					],
					license: SourceAvailableNonFOSSLicense.UNLICENSED_VISIBLE,
				},
				[Variant.DESKTOP]: {
					ref: [
						{
							explanation: "Rabby's desktop app is licensed under the MIT license.",
							url: 'https://github.com/RabbyHub/RabbyDesktop/blob/39b04238052ba559ccae1c962cbafcfb3286ca4c/LICENSE#not-line-specific',
						},
					],
					license: FOSSLicense.MIT,
				},
			},
		},
		monetization: {
			ref: [
				{
					explanation: 'Rabby is owned by DeBank, which is funded by venture capital.',
					url: [
						{
							label: 'Series A',
							url: 'https://www.crunchbase.com/funding_round/debank-series-a--65945a04',
						},
						{
							label: 'Series B',
							url: 'https://www.crunchbase.com/funding_round/debank-series-b--44225a21',
						},
					],
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: false,
				transparentConvenienceFees: true, // Swap fees
				ventureCapital: true,
			},
		},
		multiAddress: featureSupported,
		privacy: {
			analytics: {
				crashReports: null,
				usage: {
					[Variant.BROWSER]: supported<WalletAnalytics>({
						ref: [
							{
								explanation:
									'Rabby collects UI/product analytics events via Matomo which is sent to DeBank-owned infrastructure.',
								url: 'https://github.com/search?q=repo%3ARabbyHub%2FRabby%20matomoRequestEvent&type=code',
							},
						],
						entity: deBank,
						policy: CollectionPolicy.ALWAYS,
					}),
					[Variant.DESKTOP]: null,
					[Variant.MOBILE]: null,
				},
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
				[Variant.MOBILE]: {
					createInAppConnectionFlow: notSupported,
					erc7846WalletConnect: notSupported,
					ethAccounts: supported({
						ref: {
							explanation:
								'Rabby Mobile only exposes the active account when eth_accounts is called.',
							file: 'public/references/wallets/rabby/screenshots/2026-08-19-rabby-mobile-eth_accounts.jpg',
							label: 'Walletbeat testing page shows Rabby Mobile only exposes the active account',
						},
						defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
					}),
					useAppSpecificLastConnectedAddresses: notSupported,
				},
				[Variant.DESKTOP]: null,
			},
			dataCollection: {
				[UserFlow.INSTALL]: {
					collected: [],
				},
				[UserFlow.APP_CONNECTION]: {
					collected: [
						{
							ref: dataLeakReferences.debank,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [
								DataCollectionPurpose.STATIC_ASSETS,
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.SCAM_DETECTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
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
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: { gapMs: 2, kind: 'ipTime', strength: 1799998 },
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.MAKE_TRANSACTION]: {
					collected: [
						{
							ref: dataLeakReferences.debank,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.ALWAYS,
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
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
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
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
							ref: dataLeakReferences.debank,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: {
											kind: 'userInfo',
											strength: 10_000_002,
											userInfo: PersonalInfo.TRACKING_IDENTIFIER,
										},
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [
								DataCollectionPurpose.CHAIN_DATA_LOOKUP,
								DataCollectionPurpose.SWAP_QUOTE,
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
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
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
					],
				},
				[UserFlow.SEND_USDC]: {
					collected: [
						{
							ref: dataLeakReferences.debank,
							byEntity: deBank,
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
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.SCAM_DETECTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: { gapMs: 3, kind: 'ipTime', strength: 1799997 },
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP],
							role: EntityRole.OPERATOR,
						},
					],
				},
				[UserFlow.SEND_ETHER]: {
					collected: [
						{
							ref: dataLeakReferences.debank,
							byEntity: deBank,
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
								DataCollectionPurpose.TRANSACTION_SIMULATION,
								DataCollectionPurpose.TRANSACTION_BROADCAST,
								DataCollectionPurpose.GAS_QUOTE,
								DataCollectionPurpose.SCAM_DETECTION,
							],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: null,
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.sentry,
							byEntity: sentry,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
					],
				},
				[UserFlow.ONBOARDING_NEW]: {
					collected: [
						{
							ref: dataLeakReferences.debank,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: {
											kind: 'userInfo',
											strength: 10_000_002,
											userInfo: PersonalInfo.TRACKING_IDENTIFIER,
										},
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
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
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY,
								},
							},
							purposes: [DataCollectionPurpose.ANALYTICS],
							role: EntityRole.OPERATOR,
						},
						{
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.USER_ACTIONS]: CollectionPolicy.BY_DEFAULT,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.BY_DEFAULT,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: { gapMs: 3, kind: 'ipTime', strength: 1799997 },
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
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
							ref: dataLeakReferences.debank,
							byEntity: deBank,
							dataCollection: {
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
								[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
								[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
								endpoint: RegularEndpoint,
								multiAddress: {
									type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
									bestChain: {
										length: 1,
										weakestEdge: {
											kind: 'userInfo',
											strength: 10_000_002,
											userInfo: PersonalInfo.TRACKING_IDENTIFIER,
										},
									},
									destination: 'SAME_FOR_ALL',
									proxy: 'NONE',
									timing: 'SIMULTANEOUS',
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
							ref: dataLeakReferences.debankAnalytics,
							byEntity: deBank,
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
							ref: dataLeakReferences.alphabet,
							byEntity: alphabet,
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
								[PersonalInfo.IP_ADDRESS]: CollectionPolicy.BY_DEFAULT,
								[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.BY_DEFAULT,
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
					],
					publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
				},
			},
			privacyPolicy: 'https://rabby.io/docs/privacy',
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
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: 'https://bugrap.io/bounties/Rabby%20Wallet',
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: 'FULL_SCOPE',
				dateStarted: '2024-04-15',
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.BUGRAP,
				rewards: supported({
					currency: 'USDC',
					maximum: 10000,
					minimum: 0,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: null,
				[Variant.MOBILE]: {
					basicUnlock: {
						ref: [
							{
								explanation:
									'The app unlocks with your wallet password or with fingerprint or face unlock.',
								url: [
									{
										label: 'Password and biometric unlock in the mobile app unlock screen',
										url: 'https://github.com/RabbyHub/rabby-mobile/blob/12a0247a21b2898fb1295e32ebe96a84524f7f58/apps/mobile/src/screens/Unlock/Unlock.tsx#L1091-L1153',
									},
									{
										label: 'Keychain access control used to store the credential',
										url: 'https://github.com/RabbyHub/rabby-mobile/blob/12a0247a21b2898fb1295e32ebe96a84524f7f58/apps/mobile/src/core/apis/keychainCommon.ts#L843-L857',
									},
								],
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
				[Variant.DESKTOP]: {
					ref: [
						{
							explanation:
								'Rabby Desktop supports Ledger, Trezor, OneKey, Keystone, AirGap Vault, CoolWallet, GridPlus, and NGRAVE ZERO hardware wallets. Note that this support is only available in the desktop version, not in the mobile or browser extension versions.',
							url: 'https://rabby.io/download',
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.KEYSTONE]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.QR],
						}),
						[HardwareWalletType.GRIDPLUS]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.OTHER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
					},
				},
				[Variant.BROWSER]: {
					ref: [
						{
							explanation:
								'Rabby Wallet Extension supports Ledger, Trezor, GridPlus, OneKey, Keystone, NGRAVE ZERO, BitBox, CoolWallet, imToken, imKey hardware wallets.',
							url: 'https://rabby.io/download',
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.KEYSTONE]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.QR],
						}),
						[HardwareWalletType.GRIDPLUS]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.ONEKEY]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
						[HardwareWalletType.IMKEY]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webUSB],
						}),
					},
				},
				[Variant.MOBILE]: {
					ref: [
						{
							explanation:
								'Rabby Wallet Mobile application supports Ledger, Trezor, OneKey, Keystone hardware wallets.',
							url: 'https://rabby.io/download',
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.bluetooth],
						}),
						[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.WALLET_CONNECT],
						}),
						[HardwareWalletType.KEYSTONE]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.QR],
						}),
						[HardwareWalletType.ONEKEY]: supported<SupportedHardwareWallet>({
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
							label: 'Browser extension new-wallet flow',
							url: 'https://github.com/RabbyHub/Rabby/blob/f12cbb05eb7eed48ddb1c02dee887deff193ec55/src/ui/views/NewUserImport/CreateSeedPhrase.tsx#L29-L30',
						},
						{
							label: 'Browser extension recovery-phrase generation',
							url: 'https://github.com/RabbyHub/Rabby/blob/f12cbb05eb7eed48ddb1c02dee887deff193ec55/src/background/service/keyring/index.ts#L371-L373',
						},
						{
							label: 'Mobile app new-wallet screen',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/apps/mobile/src/screens/Address/PreCreateSeedPhraseScreen.tsx#L93-L95',
						},
						{
							label: 'Mobile app recovery-phrase generation',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/packages/service-keyring/src/keyringService.ts#L2587-L2596',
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
					ref: {
						label: '[20210623] Rabby Chrome Extension Penetration Testing Report.pdf',
						url: 'https://github.com/RabbyHub/Rabby/blob/4f0d175ea9fe0e1f75bdb95127501824aaabc72c/audits/2021/%5B20210623%5DRabby%20chrome%20extension%20Penetration%20Testing%20Report.pdf#binary-file',
					},
					auditDate: '2021-06-18',
					auditor: slowMist,
					codeSnapshot: {
						date: '2021-06-23',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/Rabby/blob/4f0d175ea9fe0e1f75bdb95127501824aaabc72c/audits/2022/%5B20220318%5DSlowMist%20Audit%20Report%20-%20Rabby%20browser%20extension%20wallet.pdf#binary-file',
					auditDate: '2022-03-18',
					auditor: slowMist,
					codeSnapshot: {
						commit: 'f6d19bd70664a7214677918e298619d583f9c3f1',
						date: '2022-01-26',
						tag: 'v0.21.1',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/Rabby/blob/4f0d175ea9fe0e1f75bdb95127501824aaabc72c/audits/2023/%5B20230720%5DSlowMist%20Audit%20Report%20-%20Rabby%20Wallet.pdf#binary-file',
					auditDate: '2023-07-20',
					auditor: slowMist,
					codeSnapshot: {
						commit: 'f6221693b877b3c4eb1c7ac61146137eb1908997',
						date: '2023-06-19',
						tag: 'v0.91.0',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/RabbyDesktop/blob/39b04238052ba559ccae1c962cbafcfb3286ca4c/docs/SlowMist%20Audit%20Report%20-%20Rabby%20Wallet%20Desktop.pdf#binary-file',
					auditDate: '2023-09-26',
					auditor: slowMist,
					codeSnapshot: {
						commit: '586447a46bcd0abab6356076e369357050c97796',
						date: '2023-09-01',
						tag: 'v0.33.0-prod',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: { [Variant.DESKTOP]: true },
				},
				{
					// The upstream repository really names this file
					// "Least Authority - Debank Rabby Walle Audit Report.pdf";
					// the missing "t" is Rabby's, not ours. Do not "fix" the URL.
					ref: 'https://github.com/RabbyHub/rabby-mobile/blob/4c463a3fcac064228151a0f65a5af43218db53b2/audits/2024/Least%20Authority%20-%20Debank%20Rabby%20Walle%20Audit%20Report.pdf#binary-file',
					auditDate: '2024-10-18',
					auditor: leastAuthority,
					codeSnapshot: {
						commit: 'a8dea5d8c530cb1acf9104a7854089256c36d85a',
						date: '2024-09-08',
					},
					unpatchedFlaws: [
						{
							name: 'Issue B: Insecure Key Derivation Function',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Issue C: Weak Encryption Method Used',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Issue D: Weak PBKDF2 Parameters Used',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/rabby-mobile/blob/4c463a3fcac064228151a0f65a5af43218db53b2/audits/2024/Cure53%20-%20Debank%20Rabby%20Wallet%20Audit%20Report.pdf#binary-file',
					auditDate: '2024-10-22',
					auditor: cure53,
					codeSnapshot: {
						commit: 'a8dea5d8c530cb1acf9104a7854089256c36d85a',
						date: '2024-09-08',
					},
					unpatchedFlaws: [
						{
							name: 'RBY-01-001 WP1-WP2: Mnemonic recoverable via process dump',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.HIGH,
						},
						{
							name: 'RBY-01-002 WP1-WP2: Password recoverable via process dump',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.HIGH,
						},
						{
							name: 'RBY-01-012 WP1-WP2: RabbitCode secret recoverable from installer files',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.HIGH,
						},
						{
							name: 'RBY-01-014 WP1-WP2: Backup password prompt bypassable',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'RBY-01-003 WP1-WP2: Lack of rate limiting for password unlock',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/rabby-mobile/blob/4c463a3fcac064228151a0f65a5af43218db53b2/audits/2024/SlowMist%20Audit%20Report%20-%20Rabby%20mobile%20wallet%20iOS.pdf#binary-file',
					auditDate: '2024-10-23',
					auditor: slowMist,
					codeSnapshot: {
						commit: 'a424dbe54bba464da7585769140f6b7136c9108b',
						date: '2024-06-17',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/Rabby/blob/4f0d175ea9fe0e1f75bdb95127501824aaabc72c/audits/2024/%5B20241212%5DLeast%20Authority%20-%20DeBank%20Rabby%20Wallet%20Extension%20Final%20Audit%20Report.pdf#binary-file',
					auditDate: '2024-12-12',
					auditor: leastAuthority,
					codeSnapshot: {
						commit: 'eb5da18727b38a3fd693af8b74f6f151f2fd361c',
						date: '2024-10-14',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/RabbyHub/Rabby/blob/4f0d175ea9fe0e1f75bdb95127501824aaabc72c/audits/2024/%5B20241217%5DRabby%20Browser%20Extension%20Wallet%20-%20SlowMist%20Audit%20Report.pdf#binary-file',
					auditDate: '2024-12-17',
					auditor: slowMist,
					codeSnapshot: {
						commit: '4e900e5944a671e99a135eea417bdfdb93072d99',
						date: '2024-11-28',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: [
						{
							explanation:
								'SlowMist audited version 0.93.42 of the browser extension. All findings are suggestions.',
							label: 'SlowMist audit of the Rabby browser extension (August 2025)',
							url: 'https://github.com/RabbyHub/Rabby/blob/c261e7a707709c1b0a15ac58d0a3f7952a95cc0e/audits/2025/%5B20250821%5DRabby%20Browser%20Extension%20Wallet%20-%20SlowMist%20Audit%20Report.pdf#binary-file',
						},
						{
							explanation:
								'SlowMist audited version 0.6.31 of the Android app. All findings are suggestions.',
							label: 'SlowMist audit of the Rabby Android app (August 2025)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2025/Rabby%20mobile%20wallet%20Android%20-%20SlowMist%20Audit%20Report-20250821.pdf#binary-file',
						},
						{
							explanation:
								'SlowMist audited version 0.6.31 of the iOS app. All findings are suggestions.',
							label: 'SlowMist audit of the Rabby iOS app (August 2025)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2025/Rabby%20mobile%20wallet%20iOS%20-%20SlowMist%20Audit%20Report-20250821.pdf#binary-file',
						},
					],
					auditDate: '2025-08-15',
					auditor: slowMist,
					unpatchedFlaws: 'NONE_FOUND',
					variantsScope: { [Variant.BROWSER]: true, [Variant.MOBILE]: true },
				},
				{
					ref: [
						{
							explanation:
								'Least Authority found two medium-severity issues in the browser extension. Rabby fixed one of them.',
							label: 'Least Authority audit of the Rabby browser extension (September 2025)',
							url: 'https://github.com/RabbyHub/Rabby/blob/c261e7a707709c1b0a15ac58d0a3f7952a95cc0e/audits/2025/%5B20250903%5DLeast%20Authority%20-%20Rabby%20Wallet%20Wallet%20Extension%20Final%20Audit%20Report.pdf#binary-file',
						},
						{
							explanation:
								'Least Authority found one medium-severity issue in the mobile app. Rabby did not fix it.',
							label: 'Least Authority audit of the Rabby mobile app (September 2025)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2025/Least%20Authority%20-%20Rabby%20Wallet%20Mobile%20Application%20Final%20Audit%20Report-20250903.pdf#binary-file',
						},
					],
					auditDate: '2025-09-02',
					auditor: leastAuthority,
					unpatchedFlaws: [
						{
							name: 'Browser extension, Issue A: QR Code Wallet Address Sync Vulnerable to Eavesdropper',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue A: Weak Key Derivation Function and Parameters',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: { [Variant.BROWSER]: true, [Variant.MOBILE]: true },
				},
				{
					ref: {
						explanation: 'SlowMist audited the browser extension. All findings are suggestions.',
						label: 'SlowMist audit of the Rabby browser extension (August 2026)',
						url: 'https://github.com/RabbyHub/Rabby/blob/c261e7a707709c1b0a15ac58d0a3f7952a95cc0e/audits/2026/%5B20260824%5DRabby_Browser_Extension_Wallet_SlowMist_Audit_Report.pdf#binary-file',
					},
					auditDate: '2026-08-07',
					auditor: slowMist,
					codeSnapshot: { commit: '606cd9c641a79aff335ee992ebe7fa8d8982c0bd', date: '2026-07-31' },
					unpatchedFlaws: 'NONE_FOUND',
					variantsScope: { [Variant.BROWSER]: true },
				},
				{
					ref: [
						{
							explanation:
								'SlowMist audited version 0.6.80 of the Android app. All findings are suggestions.',
							label: 'SlowMist audit of the Rabby Android app (August 2026)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2026/2026-08-24-Rabby%20Mobile%20Wallet%20Android%20-%20SlowMist%20Audit%20Report.pdf#binary-file',
						},
						{
							explanation: 'SlowMist audited the iOS app. All findings are suggestions.',
							label: 'SlowMist audit of the Rabby iOS app (August 2026)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2026/2026-08-24-Rabby%20Mobile%20Wallet%20iOS%20-%20SlowMist%20Audit%20Report.pdf#binary-file',
						},
					],
					auditDate: '2026-08-12',
					auditor: slowMist,
					codeSnapshot: { commit: '37c094f9fd6327c6dfd96498b4b7313d686965b8', date: '2026-07-17' },
					unpatchedFlaws: 'NONE_FOUND',
					variantsScope: { [Variant.MOBILE]: true },
				},
				{
					ref: [
						{
							explanation:
								'Least Authority found two medium-severity issues in the browser extension. One is partially resolved and one is unresolved.',
							label: 'Least Authority audit of the Rabby browser extension (October 2026)',
							url: 'https://github.com/RabbyHub/Rabby/blob/c261e7a707709c1b0a15ac58d0a3f7952a95cc0e/audits/2026/%5B20261009%5DLeast%20Authority%20-%20Rabby%20Wallet%20Extension%20Final%20Audit%20Report.pdf#binary-file',
						},
						{
							explanation:
								'Least Authority found ten medium-severity issues in the mobile app. Five are resolved, one is partially resolved, and four are unresolved.',
							label: 'Least Authority audit of the Rabby mobile app (October 2026)',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/a427eb2a81fbcdce2a8ccf36d96aa27a31c4f101/audits/2026/2026-10-09-Rabby%20Mobile%20Application%20-%20Least%20Authority%20Final%20Audit%20Report.pdf#binary-file',
						},
					],
					auditDate: '2026-10-09',
					auditor: leastAuthority,
					unpatchedFlaws: [
						{
							name: 'Browser extension, Issue A: Perps Agent Keys Remain in Memory After Wallet Lock',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Browser extension, Issue B: Inconsistent Account and Operation Binding Across Signing Flows',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue A: Password Derivation Provides Limited Resistance to Offline Guessing',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue C: Batch Security Review Covers Only the Final Transaction',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue D: Bridge Deposit Transactions Are Not Checked Against Local Intent',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue F: Mnemonic Backup Views Do Not Enable Screenshot Protection',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Mobile app, Issue I: Failed Password Attempts Are Weakly Limited',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: { [Variant.BROWSER]: true, [Variant.MOBILE]: true },
				},
			],
			scamAlerts: {
				contractTransactionWarning: supported({
					ref: [
						{
							label: 'Rabby Security engine rule for contract recency',
							url: 'https://github.com/RabbyHub/rabby-security-engine/blob/5f6acd1a90eb0230176fadc7d0ae373cf8c21a73/src/rules/permit.ts#L42-L70',
						},
						{
							label: 'Rabby Security engine rule for contracts flagged as suspicious',
							url: 'https://github.com/RabbyHub/rabby-security-engine/blob/5f6acd1a90eb0230176fadc7d0ae373cf8c21a73/src/rules/tokenApprove.ts#L73-L92',
						},
						{
							explanation:
								'Rabby checks whether the contract you are visiting is on a scam list. It sends the contract along with Ethereum address in non-proxied HTTP requests for API method `unexpectedAddrList`.',
							label: 'Rabby API code on npmjs.com',
							url: 'https://www.npmjs.com/package/@rabby-wallet/rabby-api?activeTab=code',
						},
					],
					contractRegistry: true,
					leaksContractAddress: true,
					leaksUserAddress: true,
					leaksUserIp: true,
					previousContractInteractionWarning: false,
					recentContractWarning: true,
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: [
						{
							label: 'Rabby Security engine rule for scam URL flagging',
							url: 'https://github.com/RabbyHub/rabby-security-engine/blob/5f6acd1a90eb0230176fadc7d0ae373cf8c21a73/src/rules/connect.ts#L5-L73',
						},
						{
							explanation:
								'Rabby checks whether the domain you are visiting is on a scam list. It sends the domain along with Ethereum address in non-proxied HTTP requests for API methods `getOriginIsScam`, `getOriginPopularityLevel`, `getRecommendChains`, and others.',
							label: 'Rabby API code on npmjs.com',
							url: 'https://www.npmjs.com/package/@rabby-wallet/rabby-api?activeTab=code',
						},
					],
					leaksUserAddress: true,
					leaksUserIp: true,
					leaksVisitedUrl: 'DOMAIN_ONLY',
				}),
				sendTransactionWarning: supported({
					ref: [
						{
							label: 'Rabby Security engine rule for sending to unknown addresses',
							url: 'https://github.com/RabbyHub/rabby-security-engine/blob/5f6acd1a90eb0230176fadc7d0ae373cf8c21a73/src/rules/send.ts#L25-L44',
						},
						{
							label: 'Rabby Security engine rule for sending to whitelisted addresses',
							url: 'https://github.com/RabbyHub/rabby-security-engine/blob/5f6acd1a90eb0230176fadc7d0ae373cf8c21a73/src/rules/send.ts#L113-L132',
						},
						{
							explanation:
								'To decide whether to show the unknown address warning, Rabby asks its API whether the sender has transferred to the recipient before. The request includes both addresses.',
							label: 'Rabby transfer history lookup for the recipient address',
							url: 'https://github.com/RabbyHub/rabby-action/blob/85af6e5233e63398aff340749d724eb6d69796e5/src/actions/send/fetchData.ts#L45-L53',
						},
						{
							explanation: 'The browser extension makes direct HTTP requests to the Rabby API.',
							label: 'Rabby browser extension API transport',
							url: 'https://github.com/RabbyHub/Rabby/blob/0ed467e60e74e455a5d5148fae3d144ea5e8b0d8/src/services/openapi/fetchAdapter.ts#L59-L66',
						},
						{
							explanation:
								'When you enter a recipient on the browser extension send screen, Rabby asks its API whether each of your addresses has transferred to the recipient before. Each request includes one of your addresses and the recipient address.',
							label: 'Rabby browser extension send screen transfer history lookup',
							url: 'https://github.com/RabbyHub/Rabby/blob/0ed467e60e74e455a5d5148fae3d144ea5e8b0d8/src/ui/hooks/useAddressRisk.ts#L350-L379',
						},
						{
							explanation:
								'When you enter a recipient on the mobile send screen, Rabby asks its API whether your address has transferred to the recipient before. If no sender is selected, it asks for each of your top 10 accounts.',
							label: 'Rabby mobile send screen transfer history lookup',
							url: 'https://github.com/RabbyHub/rabby-mobile/blob/03375a7daf6d0974dbc661b6e63925fe51024827/apps/mobile/src/components/SendLike/risk.ts#L204-L237',
						},
					],
					addressPoisoningDetection: false,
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
					ref: [
						{
							label: "Vault encrypted via MetaMask's browser-passworder, a standardized KDF.",
							url: 'https://github.com/RabbyHub/Rabby/blob/896107ac9ab167b561f7cb116945abe43a63fc62/src/background/utils/password.ts#L60-L98',
						},
						{
							label:
								'Rabby uses a seed phrase entropy from `crypto.getRandomValues` via `@scure/bip39`.',
							url: 'https://github.com/RabbyHub/Rabby/blob/896107ac9ab167b561f7cb116945abe43a63fc62/src/background/service/keyring/index.ts#L288-L290',
						},
					],
					browserExtensionHardening: parseBrowserExtensionManifest(rabbyRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: {
					ref: [
						{
							explanation:
								'Rabby keeps your recovery phrase on the device, encrypted with a key derived from your app password. The mobile app uses PBKDF2-HMAC-SHA256 at 5,000 rounds to a 256-bit key, and encrypts with AES-256-CBC.',
							lastRetrieved: '2026-08-22',
							url: [
								{
									label: 'Keyring service construction',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/apps/mobile/src/core/services/startupCoreLoader.ts#L187-L188',
								},
								{
									label: 'PBKDF2 parameters and AES mode',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/apps/mobile/src/core/services/encryptor.ts#L12-L23',
								},
							],
						},
						// Rabby patched the seed-derivation step for speed, not for cryptographic
						// reasons: commit 2694102dcd03 migrated off `react-native-quick-bip39` to
						// `@scure/bip39` and patched `mnemonicToSeed(Sync)` back onto a native
						// implementation "to keep same level performance as past". The parameters
						// match BIP-39 either way: PBKDF2-SHA512, 2048 iterations, 64 bytes.
						//
						// The patch does drop upstream's NFKD normalization of the phrase before
						// seed derivation. That is inert here because Rabby both generates and
						// validates phrases against the English wordlist only, and those words are
						// ASCII. It would not be inert if a non-English wordlist were ever added.
						{
							explanation:
								'Rabby creates your recovery phrase on your device by taking the randomness from the operating system. It generates the phrase with `@scure/bip39`, drawing on `crypto.getRandomValues` as provided by `react-native-quick-crypto`. Rabby pins a patched build of `@scure/bip39` across the app. The patch replaces the step that turns a recovery phrase into the master key an account is derived from for efficiency gains.',
							lastRetrieved: '2026-08-22',
							url: [
								{
									label: 'Recovery phrase generation',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/packages/service-keyring/src/keyringService.ts#L2587-L2589',
								},
								{
									label: 'Every `@scure/bip39` request pinned to the patched build',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/package.json#L92-L97',
								},
								{
									label: 'The patch, which leaves `generateMnemonic` untouched',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/.yarn/patches/%40scure-bip39-npm-1.3.0-1d74c5c469.patch#not-line-specific',
								},
								{
									label: 'The patch was made "to keep same level performance as past"',
									url: 'https://github.com/RabbyHub/rabby-mobile/commit/2694102dcd03',
								},
								{
									label: '`@scure/bip39` 1.3.0 draws phrase entropy from `@noble/hashes`',
									url: 'https://github.com/paulmillr/scure-bip39/blob/bcb06919feb3342ca116be125f126c8ad9052278/src/index.ts#L40-L44',
								},
								{
									label: '`@noble/hashes` 1.4.0 sources that entropy from `crypto.getRandomValues`',
									url: 'https://github.com/paulmillr/noble-hashes/blob/531daab72e8cef0dbaf2db134260c758a89a39ed/src/utils.ts#L249-L256',
								},
								{
									label: 'Crypto provider installed at app startup',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/20a6d0af7c459691084aa470e04f09432f0ce1c7/apps/mobile/global.ts#not-line-specific',
								},
							],
						},
					],
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					mobileAppHardening: parseMobileManifestJson(rabbyAndroidParsed, rabbyIosParsed),
					secureRng: SecureRngSource.OS_CSPRNG,
				},
			},
			transactionLegibility: {
				ref: [
					{
						explanation:
							'Rabby shows the chain, approved amount, spender, and its protocol on a USDC approval.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_2.png',
						label: 'Rabby token approval request for USDC',
					},
					{
						explanation:
							'Rabby simulates an ETH transfer and shows the balance change, chain, recipient, and network fee, and warns about the recipient address.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_3.png',
						label: 'Rabby send token request for an ETH transfer',
					},
					{
						explanation:
							'Rabby simulates a transaction that always reverts and shows that the simulation failed.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_7.png',
						label: 'Rabby transaction request for a reverting transaction',
					},
					{
						explanation:
							'Rabby simulates a transaction that only sometimes reverts and shows a single failed simulation result.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_8.png',
						label: 'Rabby transaction request for a nondeterministic transaction',
					},
					{
						explanation: 'Rabby simulates an ERC721 NFT mint and shows one unknown NFT received.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_9.png',
						label: 'Rabby transaction request for an NFT mint',
					},
					{
						explanation:
							'Rabby simulates a mint on an ERC1155 NFT contract and shows one unknown NFT received.',
						file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_10.png',
						label: 'Rabby transaction request for a second NFT mint',
					},
				],
				erc4361: notSupportedWithRef({
					ref: {
						explanation: 'Rabby does not format SIWE requests for easy readability.',
						file: 'public/references/wallets/rabby/screenshots/2026-07-24-rabby-erc4361-siwe.png',
						label: 'Rabby sign-in dialog for an ERC-4361 signature request',
					},
				}),
				erc7730: supported({
					ref: [
						{
							explanation:
								'Rabby decodes a USDC approval, showing the token amount, spender, and protocol.',
							file: 'public/references/wallets/rabby/screenshots/2026-09-23-rabby-erc7730-usdc-approval.png',
							label: 'Rabby token approval for a USDC approval',
						},
						{
							explanation:
								'Rabby decodes an Aave supply, showing the protocol, description, and receiver.',
							file: 'public/references/wallets/rabby/screenshots/2026-09-23-rabby-erc7730-aave-supply.png',
							label: 'Rabby supply token confirmation for an Aave supply',
						},
						{
							explanation:
								'Rabby does not decode the Aave supply nested within a Safe{Wallet} transaction. It only shows it as a multisig transaction submission.',
							file: 'public/references/wallets/rabby/screenshots/2026-09-23-rabby-erc7730-safe-aave-supply.png',
							label: 'Rabby multisig transaction confirmation for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'Rabby does not decode the inner calls of a Safe{Wallet} MultiSend batching a USDC approval and Aave supply. It only shows it as a multisig transaction submission.',
							file: 'public/references/wallets/rabby/screenshots/2026-09-23-rabby-erc7730-safe-batch-approve-supply.png',
							label:
								'Rabby multisig transaction confirmation for a Safe{Wallet} batched approve and supply',
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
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
							explanation: 'Rabby shows the fields of an EIP-712 typed data signature request.',
							file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_1.png',
							label: 'Rabby signature request for EIP-712 typed data',
						},
						{
							explanation:
								'Rabby decodes the calldata of a USDC approval into the function name and parameters in its ABI view.',
							file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_4.png',
							label: 'Rabby ABI view for a USDC approval',
						},
						{
							explanation:
								'Rabby decodes the calldata of an Aave supply into the function name and parameters in its ABI view.',
							file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_5.png',
							label: 'Rabby ABI view for an Aave supply',
						},
						{
							explanation:
								'Rabby shows the typed data of an EIP-712 signature request, with the raw request available under View Raw.',
							file: 'public/references/wallets/rabby/screenshots/2026-02-27-transaction_legibility_6.png',
							label: 'Rabby signature request with View Raw option',
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.NOT_IN_UI,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
					messageSigningLegibility: {
						[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.SHOWN_OPTIONALLY,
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
						nondeterminism: 'STATIC_SINGLE_OUTCOME' as const,
					},
				}),
			},
		},
		selfSovereignty: {
			// Rabby's browser extension exposes inspection and revocation for
			// ERC-20, ERC-721, and ERC-1155 token approvals directly in the popup
			// UI (a recent integration; previously this opened a separate tab to a
			// Rabby-owned revoke site, which would not have qualified under the
			// in-wallet-UI standard). Verified in-app. Mobile and desktop variants
			// not independently verified, so left as null.
			permissionsManagement: {
				[Variant.BROWSER]: {
					ref: [
						{
							explanation:
								'Rabby browser extension swap review screen for a 1 USDC to ETH swap via 1inch, followed by tapping "Approve and Swap".',
							file: 'public/references/wallets/rabby/screenshots/2026-09-08-rabby-browser-swap-review.png',
							label: 'Rabby browser extension swap review screen for a 1 USDC to ETH swap',
							lastRetrieved: '2026-09-08',
						},
						{
							explanation:
								'The decoded input data of the Approve transaction shows value 1000000, exactly 1 USDC, matching the swap amount.',
							file: 'public/references/wallets/rabby/screenshots/2026-09-08-rabby-browser-approve-exact-amount-calldata.png',
							label:
								'Decoded Approve transaction calldata showing spender, and a value of 1000000 (exactly 1 USDC)',
							lastRetrieved: '2026-09-08',
						},
					],
					approvalsManagement: supported({
						erc1155Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
						erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
						erc721Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					}),
					builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
				},
				[Variant.MOBILE]: {
					ref: refTodo,
					approvalsManagement: supported({
						erc1155Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
						erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
						erc721Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					}),
					builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
				},
			},
			transactionSubmission: {
				[Variant.BROWSER]: {
					l1: {
						ref: [
							{
								file: 'public/references/wallets/rabby/screenshots/2026-09-27-rabby-browser-custom-rpc.png',
								label: 'Rabby browser extension Modify RPC URL page with a custom Ethereum RPC set',
								lastRetrieved: '2026-09-27',
							},
							{
								explanation: 'Rabby supports custom RPCs and sends transactions directly to them.',
								label: 'Browser extension sends transactions through a custom RPC when one is set',
								url: 'https://github.com/RabbyHub/Rabby/blob/e2b98a27e9ef979ab121e81e591fcf5ad79d6e19/src/background/controller/provider/controller.ts#L1209-L1216',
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
								file: 'public/references/wallets/rabby/screenshots/2026-09-27-rabby-browser-send-chain-list.png',
								label:
									'Rabby browser extension chain picker on the Send screen, listing Arbitrum and Base',
								lastRetrieved: '2026-09-27',
							},
							{
								explanation:
									"Arbitrum and OP Stack transactions only go to the network's sequencer. The app has no way to submit them via Ethereum.",
								url: [
									{
										label:
											'Browser extension sends transactions through a custom RPC when one is set',
										url: 'https://github.com/RabbyHub/Rabby/blob/e2b98a27e9ef979ab121e81e591fcf5ad79d6e19/src/background/controller/provider/controller.ts#L1209-L1216',
									},
									{
										label:
											"Browser extension sends transactions to Rabby's servers when using default RPC settings",
										url: 'https://github.com/RabbyHub/Rabby/blob/e2b98a27e9ef979ab121e81e591fcf5ad79d6e19/src/background/controller/provider/controller.ts#L1365-L1367',
									},
								],
							},
						],
					},
				},
				[Variant.MOBILE]: {
					l1: {
						ref: {
							explanation:
								"Rabby's mobile app can't send Ethereum mainnet transactions through your own node.",
							url: [
								{
									label: 'Mobile app ignores any saved custom RPC',
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/core/services/customRPCService.ts#L327-L330',
								},
								{
									label: "Mobile app sends Ethereum mainnet transactions to Rabby's servers",
									url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/core/controllers/provider.ts#L1395-L1466',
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
						ref: [
							{
								file: 'public/references/wallets/rabby/screenshots/2026-09-27-rabby-mobile-chain-list.png',
								label: 'Rabby mobile app chain picker listing Arbitrum and Base',
								lastRetrieved: '2026-09-27',
							},
							{
								explanation:
									"Arbitrum and OP Stack transactions only go to the network's sequencer. The app has no way to submit them via Ethereum.",
								label:
									"Mobile app sends transactions on Rabby's built-in networks to Rabby's servers",
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/apps/mobile/src/core/controllers/provider.ts#L1395-L1466',
							},
						],
					},
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported({
					ref: refTodo,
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
							comprehensiveness: FeeDisplayLevel.NONE,
							units: null,
						},
					},
				}),
				erc20L1Transfer: supported({
					ref: refTodo,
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
							comprehensiveness: FeeDisplayLevel.NONE,
							units: null,
						},
					},
				}),
				ethL1Transfer: supported({
					ref: refTodo,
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
							comprehensiveness: FeeDisplayLevel.NONE,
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
				artifactSigning: notSupported,
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							explanation:
								'The CI runs `yarn install --immutable`, which fails if package.json and yarn.lock are out of sync, ensuring dependencies are locked and reproducible.',
							url: 'https://github.com/RabbyHub/Rabby/blob/896107ac9ab167b561f7cb116945abe43a63fc62/.github/workflows/build.yml#not-line-specific',
						},
					],
				}),
				dependencySandboxing: {
					[Variant.BROWSER]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The extension has no LavaMoat or SES dependency in its build, and the shipped v0.94.11 extension contains no LavaMoat or SES runtime.',
								url: 'https://github.com/RabbyHub/Rabby/blob/7794bfb54e9cf26a72738d3bd8c2058961663d0c/package.json#not-line-specific',
							},
						],
					}),
					[Variant.MOBILE]: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The mobile app has no LavaMoat, SES or other dependency isolation configured.',
								url: 'https://github.com/RabbyHub/rabby-mobile/blob/784783cc9ddce0edf90b8a65e5c18bc02b57af00/package.json#not-line-specific',
							},
						],
					}),
				},
				dependencyVulnerabilityScanning: notSupported,
				hasPublicChangelog: supported({
					ref: 'https://github.com/RabbyHub/Rabby/releases',
				}),
				hermeticBuilds: notSupported,
				repositoryChangeControls: null,
				reproducibleBuilds: null,
			},
		},
		walletCall: notSupportedWithRef({
			ref: 'https://github.com/RabbyHub/Rabby/blob/fa9d0988e944f67e70da67d852cf3041d3b162da/src/background/controller/provider/controller.ts#L402-L407',
		}),
	},
	variants: {
		[Variant.MOBILE]: true,
		[Variant.BROWSER]: true,
	},
}
