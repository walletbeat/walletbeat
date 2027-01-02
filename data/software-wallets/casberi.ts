import { alexanderchopan } from '@/data/contributors/alexanderchopan'
import type { SoftwareWallet } from '@/data/software-wallets'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { WalletProfile } from '@/schema/features/profile'
import {
	ChainDataVerification,
	EthereumL1ChainData,
	EthereumL1LightClient,
} from '@/schema/features/security/light-client'
import {
	type ChainConfigurability,
	RpcEndpointConfiguration,
} from '@/schema/features/self-sovereignty/chain-configurability'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { featureSupported, notSupported, supported } from '@/schema/features/support'
import {
	FeeDisplayLevel,
	FeeType,
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { nonEmptySet } from '@/types/utils/non-empty'

const source =
	'https://github.com/alexanderchopan/casberi/blob/b7789bb29e48277dffd6f4871ce7d61c42b8a9dd'

const chainSource =
	'https://github.com/alexanderchopan/casberi/blob/ec3dfac6d640ac07fa89528be55e8f625394a196'

export const casberi: SoftwareWallet = {
	metadata: {
		id: 'casberi',
		displayName: 'Casberi',
		tableName: 'Casberi',
		coinspectId: null,
		contributors: [alexanderchopan],
		iconExtension: 'svg',
		lastUpdated: '2026-12-06',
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
			ref: [
				{
					explanation:
						'When you type an ENS name, Casberi asks the ENS contracts on Ethereum directly, through the same Ethereum nodes it reads your account from. Only a name stored outside Ethereum, such as a name on Base, is looked up through web3.bio.',
					label: 'ENS resolution onchain first',
					url: `${chainSource}/Casberi/Casberi/Model/ENS.swift#L49-L73`,
				},
				{
					explanation:
						'The To field in Send accepts an address with its network written in, such as alice.eth@base or alice.eth:base. Casberi sends on the network the address gives. An address with a wrong checksum is refused, and so is a network Casberi does not send on.',
					label: 'Chain-specific addresses in Send',
					url: `${chainSource}/Casberi/Casberi/Model/ChainAddress.swift#not-line-specific`,
				},
				{
					explanation:
						'When a name is written with a network other than Ethereum, Casberi uses the address the name set for that network, or else the default address the name set for every EVM network. It never falls back to the Ethereum address. A name with neither is refused.',
					label: 'Chain-specific ENS records',
					url: `${chainSource}/Casberi/Casberi/Model/ENS.swift#L75-L101`,
				},
			],
			chainSpecificAddressing: {
				erc7828: supported<AddressResolutionData>({
					medium: 'CHAIN_CLIENT',
				}),
				erc7831: supported<AddressResolutionData>({
					medium: 'CHAIN_CLIENT',
				}),
			},
			nonChainSpecificEnsResolution: supported<AddressResolutionData>({
				medium: 'CHAIN_CLIENT',
			}),
		},
		chainAbstraction: null,
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					explanation:
						'The Nodes page takes your own node for Base, Ethereum and Robinhood, and for the beacon chain and Aztec. A node for Base, Ethereum or Robinhood must answer for that network before Casberi uses it. From then on that network is read from your node alone, with no fallback to public nodes. Here a Base node is set and connected.',
					file: 'public/references/wallets/casberi/screenshots/2026-12-17-casberi-own-node-per-network.png',
					label: 'Own node per network',
				},
				{
					explanation:
						'User operations are always sent to public ERC-4337 bundlers, also when an own node is set.',
					label: 'Default RPC nodes and bundlers per network',
					url: `${chainSource}/Casberi/Casberi/Model/YourAccountOp.swift#L23-L85`,
				},
			],
			customChainRpcEndpoint: notSupported,
			l1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
				withNoConnectivityExceptL1RPCEndpoint: {
					accountCreation: featureSupported,
					accountImport: notSupported,
					erc20BalanceLookup: featureSupported,
					erc20TokenSend: notSupported,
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
				ethereumL1: supported({
					ref: [
						{
							explanation:
								"Helios runs in the app and proves the Casberi account's own Ethereum reads (its balance, nonce, code, storage and `eth_call`, such as the Safe's owners and threshold) against the beacon chain before a send or Earn uses them. It asks the user's own node for proofs when one is set, otherwise a public node through Tor. A read that cannot be proven falls back to the node, and the Nodes page says 'Not verified'. Base and Robinhood Chain are not verified. Other reads do not go through Helios, and some do not go to the user's own node either. Balances and transaction history of linked wallets, and Home's first total, come from Zerion, then Alchemy. ENS names and Privacy Pools reads go to a fixed public node. Swap quotes are read on chain from the pools through the account's node, without proof.",
							label: 'Chain verification with Helios',
							url: `${chainSource}/Casberi/Casberi/Model/ChainVerify.swift#L3-L45`,
						},
						{
							explanation: 'Every Ethereum read of the account goes through Helios first.',
							label: 'Reads proven before the node is asked',
							url: `${chainSource}/Casberi/Casberi/Model/YourAccountChain.swift#L55-L68`,
						},
					],
					[EthereumL1LightClient.helios]: supported({
						[EthereumL1ChainData.balances]: ChainDataVerification.VERIFIED_BY_DEFAULT,
						[EthereumL1ChainData.nameResolution]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.transactionHistory]: ChainDataVerification.NOT_READ_FROM_CHAIN,
						[EthereumL1ChainData.transactionSimulation]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.tokenMetadata]: ChainDataVerification.NOT_READ_FROM_CHAIN,
						[EthereumL1ChainData.quotes]: ChainDataVerification.NEVER_VERIFIED,
					}),
				}),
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
