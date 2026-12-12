import { alexanderchopan } from '@/data/contributors/alexanderchopan'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import type {
	ContractTransactionWarning,
	SendTransactionWarning,
} from '@/schema/features/security/scam-alerts'
import {
	BasicBenchmarkTransactions,
	CallDataDisplay,
	ComplexBenchmarkTransactions,
	DataDisplayOptions,
	SimulationBenchmarkTransactions,
} from '@/schema/features/security/transaction-legibility'
import {
	BuiltInSwapDefaultApprovalBehavior,
	SpendingApprovalsControl,
} from '@/schema/features/self-sovereignty/permissions-management'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, supported } from '@/schema/features/support'
import {
	FeeDisplayLevel,
	FeeType,
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { nonEmptySet } from '@/types/utils/non-empty'

const source =
	'https://github.com/alexanderchopan/casberi/blob/b7789bb29e48277dffd6f4871ce7d61c42b8a9dd'

const torSource =
	'https://github.com/alexanderchopan/casberi/blob/7a772ab6e34df4a8180a10724f50ef8c1af47714'

const screeningThroughTor = [
	{
		explanation:
			'The GoPlus and Blockscout hosts used for these checks are declared as reached through Tor, on a circuit of their own.',
		label: 'Screening hosts declared through Tor',
		url: `${torSource}/Casberi/Casberi/Model/NetworkReach.swift#L707-L717`,
	},
	{
		explanation:
			'Every request to a host declared through Tor is sent through Tor on iOS. Only hosts listed for a direct fallback are ever read around Tor, and these hosts are not listed.',
		label: 'Routing of each request',
		url: `${torSource}/Casberi/Casberi/Model/TorRoute.swift#L61-L74`,
	},
	{
		explanation:
			'The single request path: a request routed through Tor goes through Tor. When Tor does not answer, the check is skipped rather than sent directly.',
		label: 'Request sent through Tor without a direct fallback',
		url: `${torSource}/Casberi/Casberi/Model/IngestSupport.swift#L641-L672`,
	},
]

export const casberi: SoftwareWallet = {
	metadata: {
		id: 'casberi',
		displayName: 'Casberi',
		tableName: 'Casberi',
		coinspectId: null,
		contributors: [alexanderchopan],
		iconExtension: 'svg',
		lastUpdated: '2026-11-18',
		urls: {
			docs: ['https://casberi.app/docs.html'],
			repositories: ['https://github.com/alexanderchopan/casberi'],
			socials: {
				x: 'https://x.com/casberi_app',
			},
			websites: ['https://casberi.app'],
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
		chainConfigurability: null,
		ecosystem: {
			delegation: null,
		},
		integration: {
			browser: {
				ref: refTodo,
				'1193': null,
				'2700': null,
				'6963': null,
			},
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: [
					{
						explanation:
							'The LICENSE file holds the text of the GNU General Public License version 3.',
						label: 'Casberi license file',
						url: `${source}/LICENSE#not-line-specific`,
					},
					{
						explanation:
							'The README licenses Casberi under version 3 of the GPL or any later version, and adds a section 7 permission for linking the `reown-swift` library.',
						label: 'License section of the README',
						url: 'https://github.com/alexanderchopan/casberi/blob/a341ce9e0f6a34ec90cfe12872c4d3c8f51e1fee/README.md#L88-L96',
					},
				],
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'Swaps are written on the device against the Uniswap, Aerodrome and Sushi routers. No fee recipient, partner fee or referral code is added to a swap.',
					label: 'Swap calls built on the device with no wallet fee',
					url: `${source}/Casberi/Casberi/Model/YourAccountSwap.swift#L3-L30`,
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
				selfFunded: true,
				transparentConvenienceFees: false,
				ventureCapital: false,
			},
		},
		multiAddress: null,
		privacy: {
			analytics: {
				crashReports: notSupported,
				usage: notSupported,
			},
			appIsolation: null,
			dataCollection: null,
			privacyPolicy: 'https://casberi.app/privacy.html',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: notSupported,
			duressResistance: {
				basicUnlock: 'NO_LOCK_MECHANISM',
				duressMode: notSupported,
			},
			hardwareWalletSupport: null,
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			passkeyVerification: null,
			publicSecurityAudits: [],
			scamAlerts: {
				contractTransactionWarning: supported<ContractTransactionWarning>({
					ref: [
						{
							explanation:
								'A send to a contract younger than 30 days is flagged before signing. The contract age is read from Blockscout through Tor. The request carries the contract address and not the address of the user.',
							label: 'Contract age lookup',
							url: `${source}/Casberi/Casberi/Model/MoveChecks.swift#L134-L160`,
						},
						...screeningThroughTor,
					],
					contractRegistry: false,
					leaksContractAddress: true,
					leaksUserAddress: false,
					leaksUserIp: false,
					previousContractInteractionWarning: false,
					recentContractWarning: true,
				}),
				scamUrlWarning: notSupported,
				sendTransactionWarning: supported<SendTransactionWarning>({
					ref: [
						{
							explanation:
								'Before a send, the wallet reports a recipient that looks like an address the account paid before, a first send to an address, a sanctioned address and an address reported as a scam. Each of these needs a second tap to send, except the note about a first send.',
							label: 'Send warnings and their order',
							url: `${source}/Casberi/Casberi/Model/MoveWarnings.swift#L19-L96`,
						},
						{
							explanation:
								'The recipient address is sent to GoPlus through Tor. The sanctions list is downloaded whole and matched on the device.',
							label: 'Recipient screening requests',
							url: `${source}/Casberi/Casberi/Model/MoveChecks.swift#L73-L132`,
						},
						...screeningThroughTor,
					],
					addressPoisoningDetection: true,
					leaksRecipient: true,
					leaksUserAddress: false,
					leaksUserIp: false,
					newRecipientWarning: true,
					userWhitelist: false,
				}),
				unlimitedApprovalWarning: null,
			},
			securityBestPractices: null,
			transactionLegibility: {
				ref: [
					{
						explanation:
							'The Details page of a send or swap lists the recipient in full, the account, the nonce, the network fee, any approval with its spender and exact amount, and the simulation result.',
						label: 'Details page before signing',
						url: `${source}/Casberi/Casberi/Screens/MoveDetails.swift#L30-L160`,
					},
				],
				erc4361: supported({
					ref: [
						{
							explanation:
								'A Sign-In with Ethereum message is parsed by its grammar and summarized. The wallet warns when the message is for a site other than the page that asked.',
							label: 'Sign-In with Ethereum parsing',
							url: `${source}/Casberi/Casberi/Model/SafeStatement.swift#L68-L152`,
						},
					],
				}),
				erc7730: supported({
					ref: [
						{
							explanation:
								'A snapshot of the ERC-7730 clear signing registry is bundled with the app and read on the device. Calldata is decoded from the raw bytes, with nested calls followed up to three levels. It is used when the phone cosigns a Safe transaction and when an app in the built-in browser asks for a transaction.',
							label: 'Bundled ERC-7730 registry and decoder',
							url: `${source}/Casberi/Casberi/Model/ClearSign.swift#L9-L28`,
						},
					],
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: null,
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: null,
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: null,
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						null,
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: null,
				}),
				erc8213: supported({
					ref: [
						{
							explanation:
								'The Raw transaction page shows the hash that is signed as the EIP-712 Digest, the full calldata in hex with a copy button, and the Calldata Digest.',
							label: 'Raw transaction page',
							url: `${source}/Casberi/Casberi/Screens/MoveDetails.swift#L219-L299`,
						},
					],
					calldataDisplay: {
						[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_OPTIONALLY,
						[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.SHOWN_OPTIONALLY,
					},
					messageSigningLegibility: null,
				}),
				transactionDetailsDisplay: {
					chain: DataDisplayOptions.SHOWN_BY_DEFAULT,
					from: DataDisplayOptions.SHOWN_OPTIONALLY,
					gas: DataDisplayOptions.SHOWN_BY_DEFAULT,
					nonce: DataDisplayOptions.SHOWN_OPTIONALLY,
					to: DataDisplayOptions.SHOWN_BY_DEFAULT,
					value: DataDisplayOptions.SHOWN_BY_DEFAULT,
				},
				transactionSimulations: supported({
					[BasicBenchmarkTransactions.ERC_20_TRANSFER]: null,
					[BasicBenchmarkTransactions.ERC_721_TRANSFER]: null,
					[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: null,
					[ComplexBenchmarkTransactions.USDC_APPROVAL]: null,
					[ComplexBenchmarkTransactions.AAVE_SUPPLY]: null,
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: null,
					[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
						null,
					[BasicBenchmarkTransactions.ETH_TRANSFER]: null,
					[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: null,
					[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: null,
					[SimulationBenchmarkTransactions.FAILED_TRANSACTION]: {
						failure: 'DETECTED' as const,
					},
					[SimulationBenchmarkTransactions.NONDETERMINISTIC_TRANSACTION]: null,
				}),
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				ref: [
					{
						explanation:
							'The Permissions page lists ERC-20 approvals, `Permit2` approvals and operator approvals for ERC-721 and ERC-1155 collections, read from chain logs. Approvals of one single ERC-721 token are not listed.',
						label: 'Approvals read from chain logs',
						url: `${source}/Casberi/Casberi/Model/WalletApprovals.swift#not-line-specific`,
					},
					{
						explanation:
							'A revoke for the account is signed on the phone as one operation per network.',
						label: 'Revoke signed by the account',
						url: `${source}/Casberi/Casberi/Model/YourAccountChain.swift#L2019-L2049`,
					},
					{
						explanation:
							'A swap approves exactly the amount sold, to exactly the router that spends it.',
						label: 'Exact approval for a swap',
						url: `${source}/Casberi/Casberi/Model/YourAccountSwap.swift#L12-L26`,
					},
				],
				approvalsManagement: supported({
					erc1155Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					erc721Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
				}),
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
			},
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
								'A swap shows the network fee as a ceiling in dollars and names the venue with its pool fee as a percentage. No wallet fee is charged.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The swap screen before signing. It shows the network fee in dollars, the exchange with its pool fee as a percentage, and the exact amount approved.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-swap-review.png',
							label: 'Swap screen before signing',
							lastRetrieved: '2026-11-24',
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
				}),
				erc20L1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'A send shows the network fee before signing as a ceiling in dollars, or in ETH when no price is known.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The send screen for USDC on Ethereum before signing. It shows the network fee in dollars.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-send-usdc-review.png',
							label: 'USDC send screen before signing',
							lastRetrieved: '2026-11-24',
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
				ethL1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'A send shows the network fee before signing as a ceiling in dollars, or in ETH when no price is known.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The send screen for ETH on Ethereum before signing. It shows the network fee in dollars.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-send-eth-review.png',
							label: 'ETH send screen before signing',
							lastRetrieved: '2026-11-24',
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
				uniswapUSDCToEtherSwap: null,
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: null,
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							label: 'Swift package versions pinned in Package.resolved',
							url: `${source}/Casberi/Casberi.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved#not-line-specific`,
						},
					],
				}),
				dependencySandboxing: null,
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: supported({
					ref: {
						explanation:
							'The changelog lists the release notes for each App Store version from 3.0.28 on. Earlier versions are reconstructed from the repository and say so.',
						label: 'Casberi changelog',
						url: 'https://github.com/alexanderchopan/casberi/blob/05cc3fcfb91e773fa3e8c2c8060565cf6213a95e/CHANGELOG.md#not-line-specific',
					},
				}),
				hermeticBuilds: null,
				repositoryChangeControls: null,
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: null,
	},
	variants: {
		[Variant.MOBILE]: true,
	},
}
