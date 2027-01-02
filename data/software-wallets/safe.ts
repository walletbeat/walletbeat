import { gulshanpr } from '@/data/contributors/gulshanpr'
import { minimalsm } from '@/data/contributors/minimalsm'
import { nconsigny } from '@/data/contributors/nconsigny'
import { ackee } from '@/data/entities/ackee'
import { certora } from '@/data/entities/certora'
import type { SoftwareWallet } from '@/data/software-wallets'
import { AccountType, TransactionGenerationCapability } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { PrivateTransferTechnology } from '@/schema/features/privacy/transaction-privacy'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	type BugBountyProgramImplementation,
	CoverageBreadth,
	LegalProtectionType,
} from '@/schema/features/security/bug-bounty-program'
import {
	HardwareWalletConnection,
	HardwareWalletType,
	type SupportedHardwareWallet,
} from '@/schema/features/security/hardware-wallet-support'
import { PasskeyVerificationLibrary } from '@/schema/features/security/passkey-verification'
import { type ScamUrlWarning } from '@/schema/features/security/scam-alerts'
import { SecurityFlawSeverity } from '@/schema/features/security/security-audits'
import {
	CallDataDisplay,
	DataDisplayOptions,
	displaysFullTransactionDetails,
} from '@/schema/features/security/transaction-legibility'
import { RpcEndpointConfiguration } from '@/schema/features/self-sovereignty/chain-configurability'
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
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license' // assuming path
import {
	type ArtifactSigningDetails,
	RepositoryChangeControlState,
} from '@/schema/features/transparency/release-transparency'
import {
	type LooseReference,
	type MustRef,
	refNotNecessary,
	refTodo,
	type WithRef,
} from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { nonEmptySet } from '@/types/utils/non-empty'

const safeTransactionFeesArticleRef: LooseReference = {
	explanation: 'Safe states that transaction fees go to the blockchain network and not to Safe.',
	label: 'Safe help center article on transaction fees',
	url: 'https://help.safe.global/articles/1896549699-transaction-fees',
}

export const safe: SoftwareWallet = {
	metadata: {
		id: 'safe',
		displayName: 'Safe',
		tableName: 'Safe',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [nconsigny, minimalsm, gulshanpr],
		iconExtension: 'svg',
		lastUpdated: '2026-12-30',
		urls: {
			docs: ['https://docs.safe.global/'],
			repositories: [
				'https://github.com/safe-global/safe-wallet-monorepo',
				'https://github.com/safe-fndn',
			],
			websites: ['https://safe.global'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.safe,
			eip7702: notSupported,
			eoa: notSupported,
			mpc: notSupported,
			rawErc4337: supported({
				ref: refTodo,
				contract: 'UNKNOWN',
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
			}),
			safe: supported({
				ref: refNotNecessary,
				canDeployNew: true,
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
				supportedOwners: 'ANY_NUMBER_OF_SIGNERS',
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
			}),
		},
		addressResolution: {
			[Variant.BROWSER]: {
				ref: [
					{
						explanation:
							"The address field looks up ENS names on Ethereum through the app's own node connection, or through the user's custom node if one is set.",
						urls: [
							{
								label: 'Name resolver hook',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/web/src/components/common/AddressInput/useNameResolver.ts#L21-L36',
							},
							{
								label: 'ENS hub provider',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/web/src/hooks/useEnsHubProvider.ts#L31-L45',
							},
							{
								label: 'ENS resolution',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/packages/utils/src/utils/ens.ts#L67-L82',
							},
						],
					},
					{
						explanation:
							'An address with a network prefix is accepted only when the prefix matches the current network. Other chain-specific address formats are not recognized.',
						urls: [
							{
								label: 'Prefix parsing',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/packages/utils/src/utils/addresses.ts#L37-L54',
							},
							{
								label: 'Prefix validation',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/packages/utils/src/utils/validation.ts#L20-L32',
							},
						],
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
			[Variant.MOBILE]: {
				ref: [
					{
						explanation:
							'The send and address book fields accept only plain addresses, not ENS names.',
						urls: [
							{
								label: 'Recipient validation',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/mobile/src/features/Send/hooks/useRecipientValidation.ts#L51-L62',
							},
							{
								label: 'Contact schema',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/mobile/src/features/AddressBook/Contact/schemas/contactSchema.ts#L13-L28',
							},
						],
					},
				],
				chainSpecificAddressing: {
					erc7828: notSupported,
					erc7831: notSupported,
				},
				nonChainSpecificEnsResolution: notSupported,
			},
		},
		chainAbstraction: {
			[Variant.BROWSER]: {
				bridging: {
					builtInBridging: supported({
						ref: [
							{
								explanation:
									'When the user opens the bridge for the first time, Safe shows a notice. The notice tells the user that LiFi provides the bridge, that Safe does not control or audit it, and that the user accepts the risk of loss.',
								file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-web-chain-abstraction-bridge-notice.png',
								label: 'Safe web app notice about the external bridge provider',
								lastRetrieved: '2026-12-30',
							},
							{
								explanation: 'Safe loads the bridge page of LiFi inside its web app.',
								label: 'Address of the bridge page that Safe loads',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/apps/web/src/features/bridge/components/BridgeWidget/index.tsx#L38-L53',
							},
							{
								explanation:
									'The review screen opens with the fee details visible. The details show the network cost in dollars, and the widget fee as a percentage and in dollars.',
								file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-web-chain-abstraction-bridge-review.png',
								label: 'Safe web app review screen for a bridge of USDC from Ethereum to Arbitrum',
								lastRetrieved: '2026-12-30',
							},
							{
								explanation:
									'Each bridge transaction has a widget fee that is paid to LiFi. The Safe Ecosystem Foundation receives a part of this fee.',
								label: 'Safe help center article on the bridge widget fee',
								lastRetrieved: '2026-12-30',
								url: 'https://help.safe.global/articles/4682860081-how-does-the-widget-fee-work-for-native-bridge-transactions',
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
									WalletServiceFeeDisplayUnit.PERCENTAGE,
									WalletServiceFeeDisplayUnit.FIAT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.PERCENTAGE,
									WalletServiceFeeDisplayUnit.FIAT,
								),
							},
						},
						risksExplained: 'VISIBLE_BY_DEFAULT',
					}),
					suggestedBridging: notSupportedWithRef({
						ref: [
							{
								explanation:
									'When the amount is larger than the balance on the open network, Safe shows only the maximum value. Safe does not suggest a bridge from a different network.',
								file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-web-chain-abstraction-send-insufficient-balance.png',
								label: 'Safe web app send screen with an amount above the balance',
								lastRetrieved: '2026-12-30',
							},
							{
								explanation:
									'Safe compares the amount with the available balance of the token. If the amount is too large, Safe returns only an error message.',
								label: 'Amount check on the send screen of the Safe web app',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/apps/web/src/components/common/TokenAmountInput/index.tsx#L89-L109',
							},
						],
					}),
				},
				crossChainBalances: {
					ref: [
						{
							explanation:
								'The account list shows the total value of the account across its networks. The user can expand the account to see its value on each network.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-web-chain-abstraction-account-values.png',
							label: 'Safe web app account list with the value on each network',
							lastRetrieved: '2026-12-30',
						},
						{
							explanation:
								'The Assets page of a Workspace adds up each token across networks, and the user can expand the token to see its balance on each network. A Workspace needs a Safe Pro plan or a free trial.',
							urls: [
								{
									label: 'Token total across networks in a Workspace',
									url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/apps/web/src/features/spaces/components/SpaceAssets/HoldingsRows.tsx#L66-L102',
								},
								{
									label: 'Token balance on each network in a Workspace',
									url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/packages/views/src/features/spaces/components/SpaceAssets/AssetsRows.tsx#L184-L193',
								},
								{
									label: 'Workspace lock without an active plan',
									url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/apps/web/src/features/spaces/hooks/useWorkspaceLock.ts#L34-L71',
								},
							],
						},
						{
							explanation:
								'Outside a Workspace, Safe shows the token balances of only one network at a time. This example shows the balances on Arbitrum.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-web-chain-abstraction-overview-one-network.png',
							label: 'Safe web app Overview page with the tokens on Arbitrum',
							lastRetrieved: '2026-12-30',
						},
					],
					ether: {
						crossChainSumView: featureSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
					globalAccountValue: featureSupported,
					perChainAccountValue: featureSupported,
					usdc: {
						crossChainSumView: featureSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					},
				},
			},
			[Variant.MOBILE]: {
				bridging: {
					builtInBridging: notSupportedWithRef({
						ref: {
							explanation:
								'The home screen of the mobile app has only Receive and Send actions. The mobile app has no bridge feature.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-mobile-chain-abstraction-home.png',
							label: 'Safe mobile app home screen with the Receive and Send actions',
							lastRetrieved: '2026-12-30',
						},
					}),
					suggestedBridging: notSupportedWithRef({
						ref: {
							explanation:
								'When the amount is larger than the balance on the open network, the mobile app shows only an insufficient balance message.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-mobile-chain-abstraction-send-insufficient-balance.png',
							label: 'Safe mobile app send screen with an amount above the balance',
							lastRetrieved: '2026-12-30',
						},
					}),
				},
				crossChainBalances: {
					ref: [
						{
							explanation:
								'The account list adds up the value of the account on all of its networks.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-mobile-chain-abstraction-account-values.png',
							label: 'Safe mobile app account list with the total value of each account',
							lastRetrieved: '2026-12-30',
						},
						{
							explanation: 'The network list shows the value of the account on each network.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-mobile-chain-abstraction-network-values.png',
							label: 'Safe mobile app network list with the value on each network',
							lastRetrieved: '2026-12-30',
						},
						{
							explanation:
								'The token list shows the balances on only the network that is open. The user must change the network to see the balances on a different network.',
							file: 'public/references/wallets/safe/screenshots/2026-12-30-safe-mobile-chain-abstraction-home.png',
							label: 'Safe mobile app home screen with the tokens on Ethereum',
							lastRetrieved: '2026-12-30',
						},
						{
							explanation:
								'The mobile app loads the token balances of only the network that is open.',
							label: 'Token balance request in the Safe mobile app',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/397353869a1c698eeace1bf148e4b1dd6c971467/apps/mobile/src/hooks/useTotalBalances.ts#L34-L45',
						},
					],
					ether: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: notSupported,
					},
					globalAccountValue: featureSupported,
					perChainAccountValue: featureSupported,
					usdc: {
						crossChainSumView: notSupported,
						perChainBalanceViewAcrossMultipleChains: notSupported,
					},
				},
			},
		},
		chainConfigurability: supported({
			ref: refTodo,
			customChainRpcEndpoint: notSupported,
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
			delegation: null,
		},
		integration: {
			browser: 'WEB_BASED_WALLET',
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: [
					{
						explanation: 'The Safe{Wallet} web and mobile apps are licensed under GPL-3.0.',
						label: 'Safe License File',
						url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/d09c30200d532d36570f4b8c6b886130ebdf7170/LICENSE#L1-L2',
					},
				],
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'SafeDAO has received ecosystem grants. This Optimism governance forum post is an example grant proposal.',
					url: 'https://gov.optimism.io/t/draft-gf-phase-1-proposal-old-template-safe/3400',
				},
				{
					explanation:
						'Safe community updates covering grants and RPGF-related support across ecosystems.',
					url: 'https://forum.safe.global/t/safedao-community-updates/4213',
				},
				{
					explanation:
						'Community‑Aligned Fees: revenue (e.g., Native Swaps) pledged to SafeDAO. The fee approach is explained publicly.',
					url: 'https://safefoundation.org/blog/safedao-community-aligned-fees-introduction',
				},
				{
					explanation:
						'Safe, then called Gnosis Safe, raised $100 million in 2022 in a round led by the venture firm 1kx.',
					label: 'Safe funding announcement',
					url: 'https://safefoundation.org/blog/gnosis-safe-raises-usd100-million-led-by-1kx-to-unlock-digital-asset',
				},
				{
					explanation:
						'SAFE tokenomics and governance scope. The token is currently used primarily for SafeDAO treasury resource allocation (e.g., grants).',
					url: 'https://safefoundation.org/blog/safe-tokenomics',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: true,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: false,
				transparentConvenienceFees: true,
				ventureCapital: true,
			},
		},
		multiAddress: supported({
			ref: [
				{
					explanation:
						'Both apps keep a list of Safe accounts, and users can create or add existing accounts.',
					urls: [
						{
							label: 'Web: accounts list',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/web/src/features/myAccounts/components/AccountsHeader/index.tsx#L54-L69',
						},
						{
							label: 'Mobile: add existing account',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/6ca3977268dd2635957193b0bd55e4437b4570ea/apps/mobile/src/features/AccountsSheet/MyAccounts/MyAccountsFooter.tsx#L29-L37',
						},
					],
				},
			],
		}),
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			appIsolation: null,
			dataCollection: null,
			privacyPolicy: 'https://safe.global/privacy',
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
			accountRecovery: null,
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: [
					{
						explanation:
							'Safe runs its own bug bounty program by email. It covers smart contract vulnerabilities only, and Safe{Wallet} (web, mobile, and backend) is generally out of scope. Each report needs a bond of 1337 SAFE tokens, which is returned in full after a 30-day lockup.',
						label: 'Safe bug bounty program',
						url: 'https://docs.safefoundation.org/security/bug-bounty',
					},
					{
						explanation:
							'Safe added its bug bounty program page to its documentation on 2020-07-20, with rewards of up to $100,000.',
						label: 'Bug bounty program page added to the Safe docs',
						url: 'https://github.com/safe-global/safe-docs/blob/b0314fb084a475ac0c990abbd0d38e551fe7687c/docs/intro_bug_bounty.md#L7-L8',
					},
				],
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: nonEmptySet(CoverageBreadth.SMART_CONTRACTS_ONLY),
				dateStarted: '2020-07-20' as const,
				disclosure: notSupported,
				legalProtections: supported({
					type: LegalProtectionType.LEGAL_ASSURANCE,
					ref: [
						{
							explanation:
								'The program page says that Safe will not pursue legal action against reports that follow its guidelines. It does not use the term Safe Harbor.',
							label: 'Safe bug bounty program',
							url: 'https://docs.safefoundation.org/security/bug-bounty',
						},
					],
				}),
				platform: BugBountyPlatform.SELF_HOSTED,
				rewards: supported({
					currency: 'USDC',
					maximum: 1000000,
					minimum: 0,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: 'NOT_APPLICABLE',
					duressMode: notSupportedWithRef({
						ref: {
							explanation: 'The web app signs with the wallet that the user connects to it.',
							label: 'Signer selection in the web app source code',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/web/src/services/tx/tx-sender/sdk.ts#L167-L181',
						},
					}),
				},
				[Variant.MOBILE]: {
					basicUnlock: 'NO_LOCK_MECHANISM',
					duressMode: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The mobile app does not ask for biometrics or a passcode when it opens.',
								label: 'App launch navigation in the mobile app source code',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/mobile/src/navigation/NavigationGuardHOC.tsx#L41-L68',
							},
							{
								explanation:
									'The mobile app asks for biometrics or the phone passcode only when it signs with a key stored in the app.',
								label: 'Transaction signing in the mobile app source code',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/mobile/src/features/ConfirmTx/components/ReviewAndConfirm/ReviewAndConfirmContainer.tsx#L47-L53',
							},
						],
					}),
				},
			},
			hardwareWalletSupport: {
				ref: refTodo,
				wallets: {
					[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.KEYSTONE]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.WALLET_CONNECT],
					}),
					[HardwareWalletType.GRIDPLUS]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.WALLET_CONNECT],
					}),
				},
			},
			keysHandling: null,
			lightClient: {
				ethereumL1: notSupportedWithRef({
					ref: [
						{
							explanation:
								'With its Ethereum RPC set to a test proxy that reports false ERC-20 balances, Safe shows the real balance of 1.99988 USDC. Safe does not get token balances from the RPC endpoint.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-usdc-balance.png',
							label: 'Safe web app asset list showing 1.99988 USDC',
						},
						{
							explanation:
								'The maximum amount that Safe lets the user send is the real balance of 1.999883 USDC.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-send-usdc.png',
							label: 'Safe web app send screen for USDC',
						},
						{
							explanation:
								'The Ethereum RPC provider is set to a local test proxy that reports false ERC-20 balances.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-custom-rpc.png',
							label: 'Safe web app Environment variables page with a custom RPC provider',
						},
						{
							explanation:
								'Safe sends `eth_chainId`, `eth_getCode`, `eth_call` and `eth_accounts` requests through the proxy. None of them is an ERC-20 balance query, so the proxy does not change a balance.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-lying-proxy-log.png',
							label: 'Log of the lying RPC proxy during the Safe test',
						},
						{
							explanation:
								'Safe loads token balances from the Safe Client Gateway at `safe-client.safe.global`, not from the RPC endpoint that the user sets.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-balance-request.png',
							label: 'Browser network log of the Safe balance request',
						},
						{
							explanation:
								'The Safe Client Gateway returns the USDC balance as 1999883 base units, which is 1.999883 USDC. Safe shows this value with no verification against the chain.',
							file: 'public/references/wallets/safe/screenshots/2026-11-23-safe-browser-balance-response.png',
							label: 'Safe Client Gateway response with the USDC balance',
						},
						{
							explanation:
								'Safe gets token balances from the balances endpoint of the Safe Client Gateway.',
							label: 'Safe balance query to the Safe Client Gateway',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/ad1f9fd9d9b1ef2885aad0e6fec56ee051067f88/packages/store/src/gateway/AUTO_GENERATED/balances.ts#L1-L18',
						},
					],
				}),
			},
			passkeyVerification: supported({
				ref: [
					{
						url: 'https://github.com/safe-fndn/safe-modules/tree/main/modules/passkey/contracts/vendor/FCL',
					},
					{
						explanation: 'Safe uses FCL P256 verifier for passkey verification.',
						url: 'https://github.com/safe-fndn/safe-modules/blob/1e57772571fc72471b7bc3203fde9b1799fb87d4/modules/passkey/contracts/verifiers/FCLP256Verifier.sol#not-line-specific',
					},
				],
				details: 'Safe uses FreshCryptoLib for passkey verification in their 4337 modules.',
				library: PasskeyVerificationLibrary.FRESH_CRYPTO_LIB,
				libraryUrl:
					'https://github.com/safe-fndn/safe-modules/tree/main/modules/passkey/contracts/vendor/FCL',
			}),
			publicSecurityAudits: [
				{
					ref: 'https://github.com/safe-fndn/safe-smart-account/blob/a0f4c3691fc4385ceb09785b0c0b76f5a2d09c20/docs/Safe_Audit_Report_1_5_0_Certora.pdf#binary-file',
					auditDate: '2025-01-14',
					auditor: certora,
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: 'https://github.com/safe-fndn/safe-smart-account/blob/a0f4c3691fc4385ceb09785b0c0b76f5a2d09c20/docs/Safe_Audit_Report_1_5_0_Ackee.pdf#binary-file',
					auditDate: '2025-05-28',
					auditor: ackee,
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: 'ALL_VARIANTS',
				},
				{
					ref: {
						explanation:
							'Certora reviewed how the mobile app stores and uses private keys. Safe fixed all critical and high findings. Safe disregarded the medium-severity finding M-01, and the private key import still keeps the key in React state.',
						label: 'Certora Safe{Mobile} security assessment report',
						url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/mobile/docs/audits/2025.07%20-%20Certora%20Audit.pdf#binary-file',
					},
					auditDate: '2025-07-14',
					auditor: certora,
					codeSnapshot: {
						commit: 'b1577a32884eb1c77eeeaee5faec959711d26133',
						date: '2025-07-02',
					},
					unpatchedFlaws: [
						{
							name: 'Private key remains exposed in React state for too long',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: { [Variant.MOBILE]: true },
				},
			],
			scamAlerts: {
				contractTransactionWarning: supported({
					ref: refTodo,
					contractRegistry: true, //blockaid
					leaksContractAddress: true,
					leaksUserAddress: true,
					leaksUserIp: true,
					previousContractInteractionWarning: false,
					recentContractWarning: true, //blockaid
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: refTodo,
					leaksUserAddress: true,
					leaksUserIp: true,
					leaksVisitedUrl: 'FULL_URL',
				}),
				sendTransactionWarning: supported({
					ref: refTodo,
					addressPoisoningDetection: false,
					leaksRecipient: true,
					leaksUserAddress: true,
					leaksUserIp: true,
					newRecipientWarning: true, //blockaid
					userWhitelist: true,
				}),
				unlimitedApprovalWarning: null,
			},
			securityBestPractices: null,
			transactionLegibility: {
				ref: refTodo,
				erc4361: null,
				erc7730: null,
				erc8213: supported({
					ref: refTodo,
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
					},
					messageSigningLegibility: null,
				}),
				transactionDetailsDisplay: displaysFullTransactionDetails,
				transactionSimulations: null,
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				[Variant.BROWSER]: {
					ref: [
						{
							explanation:
								'Safe transaction review for a swap that sells 1 USDC with the built-in swap. The transaction approves the token and places the order together. The approval sets the USDC allowance of the CoW Protocol vault relayer to exactly 1 USDC, the amount sold.',
							file: 'public/references/wallets/safe/screenshots/2026-11-30-safe-browser-swap-approve-exact-amount.png',
							label: 'Safe transaction review showing a USDC allowance of exactly 1 for the swap',
							lastRetrieved: '2026-11-30',
						},
						{
							explanation:
								'The web app has no page that lists or revokes token approvals. Its security overview defines a token approvals check, but this check is commented out, so the app does not show it.',
							label: 'Token approvals check commented out',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/web/src/features/security/data/securityChecks.ts#L63-L70',
						},
						{
							explanation:
								'The built-in swap uses the CoW Swap widget. Safe turns on the `disableInfiniteApprove` setting of the widget.',
							label: 'Safe swap widget settings',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/web/src/features/swap/helpers/widgetParams.ts#L49-L61',
						},
						{
							explanation:
								'With `disableInfiniteApprove` turned on, the CoW Swap widget approves only the amount of the trade and never an unlimited amount.',
							urls: [
								{
									label: 'Description of the widget setting',
									url: 'https://github.com/cowprotocol/cowswap/blob/564f4c865fc82e57fa030e506dd8a80c786a082c/libs/widget-lib/src/types.ts#L463-L470',
								},
								{
									label: 'Approval amount when the setting is on',
									url: 'https://github.com/cowprotocol/cowswap/blob/564f4c865fc82e57fa030e506dd8a80c786a082c/apps/cowswap-frontend/src/modules/erc20Approve/hooks/useGetAmountToSignApprove.tsx#L51-L58',
								},
							],
						},
						{
							explanation:
								'A Safe account approves the token and places the swap order in one transaction. This transaction uses the same approval amount.',
							urls: [
								{
									label: 'Approval amount for Safe accounts',
									url: 'https://github.com/cowprotocol/cowswap/blob/564f4c865fc82e57fa030e506dd8a80c786a082c/apps/cowswap-frontend/src/modules/tradeFlow/hooks/useSafeBundleFlowContext.ts#L15-L18',
								},
								{
									label: 'Approval in the Safe swap transaction',
									url: 'https://github.com/cowprotocol/cowswap/blob/564f4c865fc82e57fa030e506dd8a80c786a082c/apps/cowswap-frontend/src/modules/tradeFlow/services/safeBundleFlow/safeBundleApprovalFlow.ts#L80-L87',
								},
							],
						},
					],
					approvalsManagement: notSupported,
					builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
				},
				[Variant.MOBILE]: {
					ref: [
						{
							explanation:
								'The home screen of the mobile app has only Receive and Send actions. The mobile app has no swap or bridge feature, and no page that lists or revokes token approvals.',
							label: 'Mobile app home screen actions',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/0ffb1a07424e51cf56898de62fb51e28004d989b/apps/mobile/src/features/Assets/components/AssetsHeader/AssetsHeader.tsx#L35-L72',
						},
					],
					approvalsManagement: notSupported,
					builtInSwapApprovals: 'NO_BUILT_IN_SWAP',
				},
			},
			transactionSubmission: {
				l1: {
					ref: refTodo,
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: featureSupported,
				},
				l2: {
					ref: refTodo,
					[TransactionSubmissionL2Type.arbitrum]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
					[TransactionSubmissionL2Type.opStack]:
						TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
				},
			},
		},
		transparency: {
			operationFees: {
				[Variant.BROWSER]: {
					builtInErc20Swap: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'When the swap widget first opens, it shows one cost figure in dollars next to the exchange rate. It does not itemize the widget fee or the network costs.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-swap-default.png',
								label: 'Safe web app swap widget for a swap from USDC, as it first opens',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One click on the exchange rate row opens the fee details. They show the widget fee as a percentage, and the widget fee and the network costs as token amounts with their value in dollars.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-swap-fees-expanded.png',
								label: 'Safe web app swap widget with the fee details opened',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'The Safe transaction review for the swap order shows the widget fee as a percentage. The network costs of the order are part of the minimum amount received, so they are not itemized.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-swap-order-review.png',
								label: 'Safe web app review of the swap order with the widget fee row',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'Safe lists the widget fee tiers. It states that the fee percentage is always visible in the interface, and that part of the fee goes to the Safe Foundation.',
								label: 'Safe help center article on the native swap widget fee',
								url: 'https://help.safe.global/articles/9969629388-how-does-the-widget-fee-work-for-native-swaps',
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
									WalletServiceFeeDisplayUnit.PERCENTAGE,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
									WalletServiceFeeDisplayUnit.FIAT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.PERCENTAGE,
									WalletServiceFeeDisplayUnit.FIAT,
								),
							},
						},
					}),
					erc20L1Transfer: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'By default, the USDC send screen shows a single "Estimated fee" figure in ETH, with no breakdown.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-erc20-send-fee-default.png',
								label: 'Safe web app USDC send screen with the "Estimated fee" row closed',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One click on the "Estimated fee" row opens it. It shows the gas limit, the maximum priority fee, and the maximum fee.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-erc20-send-fee-expanded.png',
								label: 'Safe web app USDC send screen with the "Estimated fee" row opened',
								lastRetrieved: '2026-11-18',
							},
							safeTransactionFeesArticleRef,
						],
						fees: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: false,
								[FeeType.WALLET_FEE]: false,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
					ethL1Transfer: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'By default, the ETH send screen shows a single "Estimated fee" figure in ETH, with no breakdown.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-eth-send-fee-default.png',
								label: 'Safe web app ETH send screen with the "Estimated fee" row closed',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One click on the "Estimated fee" row opens it. It shows the gas limit, the maximum priority fee, and the maximum fee.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-eth-send-fee-expanded.png',
								label: 'Safe web app ETH send screen with the "Estimated fee" row opened',
								lastRetrieved: '2026-11-18',
							},
							safeTransactionFeesArticleRef,
						],
						fees: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: false,
								[FeeType.WALLET_FEE]: false,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
					uniswapUSDCToEtherSwap: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'The request from Uniswap shows the USDC approval, the `Permit2` approval, and the Uniswap router call. Its fee section shows that Safe charges no execution fee, and shows a single maximum gas fee in ETH. The Uniswap fee is part of the swap price, so it is not itemized.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-uniswap-swap-request.png',
								label: 'Safe web app request from Uniswap for a USDC to ETH swap',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'By default, the execution screen for the swap shows a single "Estimated fee" figure in ETH, with no breakdown.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-uniswap-swap-fee-default.png',
								label:
									'Safe web app execution screen for the Uniswap swap with the "Estimated fee" row closed',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One click on the "Estimated fee" row opens it. It shows the gas limit, the maximum priority fee, and the maximum fee.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-web-uniswap-swap-fee-expanded.png',
								label:
									'Safe web app execution screen for the Uniswap swap with the "Estimated fee" row opened',
								lastRetrieved: '2026-11-18',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
				},
				[Variant.MOBILE]: {
					builtInErc20Swap: notSupported,
					erc20L1Transfer: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'By default, the USDC send screen of the Android app shows a single estimated network fee in ETH, with no breakdown. It also shows that Safe charges no execution fee.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-erc20-send-fee-default.png',
								label: 'Safe Android app USDC send screen with the estimated network fee',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One tap on the network fee opens a sheet that shows the maximum fee, the maximum priority fee, and the gas limit.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-erc20-send-fee-expanded.png',
								label: 'Safe Android app network fee sheet for the USDC send',
								lastRetrieved: '2026-11-18',
							},
							safeTransactionFeesArticleRef,
						],
						fees: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: false,
								[FeeType.WALLET_FEE]: false,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
					ethL1Transfer: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'By default, the ETH send screen of the Android app shows a single estimated network fee in ETH, with no breakdown. It also shows that Safe charges no execution fee.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-eth-send-fee-default.png',
								label: 'Safe Android app ETH send screen with the estimated network fee',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One tap on the network fee opens a sheet that shows the maximum fee, the maximum priority fee, and the gas limit.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-eth-send-fee-expanded.png',
								label: 'Safe Android app network fee sheet for the ETH send',
								lastRetrieved: '2026-11-18',
							},
							safeTransactionFeesArticleRef,
						],
						fees: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: false,
								[FeeType.WALLET_FEE]: false,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
					uniswapUSDCToEtherSwap: supported<OperationFeeDisplay>({
						ref: [
							{
								explanation:
									'The request from Uniswap shows the Ethereum network, three actions, and the USDC and ETH balance changes. Its fee section shows that Safe charges no execution fee. The Uniswap fee is part of the swap price, so it is not itemized.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-uniswap-swap-request.png',
								label: 'Safe Android app request from Uniswap for a USDC to ETH swap',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'By default, the execution screen for the swap shows a single estimated network fee in ETH, with no breakdown.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-uniswap-swap-fee-default.png',
								label: 'Safe Android app execution screen for the Uniswap swap',
								lastRetrieved: '2026-11-18',
							},
							{
								explanation:
									'One tap on the network fee opens a sheet that shows the maximum fee, the maximum priority fee, and the gas limit.',
								file: 'public/references/wallets/safe/screenshots/2026-11-18-safe-android-uniswap-swap-fee-expanded.png',
								label: 'Safe Android app network fee sheet for the Uniswap swap',
								lastRetrieved: '2026-11-18',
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
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
							},
						},
					}),
				},
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: {
					[Variant.BROWSER]: supported<ArtifactSigningDetails>({
						ref: [
							{
								explanation:
									"Safe's release system signs each web release and publishes a signed record of the release archive on the public Sigstore log.",
								urls: [
									{
										label: 'Signed release tag',
										url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/d09c30200d532d36570f4b8c6b886130ebdf7170/.github/workflows/web-tag-release.yml#L69-L71',
									},
									{
										label: 'Release archive attestation',
										url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/d09c30200d532d36570f4b8c6b886130ebdf7170/.github/workflows/web-tag-release.yml#L206-L213',
									},
								],
							},
							{
								explanation:
									'The web release job can write attestations. It uses `actions/attest` to create a signed build provenance attestation for the release archive.',
								label: 'Safe web release workflow',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/.github/workflows/web-tag-release.yml#L100-L104,L214-L217',
							},
							{
								explanation:
									'GitHub publishes the attestations of the Safe repository. Each attestation is signed with the identity of the GitHub Actions workflow that built the artifact.',
								label: 'Safe repository attestations',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/attestations',
							},
							{
								explanation:
									'The attestation for the `web-v1.105.0` release archive is in the public Sigstore transparency log.',
								label: 'Sigstore transparency log entry',
								url: 'https://search.sigstore.dev/?logIndex=3669618074',
							},
						],
						publication: 'SIGSTORE_REKOR',
						signer: 'BUILD_INFRA_IDENTITY',
					}),
					[Variant.MOBILE]: notSupported,
				},
				dependencyAgeGate: null,
				dependencyLocking: {
					[Variant.BROWSER]: supported({
						ref: [
							{
								explanation:
									'The shared Yarn setup action installs dependencies with `yarn install --immutable`, which fails if `yarn.lock` would change.',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/.github/actions/yarn/action.yml#L65-L68',
							},
							{
								explanation:
									'The web release job uses this action to install dependencies before it builds the release.',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/.github/workflows/web-tag-release.yml#L143-L148',
							},
						],
					}),
					[Variant.MOBILE]: notSupportedWithRef({
						ref: [
							{
								explanation:
									"Safe builds the mobile app with the Expo build service. The public production build profile does not set `EAS_NO_FROZEN_LOCKFILE`. However, it uses the `production` environment, which also loads private environment variables from Safe's Expo account.",
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/apps/mobile/eas.json#L7-L15,L44-L61',
							},
							{
								explanation:
									'The mobile app uses Expo SDK 55 and React Native 0.83. These versions meet the version condition of the Expo build service for a frozen lockfile.',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/apps/mobile/package.json#L97,L122',
							},
							{
								explanation:
									'The Expo build service uses a frozen lockfile for Expo SDK 53 or newer and React Native 0.79 or newer, but only if `EAS_NO_FROZEN_LOCKFILE` is not set. A private environment variable can set it, so the public build configuration does not decide this.',
								url: 'https://github.com/expo/eas-cli/blob/f4b4f035b04a42618ef0338f84ef621dc5511221/packages/build-tools/src/utils/packageManager.ts#L137-L164',
							},
							{
								explanation:
									'With Yarn 2 or newer, a frozen lockfile install runs `yarn install --immutable`. Otherwise, the install runs `yarn install --no-immutable`, which can change `yarn.lock`. Public evidence does not show that the mobile release build locks its dependencies.',
								url: 'https://github.com/expo/eas-cli/blob/f4b4f035b04a42618ef0338f84ef621dc5511221/packages/build-tools/src/common/installDependencies.ts#L43-L54',
							},
						],
					}),
				},
				dependencySandboxing: notSupportedWithRef({
					ref: {
						explanation:
							'Dependencies are not isolated from each other or from the app when it runs. This setting only stops dependencies from running scripts during installation.',
						label: 'Install scripts setting',
						url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/d09c30200d532d36570f4b8c6b886130ebdf7170/.yarnrc.yml#L7',
					},
				}),
				dependencyVulnerabilityScanning: supported<WithRef<{}>>({
					ref: {
						explanation:
							'Dependabot watches dependencies for known security flaws and opens updates to fixed versions, as in these examples.',
						urls: [
							{
								label: 'Security update for `fast-uri`',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/pull/8829',
							},
							{
								label: 'Security update for `proxy-addr`',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/pull/8964',
							},
						],
					},
				}),
				hasPublicChangelog: {
					[Variant.BROWSER]: supported({
						ref: {
							explanation: 'Safe publishes web app release notes via GitHub Releases.',
							label: 'Safe web app releases on GitHub',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/releases',
						},
					}),
					[Variant.MOBILE]: supported<MustRef<{}>>({
						ref: [
							{
								explanation:
									'The App Store version history lists release notes for each version of the Safe mobile app.',
								label: 'Safe mobile app on the App Store',
								url: 'https://apps.apple.com/us/app/safe-mobile/id6748754793',
							},
							{
								explanation:
									'The iOS and Android apps are built from one app configuration with one version number, so the App Store version history also covers the Android releases.',
								label: 'Safe mobile app version',
								url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/35070b7353c03fe1007f04b48f58cd0ca2afe00e/apps/mobile/app.config.ts#L30-L34',
							},
							{
								explanation:
									'The Google Play listing shows the release notes of the latest Android version only.',
								label: 'Safe mobile app on Google Play',
								url: 'https://play.google.com/store/apps/details?id=global.safe.mobileapp',
							},
						],
					}),
				},
				hermeticBuilds: notSupported,
				repositoryChangeControls: {
					ref: [
						{
							explanation:
								'The main branch, which releases are built from, cannot be deleted or force-pushed, and changes must go through a pull request. Its public rules do not require an approving review or passing checks.',
							label: 'Rules for the main branch',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/rules/15670114',
						},
						{
							explanation: 'Release tags cannot be deleted or moved.',
							label: 'Rules for tags',
							url: 'https://github.com/safe-global/safe-wallet-monorepo/rules/16698869',
						},
					],
					branchDeletionBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					forcePushBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					requiredChecks: RepositoryChangeControlState.UNVERIFIABLE,
					requiredReview: RepositoryChangeControlState.UNVERIFIABLE,
					tagsImmutable: RepositoryChangeControlState.VERIFIABLY_PRESENT,
				},
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: supported({
			ref: {
				explanation: 'Safe supports EIP-5792 for transaction batching.',
				url: 'https://github.com/safe-global/safe-wallet-monorepo/blob/f918ceb9b561dd3a27af96903071cd56c1fb5ddd/apps/web/src/services/safe-wallet-provider/index.ts#L184',
			},
			atomicMultiTransactions: featureSupported,
		}),
	},
	variants: {
		[Variant.MOBILE]: true,
		[Variant.BROWSER]: true,
	},
}
