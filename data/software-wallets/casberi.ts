import { alexanderchopan } from '@/data/contributors/alexanderchopan'
import { zeroXBow } from '@/data/entities/0xbow'
import { apple } from '@/data/entities/apple'
import type { SoftwareWallet } from '@/data/software-wallets'
import { appConnectionNotSupported } from '@/schema/features/privacy/app-isolation'
import { PrivateTransferTechnology } from '@/schema/features/privacy/transaction-privacy'
import { WalletProfile } from '@/schema/features/profile'
import {
	TransactionSubmissionL2Support,
	TransactionSubmissionL2Type,
} from '@/schema/features/self-sovereignty/transaction-submission'
import { featureSupported, notSupported, supported } from '@/schema/features/support'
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
const build =
	'https://github.com/alexanderchopan/casberi/blob/e124105a49c3f85a57b0e6d92659e068ff3e4904'

export const casberi: SoftwareWallet = {
	metadata: {
		id: 'casberi',
		displayName: 'Casberi',
		tableName: 'Casberi',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [alexanderchopan],
		iconExtension: 'svg',
		lastUpdated: '2026-12-09',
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
		chainAbstraction: {
			bridging: {
				builtInBridging: supported({
					ref: [
						{
							explanation:
								'Under a swap to another network, the sentence says "Through Across", the Across fee as a percentage and the expected time.',
							label: 'Across line under the sentence',
							url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L1483-L1499`,
						},
						{
							explanation:
								'Swap can deliver to another of the three networks through Across. The device writes the deposit and only asks Across what its relayers charge.',
							label: 'Swaps to another network through Across',
							url: `${build}/Casberi/Casberi/Model/YourAccountAcross.swift#L3-L20`,
						},
						{
							explanation:
								'The details of a swap to another network list what arrives at least, the Across fee as a percentage and the expected time.',
							label: "Across rows in a swap's details",
							url: `${build}/Casberi/Casberi/Screens/MoveDetails.swift#L92-L106`,
						},
					],
					feesLargerThan1bps: {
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
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupported,
			},
			crossChainBalances: {
				ref: [
					{
						explanation:
							'Holdings opens on All, where each token is one row summed across every place it sits in. Public lists each network with its tokens.',
						label: 'Holdings views',
						url: `${build}/Casberi/Casberi/Model/HoldingsAssets.swift#L3-L8`,
					},
					{
						explanation:
							'Each network is listed with the number of tokens on it and what they are worth.',
						label: 'Per-network value',
						url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L6525-L6531`,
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
			appIsolation: appConnectionNotSupported,
			dataCollection: null,
			privacyPolicy: 'https://casberi.app/privacy.html',
			transactionPrivacy: {
				// Send lists the private places first and picks nothing: the user
				// chooses where a send comes from every time.
				defaultFungibleTokenTransferMode: 'EXPLICIT_CHOICE',
				[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
				[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
				[PrivateTransferTechnology.PRIVACY_POOLS]: supported({
					ref: [
						{
							explanation:
								'The From list in Send puts the private places first and the public networks after. Nothing is picked until the user picks.',
							label: 'From list in Send',
							url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L6597-L6599`,
						},
						{
							explanation:
								'The lists lead with where the user holds the most, and the send waits for the picks.',
							label: 'Nothing picked for the user',
							url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L11136-L11137`,
						},
						{
							explanation:
								"Private money uses 0xBow's Privacy Pools v2 deployment on Ethereum, through its ETH and USDC pools, with 0xBow's relayer as the only relayer.",
							label: 'Privacy Pools v2 on Ethereum',
							url: `${build}/Casberi/Casberi/Model/PrivacyEngineWire.swift#L479-L529`,
						},
						{
							explanation:
								"A send from the private balance always goes through 0xBow's relayer, which posts it and pays the gas for a fee.",
							label: 'Sends go through the relayer',
							url: `${build}/Casberi/Casberi/Model/PrivateOnEthereum.swift#L166-L176`,
						},
						{
							explanation:
								'Take it back calls ragequit on one note, paying it to the account that owns it, and turns its shares back into the token.',
							label: 'Take it back',
							url: `${build}/Casberi/Casberi/Model/PrivateOnEthereum.swift#L527-L536`,
						},
						{
							explanation:
								"Requests to 0xBow's relayer go through Tor. If every Tor circuit is refused, the relayer is reached directly and can see the user's IP address.",
							label: 'Relayer reached through Tor, with a direct fallback',
							url: `${build}/Casberi/Casberi/Model/NetworkReach.swift#L482-L507`,
						},
						{
							explanation:
								'The direct fallback is taken only when Tor is connected and every circuit was refused.',
							label: 'Direct fallback in the network funnel',
							url: `${build}/Casberi/Casberi/Model/IngestSupport.swift#L643-L653`,
						},
						{
							explanation:
								'Before a send, Send says "Wait a day" when the newest deposit is under a day old, because a send is then easy to tie to it.',
							label: 'Warning about sending soon after a deposit',
							url: `${build}/Casberi/Casberi/Screens/MovePrivate.swift#L997-L1051`,
						},
						{
							explanation:
								"The Privacy Pools keys are derived from a private root stored in iCloud Keychain, which is end-to-end encrypted and synced to the user's other devices. There is no export or import of deposit data.",
							label: 'Private root in iCloud Keychain',
							url: `${build}/Casberi/Casberi/Model/PrivateRootKey.swift#L5-L25`,
						},
						{
							explanation: 'The pool seed is derived from that root when the account is opened.',
							label: 'Pool seed derived from the root',
							url: `${build}/Casberi/Casberi/Model/PrivateOnEthereum.swift#L45-L63`,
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
						type: 'CUSTODIAN_OR_LOCAL',
						custodian: apple,
						custodianCanLearnDepositData: false,
						custodianCanLearnUserIpAddress: true,
						exportable: notSupported,
						useOfCustodian: 'BY_DEFAULT',
					},
				}),
				[PrivateTransferTechnology.RAILGUN]: supported({
					ref: [
						{
							explanation:
								'The From list in Send puts the private places first and the public networks after. Nothing is picked until the user picks.',
							label: 'From list in Send',
							url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L6597-L6599`,
						},
						{
							explanation:
								'The lists lead with where the user holds the most, and the send waits for the picks.',
							label: 'Nothing picked for the user',
							url: `${build}/Casberi/Casberi/Screens/MoveSentence.swift#L11136-L11137`,
						},
						{
							explanation:
								"Railgun sends to anyone, privately to another Railgun address or out to an Ethereum address through a broadcaster, and can send back to the user's own account.",
							label: 'What Railgun does in Casberi',
							url: `${build}/Casberi/Casberi/Model/AccountsGuide.swift#L92-L94`,
						},
						{
							explanation:
								'A send to another Railgun address stays inside Railgun and is carried by a broadcaster.',
							label: 'Private transfers between Railgun addresses',
							url: `${build}/Casberi/Casberi/Model/RailgunPocket.swift#L630-L685`,
						},
						{
							explanation:
								"Swaps inside Railgun go through Railgun's relay adapter in one transaction that a broadcaster sends.",
							label: 'Private swaps through the relay adapter',
							url: `${build}/Casberi/Casberi/Model/RailgunSwap.swift#L3-L15`,
						},
						{
							explanation:
								"The pool's trees are downloaded whole from Railgun's public indexer, and the wallet's notes are found and decrypted on the device.",
							label: 'Trees synced and scanned on the device',
							url: `${build}/Casberi/Casberi/Model/RailgunEngine.swift#L5-L31`,
						},
						{
							explanation:
								'Broadcasters are reached over Waku, and on the phone every Waku socket goes through Tor. If Tor does not connect, nothing is sent.',
							label: 'Waku through Tor',
							url: `${build}/Casberi/Casberi/Model/RailgunEngine.swift#L380-L389`,
						},
						{
							explanation:
								'The broadcaster is picked automatically: the cheapest one that takes the fee token. The user cannot choose one.',
							label: 'Broadcaster selection',
							url: `${build}/tools/railgun-engine/src/engine.js#L338-L345`,
						},
						{
							explanation:
								"If no broadcaster answers, the send can be sent from a new address of the user's, whose gas is paid from the private ETH balance. Sending back to the user's own account is sent by that account.",
							label: 'Self-relayed sends',
							url: `${build}/Casberi/Casberi/Model/RailgunPocket.swift#L430-L485`,
						},
						{
							explanation:
								"Before sending, the cost is shown in dollars, with Railgun's fee and the broadcaster's fee in tokens as separate rows.",
							label: 'Cost rows',
							url: `${build}/Casberi/Casberi/Screens/MoveRailgunPrivate.swift#L608-L660`,
						},
					],
					broadcasterBasedTransactionSubmission: supported({
						broadcasterFee: {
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
						broadcasterLearnsUserIpAddress: false,
						customizableBroadcaster: notSupported,
					}),
					crossContractCalls: featureSupported,
					defaultTransactionSubmissionType: 'BROADCASTER',
					merkleTreeSync: 'ON_USER_DEVICE',
					privateTransfers: featureSupported,
					selfRelayedTransactionSubmission: featureSupported,
					warnAboutShieldingCorrelation: notSupported,
					warnAboutSuccessiveOperations: notSupported,
					warnAboutUnshieldingDestinationCorrelation: notSupported,
					warnAboutViewingKeySharing: notSupported,
				}),
			},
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
			scamAlerts: null,
			securityBestPractices: null,
			transactionLegibility: null,
		},
		selfSovereignty: {
			permissionsManagement: null,
			transactionSubmission: {
				l1: {
					ref: [
						{
							explanation:
								'Transactions are ERC-4337 operations sent to public bundlers. A node set by the user is used for reads, not for sending.',
							label: 'Own node and bundlers',
							url: `${build}/Casberi/Casberi/Model/OwnNode.swift#L3-L13`,
						},
						{
							label: 'Bundlers per network',
							url: `${build}/Casberi/Casberi/Model/YourAccountOp.swift#L41-L62`,
						},
					],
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
							explanation:
								'Casberi sends on Base (OP Stack) and Robinhood Chain (Arbitrum Orbit) through bundlers. It has no flow to force a transaction through the L1.',
							label: 'Networks and bundlers',
							url: `${build}/Casberi/Casberi/Model/YourAccountOp.swift#L41-L85`,
						},
					],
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
				uniswapUSDCToEtherSwap: notSupported,
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: null,
				dependencyAgeGate: notSupported,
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
