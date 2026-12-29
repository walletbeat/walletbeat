import { mattmatt } from '@/data/contributors/0xmattmatt'
import { AryaS } from '@/data/contributors/4ryas'
import { apoorvLathey } from '@/data/contributors/apoorv-lathey'
import { minimalsm } from '@/data/contributors/minimalsm'
import type { SoftwareWallet } from '@/data/software-wallets'
import { metamask7702DelegatorContract } from '@/data/wallet-contracts/metamask-7702-delegator'
import { AccountType, TransactionGenerationCapability } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { WalletProfile } from '@/schema/features/profile'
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
	BasicBenchmarkTransactions,
	CallDataDisplay,
	ComplexBenchmarkTransactions,
	DataDisplayOptions,
	MessageSigningDetails,
	SimulationBenchmarkTransactions,
	type SoftwareWalletErc7730,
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
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { OrderflowDisclosureLevel } from '@/schema/features/transparency/orderflow'
import { refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { nonEmptySet } from '@/types/utils/non-empty'

export const walletchan: SoftwareWallet = {
	metadata: {
		id: 'walletchan',
		displayName: 'WalletChan',
		tableName: 'WalletChan',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [minimalsm, AryaS, mattmatt, apoorvLathey],
		iconExtension: 'png',
		lastUpdated: '2026-12-27',
		urls: {
			docs: ['https://docs.walletchan.com'],
			others: [
				{ label: 'Discord', url: 'https://walletchan.com/discord' },
				{
					label: 'Chrome Web Store',
					url: 'https://chromewebstore.google.com/detail/walletchan/kofbkhbkfhiollbhjkbebajngppmpbgc',
				},
				{
					label: 'Firefox Add-ons',
					url: 'https://addons.mozilla.org/en-US/firefox/addon/walletchan/',
				},
			],
			repositories: ['https://github.com/walletchan/walletchan'],
			socials: {
				x: 'https://x.com/walletchan_',
			},
			websites: ['https://walletchan.com'],
		},
	},
	features: {
		accountSupport: {
			defaultAccountType: AccountType.eoa,
			eip7702: supported({
				ref: [
					{
						explanation:
							'Eligible local and GridPlus accounts can delegate to the MetaMask stateless account contract.',
						label: 'WalletChan default delegation contract',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/constants/chainRegistry.ts#not-line-specific',
					},
					{
						explanation:
							'Local accounts can use USDC on Base to fund gas for a batch that includes the first delegation.',
						label: 'Gas Tank delegation funding',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/gasTank/preSigned.ts#not-line-specific',
					},
				],
				contract: metamask7702DelegatorContract,
			}),
			eoa: supported({
				ref: {
					explanation:
						'Local seed accounts use BIP39 phrases and BIP44 derivation. Local secrets can be revealed with master authorization.',
					label: 'WalletChan seed derivation',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
				},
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
				ref: [
					{
						explanation:
							'Imported multisig accounts use their existing owners and threshold. Safe Bunkers also allow new Safe deployment from a source phrase.',
						label: 'WalletChan Safe accounts',
						url: 'https://docs.walletchan.com/accounts/safe',
					},
					{
						explanation:
							'A source phrase controls a newly deployed single-owner Safe. Bunker transactions rotate its owner.',
						label: 'WalletChan Safe Bunker deployment',
						url: 'https://docs.walletchan.com/accounts/safe-bunker',
					},
				],
				canDeployNew: true,
				controllingSharesInSelfCustodyByDefault: 'USER_MAKES_EXPLICIT_CHOICE',
				keyRotationTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
				supportedOwners: 'ANY_NUMBER_OF_SIGNERS',
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_OPEN_SOURCE_STANDALONE_APP,
			}),
		},
		addressResolution: {
			ref: [
				{
					explanation: 'ENS resolution uses the selected Ethereum RPC endpoint.',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/lib/ensUtils.ts#not-line-specific',
				},
				{
					explanation:
						'Send accepts ERC-7828 recipients. Chain labels and ENS addresses resolve through the configured Ethereum RPC.',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/lib/erc7828Resolution.ts#not-line-specific',
				},
				{
					explanation:
						'Verified with local Ethereum and Base fixtures. Review is blocked until the selected network matches the recipient network.',
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-erc7828-recipient.png',
					label: 'WalletChan ERC-7828 recipient resolved on Base',
					lastRetrieved: '2026-12-27',
				},
			],
			chainSpecificAddressing: {
				erc7828: supported<AddressResolutionData>({ medium: 'CHAIN_CLIENT' }),
				erc7831: notSupported,
			},
			nonChainSpecificEnsResolution: supported<AddressResolutionData>({ medium: 'CHAIN_CLIENT' }),
		},
		chainAbstraction: {
			bridging: {
				builtInBridging: supported({
					ref: [
						{
							explanation:
								'One quote expansion shows the wallet fee percentage, route, protocol fee, and available gas estimate before confirmation.',
							label: 'WalletChan bridge quote details',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/BridgeQuoteDisplay.tsx#not-line-specific',
						},
						{
							explanation:
								'The confirmation displays the bridge fee in native tokens and fiat when available. It does not explain the trust assumptions of the bridge.',
							label: 'WalletChan bridge confirmation fee',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapConfirmation.tsx#not-line-specific',
						},
						{
							explanation:
								'The confirmation displays network gas fees, complementing the wallet and protocol fees disclosed on the quote screen.',
							label: 'WalletChan bridge network fees',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapDecisionSummary.tsx#not-line-specific',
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
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.PERCENTAGE,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
					},
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupportedWithRef({
					ref: [
						{
							explanation: 'Insufficient Send balances do not trigger bridge suggestions.',
							label: 'WalletChan insufficient Send balance',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Transfer/AmountSection.tsx#not-line-specific',
						},
						{
							explanation:
								'Users select bridge networks manually. Insufficient balances block review.',
							label: 'WalletChan insufficient swap balance',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapView.tsx#not-line-specific',
						},
					],
				}),
			},
			crossChainBalances: {
				ref: {
					explanation:
						'The portfolio supports all-network and per-network views. Unify balances groups canonical ETH and USDC across networks.',
					label: 'WalletChan portfolio views',
					url: 'https://docs.walletchan.com/wallet/home-and-portfolio',
				},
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
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-onboarding-ethereum-rpc.png',
					label: 'WalletChan Ethereum RPC configuration before account setup',
					lastRetrieved: '2026-12-27',
				},
				{
					explanation:
						'WalletChan used the local Ethereum RPC selected before seed creation and private key import. The proxy recorded no requests to the default Ethereum providers during setup.',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/pages/onboarding/EthereumRpcSetupStep.tsx#not-line-specific',
				},
				{
					explanation:
						'Validation probes only the chosen endpoint and requires Ethereum mainnet. The saved RPC remains in use through setup and wallet reload.',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/pages/onboarding/useOnboardingEthereumRpc.ts#not-line-specific',
				},
				{
					explanation:
						'The settings let the user add an RPC endpoint to each network, including Ethereum and L2 networks, and select it as the endpoint in use.',
					label: 'WalletChan RPC endpoint settings code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Settings/RpcEndpointManager.tsx#L341-L350',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-add-ethereum-rpc-endpoint.png',
					label: 'WalletChan form to add an Ethereum RPC endpoint',
					lastRetrieved: '2026-12-27',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-ethereum-self-hosted-rpc-in-use.png',
					label: 'WalletChan with a self-hosted Ethereum RPC endpoint in use',
					lastRetrieved: '2026-12-27',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-base-rpc-endpoints.png',
					label: 'WalletChan RPC endpoint list for Base',
					lastRetrieved: '2026-12-27',
				},
				{
					explanation:
						'Users can add a custom EVM network and RPC. WalletChan blocks a mismatched chain ID and warns if the endpoint cannot be verified.',
					label: 'WalletChan add network code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Settings/AddChain.tsx#L226-L235',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-add-custom-network.png',
					label: 'WalletChan form to add a custom network',
					lastRetrieved: '2026-12-27',
				},
				{
					explanation:
						'When the WalletChan portfolio service is not available, the wallet reads balances from the RPC endpoint of each network.',
					label: 'WalletChan portfolio fallback code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/portfolio/tokenCatalog.ts#L86-L90',
				},
				{
					explanation:
						'WalletChan batches ETH and ERC-20 balance requests through Multicall on the network RPC.',
					label: 'WalletChan onchain balance code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/portfolio/onchainBalances.ts#L115-L149',
				},
				{
					explanation:
						'The token picker shows 100 test USDC and 2.49989 ETH on a local development node with chain ID 1. The local cache contained token metadata and a bundled USDC logo. The wallet read balances from the node.',
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-token-balance-before.png',
					label: 'Balances before the local ERC-20 transfer',
					lastRetrieved: '2026-12-27',
				},
				{
					explanation:
						'WalletChan sends signed transactions to the RPC endpoint of the network with standard Ethereum RPC methods.',
					label: 'WalletChan transaction broadcast code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/localSigning/transactionBroadcast.ts#L72-L81',
				},
				{
					explanation:
						'WalletChan confirmed a transfer of 10 test USDC through the configured RPC. The local node reported 90 tokens for the sender and 10 for the recipient.',
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-send-confirmed.png',
					label: 'Confirmed local ERC-20 transfer',
					lastRetrieved: '2026-12-27',
				},
			],
			customChainRpcEndpoint: featureSupported,
			l1: supported({
				ref: [
					{
						explanation:
							'Seed creation and private key import each reached this screen in separate fresh Chromium profiles with external services blocked.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-setup-success.png',
						label: 'Account setup with external services blocked',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'WalletChan sent 10 test USDC between disposable accounts on a local development node with chain ID 1. The browser proxy allowed only the Ethereum RPC methods listed by Walletbeat and blocked all other destinations.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-send-review.png',
						label: 'ERC-20 transfer using only the configured RPC',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'The token balance fell from 100 to 90. The Ether balance fell from 2.49989 to 2.49978 to cover gas.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-token-balance-after.png',
						label: 'Balances after the local ERC-20 transfer',
						lastRetrieved: '2026-12-27',
					},
				],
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
				fee: { crossChainGas: featureSupported, walletSponsored: notSupported },
			},
		},
		integration: {
			browser: {
				ref: [
					{
						explanation:
							'WalletChan announces itself to apps with EIP-6963. It also sets the standard provider object that older apps look for.',
						label: 'WalletChan provider announcement code',
						url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/src/chrome/provider/inpage/announcement.ts#L7-L58',
					},
					{
						explanation:
							'The provider offers the EIP-1193 request method and sends connect, account change and network change events.',
						label: 'WalletChan provider code',
						url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/src/chrome/provider/inpage/provider.ts#L22-L79',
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
						explanation: 'The WalletChan browser extension code uses the GPL-3.0 license.',
						label: 'WalletChan extension license file',
						url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/LICENSE.md#L5-L7',
					},
					{
						explanation:
							'The repository license file confirms that the extension code is under GPL-3.0.',
						label: 'WalletChan repository license file',
						url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/LICENSE.md#L3-L12',
					},
				],
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: refTodo,
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: null,
				ecosystemGrants: null,
				governanceTokenLowFloat: null,
				governanceTokenMostlyDistributed: null,
				hiddenConvenienceFees: null,
				publicOffering: null,
				selfFunded: null,
				transparentConvenienceFees: null,
				ventureCapital: null,
			},
		},
		multiAddress: supported({
			ref: [
				{
					explanation:
						"The account switcher lists the user's accounts and lets the user pick one or add another.",
					label: 'WalletChan account switcher code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/AccountSwitcher.tsx#L186-L196',
				},
				{
					explanation:
						'WalletChan supports local, hardware, Safe, Bankr and WalletConnect accounts.',
					label: 'WalletChan account types',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/hardware/accountCapabilities.ts#not-line-specific',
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
			privacyPolicy:
				'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/PRIVACY_POLICY.md',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				drills: notSupportedWithRef({
					ref: {
						explanation:
							'WalletChan keeps a backup reminder visible until the user confirms saving their seed phrase. After confirmation, it does not periodically prompt users to re-verify access to that backup.',
						label: 'WalletChan recovery phrase acknowledgment',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/SeedBackup/SeedBackupConfirmation.tsx#not-line-specific',
					},
				}),
				guardianRecovery: notSupportedWithRef({
					ref: {
						explanation:
							'Recovery uses account secrets or the existing hardware and multisig recovery process.',
						label: 'WalletChan recovery methods',
						url: 'https://docs.walletchan.com/security/backups',
					},
				}),
			},
			bugBountyProgram: null,
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: [
							{
								explanation:
									'Password setup is required. Device-local biometric unlock is optional. An agent password limits secret access and is not a decoy wallet.',
								label: 'WalletChan unlock factors',
								url: 'https://docs.walletchan.com/security/passwords',
							},
							{
								explanation:
									'The browser extension asks for a password to unlock and offers to set up biometric unlock.',
								file: 'public/references/wallets/walletchan/screenshots/2026-12-15-walletchan-browser-unlock-password.png',
								label: 'WalletChan browser extension unlock screen',
								lastRetrieved: '2026-12-15',
							},
							{
								explanation:
									'Biometric unlock with a passkey is an optional setting that can be turned on.',
								file: 'public/references/wallets/walletchan/screenshots/2026-12-15-walletchan-browser-biometric-unlock.png',
								label: 'WalletChan browser extension security settings',
								lastRetrieved: '2026-12-15',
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
							'WalletChan connects to Ledger via WebHID in Chrome 124+ and compatible Chromium browsers. Firefox does not support this integration.',
						label: 'WalletChan Ledger support',
						url: 'https://github.com/walletchan/walletchan/blob/443c7dd6c2e4a3e75d00910f861902e39e4cceae/_docs/LEDGER.md#L1-L3',
					},
					{
						explanation:
							'In Chromium browsers, Trezor Suite handles device selection and approval. Trezor is unavailable in Firefox.',
						label: 'WalletChan Trezor support',
						url: 'https://github.com/walletchan/walletchan/blob/443c7dd6c2e4a3e75d00910f861902e39e4cceae/_docs/TREZOR.md#L1-L6',
					},
					{
						explanation:
							'In Chromium browsers, WalletChan pairs with Lattice1 through the default GridPlus relay or a custom relay. Firefox does not support pairing or signing.',
						label: 'WalletChan GridPlus Lattice1 support',
						url: 'https://github.com/walletchan/walletchan/blob/443c7dd6c2e4a3e75d00910f861902e39e4cceae/_docs/GRIDPLUS.md#L1-L4',
					},
					{
						explanation:
							'WalletChan exchanges signing requests and signatures with Keycard Shell via QR codes in Chromium browsers. This feature is unavailable in Firefox.',
						label: 'WalletChan Keycard Shell support',
						url: 'https://github.com/walletchan/walletchan/blob/443c7dd6c2e4a3e75d00910f861902e39e4cceae/_docs/implementation/accounts.md#L114-L129',
					},
				],
				wallets: {
					[HardwareWalletType.TREZOR]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.USB, HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webHID],
					}),
					[HardwareWalletType.GRIDPLUS]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.webUSB],
					}),
					[HardwareWalletType.KEYCARD]: supported<SupportedHardwareWallet>({
						connectionTypes: [HardwareWalletConnection.QR],
					}),
				},
			},
			keysHandling: {
				ref: [
					{
						explanation:
							'Local seed and private key accounts generate and hold keys on the user device. Hardware, WalletConnect and Bankr accounts use separate signing paths.',
						label: 'WalletChan local seed generation and derivation',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
					},
					{
						explanation:
							'New private keys are generated locally using browser cryptographic randomness. Imported private keys are supplied by the user and used locally.',
						label: 'WalletChan local private key generation',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/utils/privateKeyUtils.ts#not-line-specific',
					},
					{
						explanation:
							'The local transaction signer creates a signing account from the complete private key on the user device. Signing does not use an MPC protocol or remote key shares.',
						label: 'WalletChan local transaction signing account',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/localSigning/client.ts#not-line-specific',
					},
					{
						explanation: 'Personal messages are signed locally using the complete private key.',
						label: 'WalletChan local message signing',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/localSigning/messageSigner.ts#not-line-specific',
					},
				],
				keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
				multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
			},
			lightClient: {
				ethereumL1: notSupported,
			},
			passkeyVerification: notSupportedWithRef({
				ref: {
					explanation:
						'WebAuthn unlocks local encrypted capabilities. It is not an onchain passkey signature verifier.',
					label: 'WalletChan local biometric unlock',
					url: 'https://docs.walletchan.com/security/biometric-unlock',
				},
			}),
			publicSecurityAudits: [],
			scamAlerts: null,
			securityBestPractices: null,
			transactionLegibility: {
				ref: [
					{
						explanation:
							'WalletChan shows each call of an EIP-5792 batch that approves USDC and supplies it to Aave.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-batch.png',
						label: 'WalletChan batch request for a USDC approval and an Aave supply',
					},
					{
						explanation:
							'WalletChan shows the token amount that leaves the account for an ERC-20 transfer.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-transfer-1-funded.png',
						label: 'WalletChan transaction request for an ERC-20 transfer',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'ZKSync USDC transfers show the outgoing amount and recipient. Captured with a local USDC fixture on chain ID 324 and sample prices.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-zksync-usdc.png',
						label: 'WalletChan USDC transfer review on ZKSync Era',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'The transaction request shows the sender, recipient, network, value, and gas fee by default. The address nonce is under Advanced details.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-eth-details.png',
						label:
							'WalletChan transaction request for an Ether transfer with Advanced details open',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation: 'WalletChan shows the NFT collection and quantity leaving the account.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/simulation/tokenEnrichment.ts#not-line-specific',
					},
					{
						explanation: 'ERC-1155 simulation shows outgoing token IDs and quantities.',
						url: 'https://github.com/walletchan/walletchan/blob/0606edebdc0af45f8214ec9642b973ec4202c368/apps/extension/src/chrome/simulation/erc1155Enrichment.ts#not-line-specific',
					},
					{
						explanation:
							'Verified single, batch and nested transfers with the shipped simulator on a local Anvil chain.',
						url: 'https://github.com/walletchan/walletchan/blob/0606edebdc0af45f8214ec9642b973ec4202c368/apps/extension/tests/simulation/erc1155Simulation.integration.test.ts#not-line-specific',
					},
					{
						explanation:
							'WalletChan warns that the Walletbeat test transaction is likely to fail onchain. The test used a function that always reverts and a local signature lookup.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-failure.png',
						label: 'WalletChan transaction request for a transaction that always fails',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'Block-dependent transactions show one simulated outcome, without refresh or a nondeterminism warning.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/AssetChanges/useAssetChangesSimulation.ts#not-line-specific',
					},
				],
				erc4361: supported({
					ref: {
						explanation:
							'Sign-In with Ethereum review shows the URI, issue time, expiration, and nonce. It confirms that the site, chain, and account match.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-siwe.png',
						label: 'WalletChan sign-in screen for an ERC-4361 request',
					},
				}),
				erc7730: supported<WithRef<SoftwareWalletErc7730>>({
					ref: [
						{
							explanation:
								'WalletChan shows a USDC approval with the token, the amount, and the spender.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-approve-1-details.png',
							label: 'WalletChan token approval request for USDC',
						},
						{
							explanation:
								'WalletChan uses the ERC-7730 descriptor for Aave to show the supplied amount and the collateral recipient.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-supply-1-funded.png',
							label: 'WalletChan transaction request for an Aave supply',
						},
						{
							explanation:
								'A Safe{Wallet} execution shows the nested Aave action, amount, and collateral recipient by default. Tested with Safe 1.4.1 on a local Ethereum test network.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-safe-supply.png',
							label: 'WalletChan transaction request for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'Safe{Wallet} MultiSend review shows the nested approval and supply details by default. Safe balance changes are not shown in the asset-change panel.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-safe-multisend.png',
							label:
								'WalletChan transaction request for a Safe{Wallet} batched approval and supply',
						},
						{
							explanation:
								'Safe proxy lookup falls back to the singleton descriptor. Nested calldata is then rendered recursively, with a local descriptor that unpacks each Safe MultiSend call.',
							url: [
								'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/clearSigning/descriptorResolver.ts#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/ClearSigning/renderers/NestedCalldata.tsx#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/lib/clearSigning/builtinDescriptors.ts#not-line-specific',
							],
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
								'Under Advanced details, WalletChan shows the calldata as decoded fields or raw hex with a copy button. It also shows the calldata digest.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-approve-1-details.png',
							label: 'WalletChan raw calldata and calldata digest for a USDC approval',
						},
						{
							explanation:
								'WalletChan shows the EIP-712 fields by default. Under Advanced details, it offers the EIP-712 digest and a Hash details control for the domain and message hashes.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-typed-details.png',
							label: 'WalletChan EIP-712 signature request with digests',
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_OPTIONALLY,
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
					nonce: DataDisplayOptions.SHOWN_OPTIONALLY,
					to: DataDisplayOptions.SHOWN_BY_DEFAULT,
					value: DataDisplayOptions.SHOWN_BY_DEFAULT,
				},
				transactionSimulations: supported({
					[BasicBenchmarkTransactions.ETH_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_20_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_721_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
						transactionOutcome: TransactionOutcome.EXPLAINED,
					},
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						{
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
							'Transaction review can inspect and revoke residual ERC-20 allowances. There is no wallet-wide inventory or equivalent NFT approval management.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/approvalCleanup/detection.ts#not-line-specific',
					},
					{
						explanation:
							'The review of an Aave supply shows the remaining USDC allowance and a Revoke action. This request was tested on a local Ethereum test network and rejected without signing.',
						file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-supply-1-funded.png',
						label: 'WalletChan transaction review with residual approval cleanup',
						lastRetrieved: '2026-12-27',
					},
					{
						explanation:
							'Same-chain swaps approve the input amount. Bridges use the approval amount specified by the route.',
						url: [
							'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/prepareSameChainSwap.ts#not-line-specific',
							'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/prepareBridgeSwap.ts#not-line-specific',
						],
					},
				],
				approvalsManagement: supported({
					erc1155Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
					erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					erc721Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
				}),
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
			},
			transactionSubmission: {
				l1: {
					ref: {
						explanation:
							'Standard transfers use the configured RPC. Eligible Ethereum swaps default to Flashbots.',
						label: 'WalletChan raw transaction submission',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/localSigning/transactionBroadcast.ts#not-line-specific',
					},
					selfBroadcastViaDirectGossip: notSupported,
					selfBroadcastViaSelfHostedNode: featureSupported,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]:
						TransactionSubmissionL2Support.SUPPORTED_WITH_FORCE_INCLUSION_OF_ARBITRARY_TRANSACTIONS,
					[TransactionSubmissionL2Type.opStack]:
						TransactionSubmissionL2Support.SUPPORTED_WITH_FORCE_INCLUSION_OF_ARBITRARY_TRANSACTIONS,
					ref: {
						explanation:
							'WalletChan supports force inclusion through OP Stack portals and Arbitrum delayed inboxes. Ledger and Trezor can sign eligible single transactions.',
						label: 'WalletChan force inclusion',
						url: 'https://docs.walletchan.com/transactions/force-inclusion',
					},
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported({
					ref: [
						{
							explanation:
								'By default, the swap screen shows the price impact and the minimum amount received, but no fee.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-swap-default.png',
							label: 'WalletChan default swap screen for USDC to ETH on Ethereum',
						},
						{
							explanation:
								'After a tap on "Minimum received", the swap screen shows the 0.1% wallet fee. It also shows how much of it goes to WalletChan and to 0x Protocol, in USDC.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-swap-fee-details.png',
							label: 'WalletChan swap screen with fee details expanded for USDC to ETH on Ethereum',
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
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: null,
						},
					},
				}),
				erc20L1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-erc20-send.png',
							label: 'WalletChan transaction request screen for a USDC send on Ethereum',
						},
						{
							explanation:
								'USDC transfers show gas in ETH and fiat, with no wallet fee. Ethereum review screenshots use a local test network and sample prices.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-transfer-1-funded.png',
							label: 'WalletChan USDC transfer review with gas fees',
							lastRetrieved: '2026-12-27',
						},
						{
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-transfer-1-funded-fee.png',
							label: 'WalletChan USDC transfer with gas fee details open',
							lastRetrieved: '2026-12-27',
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
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
					},
				}),
				ethL1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-eth-send.png',
							label: 'WalletChan transaction request screen for an ETH send on Ethereum',
						},
						{
							explanation: 'ETH transfers show gas in ETH and fiat by default, with no wallet fee.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-review-eth.png',
							label: 'WalletChan ETH transfer review with gas fees',
							lastRetrieved: '2026-12-27',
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
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
					},
				}),
				uniswapUSDCToEtherSwap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH. No wallet fee is added to transactions from Uniswap.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-uniswap-swap.png',
							label: 'WalletChan transaction request screen for a Uniswap swap of ETH to USDC',
						},
						{
							explanation:
								'External swap review shows gas separately and protocol fees within the simulated output, with no wallet fee. Source-reviewed, without a full Uniswap frontend retest.',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/GasEstimate/GasFeeTrigger.tsx#not-line-specific',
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
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.FIAT,
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
							),
						},
					},
				}),
			},
			orderflowPractices: {
				disclosure: {
					ref: {
						explanation: 'Eligible same-chain swaps show Private or Public during review.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapSubmissionRoute.tsx#not-line-specific',
					},
					afterSingleAction: OrderflowDisclosureLevel.MENTIONED,
					byDefault: OrderflowDisclosureLevel.MENTIONED,
				},
				practicesPage: notSupportedWithRef({
					ref: {
						explanation:
							'The privacy policy lists service providers, but does not provide a dated orderflow practices page with auction defaults, controls and onchain verification instructions.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/PRIVACY_POLICY.md#not-line-specific',
					},
				}),
				userCanRemoveAuctioning: supported({
					ref: {
						explanation:
							'Users can bypass private swap submission by selecting their own RPC per network. The provider controls subsequent routing.',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/constants/swapSubmission.ts#not-line-specific',
					},
				}),
			},
			releaseTransparency: {
				artifactSigning: null,
				dependencyAgeGate: null,
				dependencyLocking: null,
				dependencySandboxing: null,
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: supported({
					ref: {
						explanation: 'WalletChan keeps a public list of changes to its browser extension.',
						label: 'WalletChan changelog',
						url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/CHANGELOG.md#L1-L7',
					},
				}),
				hermeticBuilds: null,
				repositoryChangeControls: null,
				reproducibleBuilds: null,
			},
		},
		walletCall: supported({
			ref: [
				{
					explanation:
						'Local and GridPlus accounts support atomic batches on eligible networks. GridPlus users can opt out per account. WalletConnect accounts report the connected wallet’s capabilities.',
					label: 'WalletChan batch capability code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/batch/batchCapabilities.ts#not-line-specific',
				},
				{
					explanation:
						'On networks with EIP-7702, such as Ethereum, WalletChan upgrades the account with a default smart account contract if it has none.',
					label: 'WalletChan smart account selection code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/utils/delegationResolution.ts#L11-L17',
				},
			],
			atomicMultiTransactions: featureSupported,
		}),
	},
	variants: {
		[Variant.BROWSER]: true,
	},
}
