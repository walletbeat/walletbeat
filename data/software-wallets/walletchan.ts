import { mattmatt } from '@/data/contributors/0xmattmatt'
import { AryaS } from '@/data/contributors/4ryas'
import { apoorvLathey } from '@/data/contributors/apoorv-lathey'
import { minimalsm } from '@/data/contributors/minimalsm'
import type { SoftwareWallet } from '@/data/software-wallets'
import { ExposedAccountsBehavior } from '@/schema/features/privacy/app-isolation'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	type BugBountyProgramImplementation,
	CoverageBreadth,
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
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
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
import {
	type ArtifactSigningDetails,
	RepositoryChangeControlState,
} from '@/schema/features/transparency/release-transparency'
import { refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import walletchanRawExtManifest from './manifests/walletchan/kofbkhbkfhiollbhjkbebajngppmpbgc.manifest.json'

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
			extensions: [
				'https://chromewebstore.google.com/detail/walletchan/kofbkhbkfhiollbhjkbebajngppmpbgc',
			],
			others: [
				{ label: 'Discord', url: 'https://walletchan.com/discord' },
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
		accountSupport: null,
		addressResolution: {
			ref: refTodo,
			chainSpecificAddressing: {
				erc7828: null,
				erc7831: null,
			},
			nonChainSpecificEnsResolution: null,
		},
		chainAbstraction: null,
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					explanation:
						'Ethereum uses drpc.org as its default RPC endpoint. When the wallet opens for the first time, it asks this endpoint and the default endpoints of the other networks for the balances of the new account. This happens before the user can open the RPC settings, because there are no settings during setup.',
					label: 'WalletChan default Ethereum RPC endpoint',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/constants/chainRegistry.ts#L184-L190',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-onboarding-without-rpc-settings.png',
					label: 'WalletChan setup screen with no network settings',
					lastRetrieved: '2026-11-06',
				},
				{
					explanation:
						'The settings let the user add an RPC endpoint to each network, including Ethereum and L2 networks, and select it as the endpoint in use.',
					label: 'WalletChan RPC endpoint settings code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/components/Settings/RpcEndpointManager.tsx#L316-L325',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-add-ethereum-rpc-endpoint.png',
					label: 'WalletChan form to add an Ethereum RPC endpoint',
					lastRetrieved: '2026-11-06',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-ethereum-self-hosted-rpc-in-use.png',
					label: 'WalletChan with a self-hosted Ethereum RPC endpoint in use',
					lastRetrieved: '2026-11-06',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-base-rpc-endpoints.png',
					label: 'WalletChan RPC endpoint list for Base',
					lastRetrieved: '2026-11-06',
				},
				{
					explanation:
						'The user can add a custom EVM network with its own RPC endpoint. WalletChan checks the chain ID of the endpoint before it saves the network.',
					label: 'WalletChan add network code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/components/Settings/AddChain.tsx#L393-L401',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-add-custom-network.png',
					label: 'WalletChan form to add a custom network',
					lastRetrieved: '2026-11-06',
				},
				{
					explanation:
						'When the WalletChan portfolio service is not available, the wallet reads balances from the RPC endpoint of each network.',
					label: 'WalletChan portfolio fallback code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/chrome/portfolio/tokenCatalog.ts#L70-L74',
				},
				{
					explanation:
						'WalletChan reads the Ether balance and ERC-20 balances in one multicall contract call to the RPC endpoint of the network.',
					label: 'WalletChan onchain balance code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/chrome/portfolio/onchainBalances.ts#L114-L141',
				},
				{
					explanation:
						'With network access only to a self-hosted Ethereum node, the wallet shows the Ether balance and the balance of USDC added by its contract address. The balances are after a 10 USDC send. The RPC warning is about the other networks, which had no network access during the test.',
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-balances-from-self-hosted-node.png',
					label: 'WalletChan balances read from a self-hosted node',
					lastRetrieved: '2026-11-06',
				},
				{
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-send-token-picker-usdc-balance.png',
					label: 'WalletChan send screen with the USDC balance of an imported account',
					lastRetrieved: '2026-11-06',
				},
				{
					explanation:
						'WalletChan sends signed transactions to the RPC endpoint of the network with standard Ethereum RPC methods.',
					label: 'WalletChan transaction broadcast code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/chrome/localSigning/transactionBroadcast.ts#L24-L75',
				},
				{
					explanation:
						'With network access only to a self-hosted Ethereum node, the wallet prepares a send of 10 USDC to another address. After confirmation, the node shows the transfer in the USDC balances of both addresses.',
					file: 'public/references/wallets/walletchan/screenshots/2026-11-06-walletchan-usdc-send-review.png',
					label: 'WalletChan USDC send review with a self-hosted node',
					lastRetrieved: '2026-11-06',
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
			delegation: null,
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
			ref: {
				explanation:
					'WalletChan earns fees on swaps and bridges. Staking the WalletChan token on Base can reduce the wallet fee from 0.40% to 0%.',
				label: 'WalletChan swap and bridge fee tiers',
				url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/packages/shared/src/feeTiers.ts#L1-L7',
			},
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: false,
				transparentConvenienceFees: true,
				ventureCapital: false,
			},
		},
		multiAddress: supported({
			ref: [
				{
					explanation:
						"The account switcher lists the user's accounts and lets the user pick one or add another.",
					label: 'WalletChan account switcher code',
					url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/src/components/AccountSwitcher.tsx#L15-L26',
				},
				{
					explanation:
						'WalletChan holds many accounts of different types, such as private key, seed phrase, Ledger, and Safe accounts.',
					label: 'WalletChan account types',
					url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/_docs/IMPLEMENTATION.md#L5-L17',
				},
			],
		}),
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			appIsolation: {
				createInAppConnectionFlow: notSupportedWithRef({
					ref: {
						explanation: 'The connection picker offers existing accounts only.',
						label: 'WalletChan connection account picker',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/DappConnectionAccountSelector.tsx#not-line-specific',
					},
				}),
				erc7846WalletConnect: notSupported,
				ethAccounts: supported({
					ref: {
						explanation:
							'The active account is selected by default. Users can share additional accounts with each app.',
						label: 'WalletChan connected account selection',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/DappConnectionConfirmation.tsx#not-line-specific',
					},
					defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
				}),
				useAppSpecificLastConnectedAddresses: notSupportedWithRef({
					ref: {
						explanation:
							'WalletChan remembers the approved accounts per site until the user disconnects. Disconnecting deletes that selection.',
						label: 'WalletChan site permissions',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/requests/dappPermissionStorage.ts#not-line-specific',
					},
				}),
			},
			dataCollection: null,
			privacyPolicy:
				'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/PRIVACY_POLICY.md',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: {
					explanation:
						'WalletChan accepts private vulnerability reports for the browser extension and coordinates disclosure with researchers. There is no fixed deadline. Any reward requires a separate written agreement.',
					label: 'WalletChan security disclosure policy',
					url: 'https://docs.walletchan.com/security/disclosure',
				},
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: nonEmptySet(CoverageBreadth.APP_ONLY),
				dateStarted: '2026-12-05',
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.SELF_HOSTED,
				rewards: notSupported,
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: [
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
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			passkeyVerification: null,
			publicSecurityAudits: [],
			scamAlerts: null,
			securityBestPractices: {
				browser: {
					ref: [
						{
							explanation:
								'The manifest permits HTTP and HTTPS hosts and injects into local files. Local secrets use password-derived authenticated encryption. The extension uses the operating system random source.',
							label: 'WalletChan Chromium manifest',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/public/manifest.json#not-line-specific',
						},
						{
							explanation:
								'Local private keys and seed phrases use AES-256-GCM and PBKDF2-SHA-256 with 600000 iterations.',
							label: 'WalletChan encrypted local secrets',
							url: 'https://docs.walletchan.com/security/overview',
						},
						{
							explanation: 'The wallet generates a 128-bit mnemonic with the scure BIP39 library.',
							label: 'WalletChan mnemonic generation',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
						},
					],
					browserExtensionHardening: parseBrowserExtensionManifest(walletchanRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF,
					secureRng: SecureRngSource.OS_CSPRNG,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: 'NOT_A_MOBILE_APP',
			},
			transactionLegibility: {
				ref: [
					{
						explanation:
							'The transaction request shows the sender, recipient, network, value, and gas fee by default. The address nonce is under Advanced details.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-eth-transfer-details.png',
						label:
							'WalletChan transaction request for an Ether transfer with Advanced details open',
						lastRetrieved: '2026-11-07',
					},
					{
						explanation:
							'WalletChan shows the token amount that leaves the account for an ERC-20 transfer.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-erc20-transfer.png',
						label: 'WalletChan transaction request for an ERC-20 transfer',
						lastRetrieved: '2026-11-07',
					},
					{
						explanation:
							'WalletChan shows the NFT that leaves the account for an ERC-721 transfer.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-erc721-transfer.png',
						label: 'WalletChan transaction request for an ERC-721 transfer',
						lastRetrieved: '2026-11-07',
					},
					{
						explanation:
							'For an ERC-1155 transfer of a token that the account holds, WalletChan shows no asset change and only the function name.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-erc1155-transfer.png',
						label: 'WalletChan transaction request for an ERC-1155 transfer',
						lastRetrieved: '2026-11-07',
					},
					{
						explanation:
							'WalletChan simulates a transaction that always reverts and warns that it is likely to fail onchain.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-failing-transaction.png',
						label: 'WalletChan transaction request for a transaction that always fails',
						lastRetrieved: '2026-11-07',
					},
					{
						explanation:
							'For a transaction that mints or burns tokens depending on the block number, WalletChan shows one simulated outcome and no warning. It does not simulate the transaction again while the request is open.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-volatile-outcome.png',
						label:
							'WalletChan transaction request for a transaction with a block-dependent outcome',
						lastRetrieved: '2026-11-07',
					},
				],
				erc4361: supported({
					ref: {
						explanation:
							'WalletChan shows Sign-In with Ethereum requests as a sign-in screen with the URI, issue time, expiration, and nonce. It also warns about problems in the message. The warnings in this screenshot are about the test message.',
						file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-siwe-sign-in.png',
						label: 'WalletChan sign-in screen for an ERC-4361 request',
					},
				}),
				erc7730: supported({
					ref: [
						{
							explanation:
								'WalletChan shows a USDC approval with the token, the amount, and the spender.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-usdc-approval-calldata.png',
							label: 'WalletChan token approval request for USDC',
						},
						{
							explanation:
								'WalletChan uses the ERC-7730 descriptor for Aave to show the supplied amount and the collateral recipient.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-aave-supply.png',
							label: 'WalletChan transaction request for an Aave supply',
						},
						{
							explanation:
								'WalletChan shows each call of an EIP-5792 batch that approves USDC and supplies it to Aave.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-eoa-batch-approve-supply.png',
							label: 'WalletChan batch request for a USDC approval and an Aave supply',
						},
						{
							explanation:
								'For a Safe{Wallet} transaction that supplies to Aave, WalletChan shows only the "Exec Transaction" action. The inner call is available only as generic decoded calldata under Advanced details.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-safe-nested-aave-supply.png',
							label: 'WalletChan transaction request for a Safe{Wallet} Aave supply',
						},
						{
							explanation:
								'For a Safe{Wallet} MultiSend that approves USDC and supplies it to Aave, WalletChan shows only the "Exec Transaction" action. The inner calls are available only as generic decoded calldata under Advanced details.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-safe-multisend-approve-supply.png',
							label:
								'WalletChan transaction request for a Safe{Wallet} batched approval and supply',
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
						decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
				}),
				erc8213: supported({
					ref: [
						{
							explanation:
								'Under Advanced details, WalletChan shows the calldata as decoded fields or raw hex with a copy button. It also shows the calldata digest.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-usdc-approval-calldata.png',
							label: 'WalletChan raw calldata and calldata digest for a USDC approval',
						},
						{
							explanation:
								'WalletChan shows the EIP-712 fields by default. Under Advanced details, it shows the EIP-712 digest, the domain hash, and the message hash.',
							file: 'public/references/wallets/walletchan/screenshots/2026-11-07-walletchan-eip712-struct-and-digests.png',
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
						transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
					},
					[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: null,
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
						nondeterminism: 'STATIC_SINGLE_OUTCOME' as const,
					},
				}),
			},
		},
		selfSovereignty: {
			permissionsManagement: null,
			transactionSubmission: {
				l1: {
					ref: refTodo,
					selfBroadcastViaDirectGossip: null,
					selfBroadcastViaSelfHostedNode: null,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]: null,
					[TransactionSubmissionL2Type.opStack]: null,
					ref: refTodo,
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'WalletChan shows the 0.40% swap fee by default for the Rookie tier in this replay of a 100 USDC to ETH quote.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-walletchan-browser-swap-default.png',
							label: 'WalletChan default swap screen for USDC to ETH on Ethereum',
						},
						{
							explanation:
								'Expanding “Minimum received” shows the 0.40 USDC wallet fee and the selected route.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-walletchan-browser-swap-fee-details.png',
							label: 'WalletChan swap screen with fee details expanded for USDC to ETH on Ethereum',
						},
						{
							explanation:
								'WalletChan v4.5.0 shows the quoted swap fee percentage on the swap form. Expanding the quote shows the fee breakdown.',
							url: [
								'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Staking/FeeTiers.tsx#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapQuoteDisplay.tsx#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapFormScreen.tsx#not-line-specific',
							],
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
							units: nonEmptySet(WalletServiceFeeDisplayUnit.PERCENTAGE),
						},
					},
				}),
				erc20L1Transfer: supported({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-erc20-send.png',
							label: 'WalletChan transaction request screen for a USDC send on Ethereum',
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
				ethL1Transfer: supported({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-eth-send.png',
							label: 'WalletChan transaction request screen for an ETH send on Ethereum',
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
				uniswapUSDCToEtherSwap: supported({
					ref: [
						{
							explanation:
								'The transaction request screen shows the gas fee in US dollars and in ETH. No wallet fee is added to transactions from Uniswap.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-18-walletchan-browser-uniswap-swap.png',
							label: 'WalletChan transaction request screen for a Uniswap swap of ETH to USDC',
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
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: supported<ArtifactSigningDetails>({
					ref: [
						{
							explanation:
								'The release workflow publishes immutable releases and verifies GitHub release attestations and asset digests.',
							url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/.github/scripts/publish-release.mjs#not-line-specific',
						},
						{
							explanation:
								'GitHub CLI verified the immutable v4.5.0 release attestation and listed both browser ZIP digests.',
							url: 'https://github.com/walletchan/walletchan/releases/tag/v4.5.0',
						},
						{
							label: 'GitHub release attestations',
							url: 'https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases',
						},
					],
					publication: 'GITHUB_RELEASE',
					signer: 'BUILD_INFRA_IDENTITY',
				}),
				dependencyAgeGate: notSupported,
				dependencyLocking: supported({
					ref: {
						explanation: 'The release workflow installs dependencies with a frozen lockfile.',
						label: 'WalletChan locked release dependencies',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/.github/workflows/release.yml#L61-L62',
					},
				}),
				dependencySandboxing: notSupported,
				dependencyVulnerabilityScanning: notSupported,
				hasPublicChangelog: supported({
					ref: {
						explanation: 'WalletChan keeps a public list of changes to its browser extension.',
						label: 'WalletChan changelog',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/CHANGELOG.md#not-line-specific',
					},
				}),
				hermeticBuilds: supported<WithRef<{}>>({
					ref: {
						explanation:
							'Chrome and Firefox builds of v4.5.0 succeeded offline with cached dependencies and verified Privacy Pools artifacts.',
						file: 'public/references/wallets/walletchan/2026-12-26-build-verification.txt',
						label: 'WalletChan v4.5.0 offline build verification',
						lastRetrieved: '2026-12-26',
					},
				}),
				repositoryChangeControls: {
					ref: [
						{
							explanation:
								'The active rules require a pull request. They do not require approving reviews or status checks.',
							label: 'WalletChan master branch rules',
							url: 'https://github.com/walletchan/walletchan/rules/24643219',
						},
						{
							explanation: 'Immutable publication protects the v4.5.0 release tag.',
							label: 'WalletChan immutable release',
							url: 'https://github.com/walletchan/walletchan/releases/tag/v4.5.0',
						},
					],
					branchDeletionBlocked: RepositoryChangeControlState.UNVERIFIABLE,
					forcePushBlocked: RepositoryChangeControlState.UNVERIFIABLE,
					requiredChecks: RepositoryChangeControlState.VERIFIABLY_ABSENT,
					requiredReview: RepositoryChangeControlState.VERIFIABLY_ABSENT,
					tagsImmutable: RepositoryChangeControlState.VERIFIABLY_PRESENT,
				},
				reproducibleBuilds: notSupportedWithRef({
					ref: {
						explanation:
							'Release ZIP packaging preserves file timestamps. Packaging the same build with different timestamps produces different ZIP bytes.',
						file: 'public/references/wallets/walletchan/2026-12-26-build-verification.txt',
						label: 'WalletChan v4.5.0 release packaging verification',
						lastRetrieved: '2026-12-26',
					},
				}),
			},
		},
		walletCall: supported({
			ref: [
				{
					explanation:
						'Private key and seed phrase accounts report atomic batch support on each network where WalletChan can run the batch as a single transaction.',
					label: 'WalletChan batch capability code',
					url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/src/chrome/batch/batchCapabilities.ts#L61-L105',
				},
				{
					explanation:
						'On networks with EIP-7702, such as Ethereum, WalletChan upgrades the account with a default smart account contract if it has none.',
					label: 'WalletChan smart account selection code',
					url: 'https://github.com/walletchan/walletchan/blob/47650cc1e0aaec867422537683fd900b2299b6bb/apps/extension/src/utils/delegationResolution.ts#L11-L17',
				},
			],
			atomicMultiTransactions: featureSupported,
		}),
	},
	variants: {
		[Variant.BROWSER]: true,
	},
}
