import { mattmatt } from '@/data/contributors/0xmattmatt'
import { AryaS } from '@/data/contributors/4ryas'
import { apoorvLathey } from '@/data/contributors/apoorv-lathey'
import { minimalsm } from '@/data/contributors/minimalsm'
import { binance } from '@/data/entities/binance'
import { cloakedTechnologies } from '@/data/entities/cloaked'
import { club48 } from '@/data/entities/club48'
import { coinbase } from '@/data/entities/coinbase'
import { coingeckoService } from '@/data/entities/coingecko-service'
import { consensys } from '@/data/entities/consensys'
import { flashbots } from '@/data/entities/flashbots'
import { gridplus } from '@/data/entities/gridplus'
import { hyperFoundation } from '@/data/entities/hyper-foundation'
import { relayService } from '@/data/entities/relay-service'
import { trezor } from '@/data/entities/trezor'
import { uniswapLabs } from '@/data/entities/uniswap-labs'
import {
	walletchanConfiguredRpcProviders,
	walletchanEntity,
	walletchanPrivacyRelayers,
} from '@/data/entities/walletchan'
import {
	bankrService,
	ensLimoService,
	fastRelayService,
	fourbyteService,
	gnsGatewayService,
	privacyAssociationService,
	reownService,
	safeService,
	sourcifyService,
	web3GatewayService,
} from '@/data/entities/walletchan-services'
import type { SoftwareWallet } from '@/data/software-wallets'
import { metamask7702DelegatorContract } from '@/data/wallet-contracts/metamask-7702-delegator'
import type { Entity } from '@/schema/entity'
import { AccountType, TransactionGenerationCapability } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { ExposedAccountsBehavior } from '@/schema/features/privacy/app-isolation'
import {
	CollectionPolicy,
	type DataCollection,
	type DataCollectionByEntity,
	DataCollectionPurpose,
	type EndpointCollection,
	EntityRole,
	type MultiAddressHandling,
	MultiAddressPolicy,
	PersonalInfo,
	RegularEndpoint,
	UserFlow,
	WalletInfo,
} from '@/schema/features/privacy/data-collection'
import {
	PrivateTransferTechnology,
	type TransactionPrivacy,
} from '@/schema/features/privacy/transaction-privacy'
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
	KeyGenerationLocation,
	MultiPartyKeyReconstruction,
} from '@/schema/features/security/keys-handling'
import {
	type ScamUrlWarning,
	type UnlimitedApprovalWarning,
	UnlimitedApprovalWarningBenchmarkSpenders,
} from '@/schema/features/security/scam-alerts'
import {
	BrowserExtensionPermission,
	ExternalExtensionIdScope,
	HostPermissionScope,
	KeyStorageMechanism,
	SecureRngSource,
	WebAccessibleResourcesScope,
} from '@/schema/features/security/security-best-practices'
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
import {
	type ArtifactSigningDetails,
	RepositoryChangeControlState,
} from '@/schema/features/transparency/release-transparency'
import type { LooseReference, WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { mdParagraph } from '@/types/content'
import { type NonEmptyArray, nonEmptySet } from '@/types/utils/non-empty'

const source =
	'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/'
const always = CollectionPolicy.ALWAYS
const optIn = CollectionPolicy.OPT_IN
const active = (): MultiAddressHandling => ({ type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY })
const parallel = (): Extract<
	MultiAddressHandling,
	{ type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS }
> => ({
	type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
	bestChain: null,
	destination: 'SAME_FOR_ALL',
	proxy: 'NONE',
	timing: 'SIMULTANEOUS',
})

function code(path: string, label: string, explanation: string): LooseReference {
	return { explanation, label, url: `${source}${path}` }
}
function row(
	byEntity: Entity,
	dataCollection: EndpointCollection,
	purposes: NonEmptyArray<DataCollectionPurpose>,
	ref: LooseReference | NonEmptyArray<LooseReference>,
): WithRef<DataCollectionByEntity> {
	return { ref, byEntity, dataCollection, purposes, role: EntityRole.OPERATOR }
}

const portfolioRef = (): LooseReference => ({
	explanation:
		'WalletChan automatically checks only the selected account. If you choose to check all balances, it queries one address at a time.',
	label: 'WalletChan balance checks during seed import',
	url: 'https://github.com/walletchan/walletchan/blob/f37baf63a7b64885f9b506587b6ee384c4aa782f/apps/extension/src/components/SeedAddressPicker.tsx#not-line-specific',
})
const seedRef = (): LooseReference => ({
	explanation: 'Portfolio discovery checks one address at a time and cancels obsolete requests.',
	url: 'https://github.com/walletchan/walletchan/blob/f37baf63a7b64885f9b506587b6ee384c4aa782f/apps/extension/src/hooks/useSeedAddressPortfolio.ts#not-line-specific',
})
const identityRef = (): LooseReference => ({
	explanation:
		'Identity lookups use one account per RPC payload. Visible accounts can still be queried close together from the same IP, with up to two identity jobs running at once.',
	url: 'https://github.com/walletchan/walletchan/blob/f37baf63a7b64885f9b506587b6ee384c4aa782f/apps/extension/src/lib/ensBatchIdentity.ts#not-line-specific',
})
const rpcRef = () =>
	code(
		'apps/extension/src/chrome/portfolio/onchainBalances.ts#not-line-specific',
		'WalletChan direct RPC balance queries',
		'Configured RPCs receive balance queries containing the account address and connection IP. Users can replace endpoints or hide networks.',
	)
const endpointsRef = () =>
	code(
		'apps/extension/src/constants/externalUrls.ts#not-line-specific',
		'WalletChan default RPC endpoints',
		'Each default RPC receives only its network queries. Hidden networks and user-configured replacements are excluded from these default-provider records.',
	)

const privateSwapRef = () =>
	code(
		'apps/extension/src/constants/swapSubmission.ts#L4-L27',
		'Private swap submission',
		'Eligible swaps and approvals use Flashbots on Ethereum or 48 Club on BNB Chain by default. The selected relay receives the signed transaction and sees the sender’s IP address. Users can choose their network RPC instead.',
	)

function firstPartyPortfolio(importing = false): WithRef<DataCollectionByEntity>[] {
	const data: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: always,
		[WalletInfo.ACCOUNT_ADDRESS]: always,
		endpoint: RegularEndpoint,
		multiAddress: active(),
	}
	const purposes: NonEmptyArray<DataCollectionPurpose> = [DataCollectionPurpose.CHAIN_DATA_LOOKUP]
	const refs: NonEmptyArray<LooseReference> = [
		portfolioRef(),
		code(
			'apps/extension/src/chrome/portfolio/api.ts#L30-L39',
			'WalletChan portfolio requests',
			'The extension sends the account address to the WalletChan API to retrieve portfolio balances.',
		),
	]

	if (importing) {
		refs.push(seedRef())
	}

	return [row(walletchanEntity, data, purposes, refs)]
}

function chainReads(transactions = false): WithRef<DataCollectionByEntity>[] {
	const endpoints = ['Ethereum', 'Polygon', 'Base', 'MegaETH', 'other'] as const
	const rows = endpoints.map(chain => {
		const multiple = chain === 'Ethereum' || chain === 'Base' || chain === 'MegaETH'
		const gapMs = chain === 'Ethereum' ? 1 : 3
		const policy = chain === 'Ethereum' ? CollectionPolicy.BY_DEFAULT : always
		const data: EndpointCollection = {
			[PersonalInfo.IP_ADDRESS]: policy,
			[WalletInfo.ACCOUNT_ADDRESS]: policy,
			endpoint: RegularEndpoint,
			multiAddress: multiple
				? {
						type: MultiAddressPolicy.SEPARATE_REQUEST_PER_ADDRESS,
						bestChain: {
							length: 1,
							weakestEdge: { gapMs, kind: 'ipTime', strength: 1800000 - gapMs },
						},
						destination: 'SAME_FOR_ALL',
						proxy: 'NONE',
						timing: 'SIMULTANEOUS',
					}
				: active(),
		}
		const purposes: NonEmptyArray<DataCollectionPurpose> = [DataCollectionPurpose.CHAIN_DATA_LOOKUP]
		const ref: NonEmptyArray<LooseReference> = [rpcRef(), endpointsRef()]

		if (chain === 'other') {
			ref.push(
				code(
					'apps/extension/src/constants/externalUrls.ts#L260-L286',
					'Default network RPC providers',
					'Each provider receives queries for its own networks. PublicNode is the default Ethereum endpoint. Providers include PublicNode, dRPC, Coinbase, MegaETH RPC, Arbitrum RPC, Avalanche RPC, Berachain RPC, Binance, Hyper Foundation, Ink RPC, Consensys, Optimism RPC, Monad, Plasma RPC, Robinhood Chain RPC, Tempo RPC, Uniswap Labs, World Chain RPC, ZKSync RPC.',
				),
			)

			const policies = [
				['Polygon', 'https://drpc.org/privacy-policy'],
				['Base', coinbase.privacyPolicy],
				['BNB Chain', binance.privacyPolicy],
				['HyperEVM', hyperFoundation.privacyPolicy],
				['Linea', consensys.privacyPolicy],
				['Unichain', uniswapLabs.privacyPolicy],
				['World Chain', 'https://www.alchemy.com/policies/privacy-policy'],
			] as const

			for (const [network, privacyPolicy] of policies) {
				if (typeof privacyPolicy === 'string') {
					ref.push({
						explanation: 'These policies cover the default RPC providers for the listed networks.',
						label: `${network} RPC privacy policy`,
						url: privacyPolicy,
					})
				}
			}
		}

		if (chain === 'Polygon') {
			ref.push(
				code(
					'apps/extension/src/chrome/network/walletRpcReads.ts#not-line-specific',
					'Ethereum read fallback',
					'Besides serving Polygon, dRPC can receive eligible Ethereum reads when the primary RPC fails. Choosing a custom Ethereum RPC or disabling fallback prevents these retries.',
				),
			)
		}

		if (multiple) {
			ref.push(
				{ ...identityRef(), label: `${chain} RPC identity lookups` },
				{
					file: 'public/references/wallets/walletchan/2026-11-30-identity-request-verification.txt',
					label: 'WalletChan identity request isolation test',
				},
			)
		}

		return row(walletchanConfiguredRpcProviders, data, purposes, ref)
	})

	if (transactions) {
		rows.push(
			row(
				walletchanConfiguredRpcProviders,
				{
					[PersonalInfo.IP_ADDRESS]: always,
					[WalletInfo.ACCOUNT_ADDRESS]: always,
					[WalletInfo.MEMPOOL_TRANSACTIONS]: always,
					endpoint: RegularEndpoint,
					multiAddress: active(),
				},
				[
					DataCollectionPurpose.TRANSACTION_SIMULATION,
					DataCollectionPurpose.GAS_QUOTE,
					DataCollectionPurpose.TRANSACTION_BROADCAST,
				],
				[
					endpointsRef(),
					privateSwapRef(),
					code(
						'apps/extension/src/chrome/simulation/client.ts#not-line-specific',
						'Transaction routing through the configured RPC',
						'The configured RPC receives simulation requests. Ethereum gas estimates and unsigned simulations may retry through dRPC. Signed broadcasts never use this fallback.',
					),
				],
			),
		)
	}

	return rows
}

function prices(): WithRef<DataCollectionByEntity>[] {
	return [
		row(
			coingeckoService,
			{
				[PersonalInfo.IP_ADDRESS]: always,
				[WalletInfo.ASSETS]: always,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.TOKEN_PRICE_LOOKUP, DataCollectionPurpose.ASSET_METADATA],
			code(
				'apps/extension/src/chrome/portfolio/coingeckoErc20.ts#not-line-specific',
				'WalletChan direct token price requests',
				'Price fallbacks for missing cache entries expose token contracts, network, and IP to CoinGecko or GeckoTerminal. The account address is not included.',
			),
		),
	]
}

const walletchanUsageAnalytics = notSupportedWithRef({
	ref: [
		{
			explanation:
				'WalletConnect telemetry is disabled. The pinned SDK patch blocks initialization analytics and event uploads and clears queued analytics locally.',
			url: 'https://github.com/walletchan/walletchan/blob/6eac1a4c17996ee3681abc33089489f92c0212d1/patches/@walletconnect__core@2.23.9.patch#not-line-specific',
		},
		{
			explanation:
				'Production-mode tests verify the installed SDK sends no analytics when disabled. An enabled control sends an initialization event.',
			url: 'https://github.com/walletchan/walletchan/blob/6eac1a4c17996ee3681abc33089489f92c0212d1/apps/extension/tests/walletConnect/telemetry.test.ts#not-line-specific',
		},
	],
})

function relay(): WithRef<DataCollectionByEntity>[] {
	return [
		row(
			reownService,
			{
				[PersonalInfo.IP_ADDRESS]: always,
				[PersonalInfo.TRACKING_IDENTIFIER]: always,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.EXTERNAL_ACCOUNT_LINKING],
			{
				explanation:
					'WalletConnect relay authentication exposes a client identifier and IP. Session payloads are encrypted, including requests to a paired signing wallet.',
				url: 'https://github.com/walletchan/walletchan/blob/6eac1a4c17996ee3681abc33089489f92c0212d1/apps/extension/src/chrome/walletConnect/client.ts#not-line-specific',
			},
		),
	]
}

function reputationUpdates(): WithRef<DataCollectionByEntity>[] {
	return [
		row(
			walletchanEntity,
			{
				[PersonalInfo.IP_ADDRESS]: always,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.SCAM_DETECTION],
			{
				explanation:
					'Background updates download complete reputation lists from WalletChan. They expose the connection IP, without the visited domain or wallet address. Connection checks only read local snapshots.',
				url: 'https://github.com/walletchan/walletchan/blob/0606edebdc0af45f8214ec9642b973ec4202c368/apps/extension/src/chrome/dapp/reputation/runtime.ts#not-line-specific',
			},
		),
	]
}

function labels(): WithRef<DataCollectionByEntity>[] {
	const ref = code(
		'apps/extension/src/lib/ethShLabelsCache.ts#not-line-specific',
		'WalletChan address label requests',
		'Label lookups for missing cache entries expose the requested address and IP. The contact book is not uploaded.',
	)
	const data: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: always,
		[WalletInfo.ACCOUNT_ADDRESS]: always,
		endpoint: RegularEndpoint,
		multiAddress: active(),
	}

	return [row(walletchanEntity, data, [DataCollectionPurpose.ASSET_METADATA], ref)]
}

function tokenGas(): WithRef<DataCollectionByEntity>[] {
	const ref = code(
		'apps/extension/src/chrome/feePayment/execution.ts#not-line-specific',
		'WalletChan token gas payments',
		'When users pay gas with tokens, the extension submits the user operation to the WalletChan API.',
	)
	const data: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: optIn,
		[WalletInfo.ACCOUNT_ADDRESS]: optIn,
		[WalletInfo.MEMPOOL_TRANSACTIONS]: optIn,
		endpoint: RegularEndpoint,
		multiAddress: active(),
	}

	return [
		row(
			walletchanEntity,
			{ ...data },
			[DataCollectionPurpose.GAS_QUOTE, DataCollectionPurpose.TRANSACTION_BROADCAST],
			ref,
		),
	]
}

function bankr(importing = false): WithRef<DataCollectionByEntity>[] {
	return [
		row(
			bankrService,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[PersonalInfo.TRACKING_IDENTIFIER]: optIn,
				[WalletInfo.ACCOUNT_ADDRESS]: optIn,
				...(importing ? {} : { [WalletInfo.MEMPOOL_TRANSACTIONS]: optIn }),
				endpoint: RegularEndpoint,
				multiAddress: active(),
			},
			[
				DataCollectionPurpose.EXTERNAL_ACCOUNT_LINKING,
				...(importing ? [] : [DataCollectionPurpose.TRANSACTION_BROADCAST]),
			],
			code(
				'apps/extension/src/chrome/bankr/signing.ts#not-line-specific',
				'WalletChan optional Bankr account verification',
				'Optional Bankr accounts expose an API credential and account-verification message. The credential links requests to the remote account.',
			),
		),
	]
}

function swaps(): WithRef<DataCollectionByEntity>[] {
	const ref = code(
		'apps/extension/src/chrome/swap/quotes.ts#L24-L45',
		'WalletChan native swap quote parameters',
		'The extension sends the account, network, token pair and amount to the WalletChan API, along with any specified recipient and slippage. The request omits the visited app domain.',
	)
	const data: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: always,
		[WalletInfo.ACCOUNT_ADDRESS]: always,
		[WalletInfo.ASSETS]: always,
		endpoint: RegularEndpoint,
		multiAddress: active(),
	}

	return [row(walletchanEntity, data, [DataCollectionPurpose.SWAP_QUOTE], ref)]
}

function privateRoutes(rescue: boolean): WithRef<DataCollectionByEntity>[] {
	const policy = rescue ? optIn : CollectionPolicy.BY_DEFAULT

	return [flashbots, club48].map(entity =>
		row(
			entity,
			{
				[PersonalInfo.IP_ADDRESS]: policy,
				[WalletInfo.ACCOUNT_ADDRESS]: policy,
				[WalletInfo.MEMPOOL_TRANSACTIONS]: policy,
				endpoint: RegularEndpoint,
				multiAddress: rescue
					? { type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES }
					: active(),
			},
			rescue
				? [
						DataCollectionPurpose.TRANSACTION_SIMULATION,
						DataCollectionPurpose.TRANSACTION_BROADCAST,
					]
				: [DataCollectionPurpose.TRANSACTION_BROADCAST],
			rescue
				? code(
						'apps/extension/src/chrome/rescue/relay.ts#not-line-specific',
						'Private rescue submission',
						'The selected private relay receives the signed rescue transaction for simulation and submission, linking the gas payer and rescued account.',
					)
				: entity === flashbots
					? [
							privateSwapRef(),
							{
								explanation: 'Flashbots handles private swap submissions on Ethereum.',
								label: 'Ethereum private RPC privacy policy',
								url: 'https://docs.flashbots.net/policies/privacy',
							},
						]
					: privateSwapRef(),
		),
	)
}

function optionalServices(): WithRef<DataCollectionByEntity>[] {
	const bridgeRef = code(
		'apps/extension/src/chrome/bridge/client.ts#not-line-specific',
		'WalletChan bridge quote requests',
		'For bridge quotes, the extension sends the source and destination addresses, networks, tokens, amount, and any specified slippage to the WalletChan API.',
	)
	const bridgeData: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: optIn,
		[WalletInfo.ACCOUNT_ADDRESS]: optIn,
		[WalletInfo.ASSETS]: optIn,
		endpoint: RegularEndpoint,
		multiAddress: active(),
	}
	const safeRef = code(
		'apps/extension/src/chrome/safe/serviceClient.ts#not-line-specific',
		'WalletChan optional Safe service requests',
		'Optional Safe discovery exposes owner and Safe addresses. Proposals additionally include the transaction, owner confirmation and origin.',
	)
	const safeData: EndpointCollection = {
		[PersonalInfo.IP_ADDRESS]: optIn,
		[WalletInfo.ACCOUNT_ADDRESS]: optIn,
		[WalletInfo.MEMPOOL_TRANSACTIONS]: optIn,
		[WalletInfo.WALLET_CONNECTED_DOMAINS]: optIn,
		endpoint: RegularEndpoint,
		multiAddress: parallel(),
	}
	const trezorRef = code(
		'apps/extension/src/chrome/trezor/connectAdapter.ts#not-line-specific',
		'WalletChan optional Trezor Suite requests',
		'Optional Trezor discovery and signing expose public account/request data to Suite, with the connection IP for Suite Web. Device secrets are not sent.',
	)
	const poolRef = code(
		'apps/extension/src/chrome/privacy/asp/client.ts#not-line-specific',
		'WalletChan optional Privacy Pools association queries',
		'Privacy Pools association queries expose public deposit labels and the connection IP when shielding is used.',
	)
	const relayerRef = code(
		'apps/extension/src/chrome/privacy/relayer/client.ts#not-line-specific',
		'WalletChan optional private withdrawal requests',
		'Private withdrawals expose the recipient, amount, proof, public signals, and IP to the relayer, without establishing which deposit funded the withdrawal.',
	)
	const gatewayRef = code(
		'apps/extension/src/chrome/ensBrowsing/gateway.ts#not-line-specific',
		'WalletChan requested decentralized content',
		'Hosted decentralized browsing exposes the requested name, path, and IP to the gateway. Users can select a local gateway instead.',
	)
	const metadataRef = code(
		'apps/extension/src/lib/decoder/fetchAbi.ts#not-line-specific',
		'WalletChan direct contract metadata requests',
		'Contract metadata requests identify the selected contract and network to Sourcify. The direct connection reveals the IP address. The request does not include the wallet account address.',
	)
	const signaturesRef = code(
		'apps/extension/src/chrome/transactions/displayMetadata.ts#not-line-specific',
		'WalletChan public function signature lookups',
		'Signature lookups expose the function selector and IP to Sourcify or the signature directory, without the account address or full transaction.',
	)
	const tankRef = code(
		'apps/extension/src/chrome/gasTank/relay.ts#not-line-specific',
		'Gas Tank refills',
		'WalletChan receives the tank address, recipient, destination network and amount for a quote. Relay receives signed permits and status requests directly.',
	)
	const rows: WithRef<DataCollectionByEntity>[] = [
		row(walletchanEntity, bridgeData, [DataCollectionPurpose.GAS_QUOTE], tankRef),
		row(
			relayService,
			{ ...bridgeData, [WalletInfo.MEMPOOL_TRANSACTIONS]: optIn },
			[DataCollectionPurpose.TRANSACTION_BROADCAST],
			tankRef,
		),
		row(
			gridplus,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[PersonalInfo.TRACKING_IDENTIFIER]: optIn,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.EXTERNAL_ACCOUNT_LINKING],
			code(
				'apps/extension/src/offscreen/gridplusClient.ts#L51-L76',
				'GridPlus hosted relay',
				'The relay sees the device routing identifier, IP, and request timing. Device payloads are encrypted.',
			),
		),
		row(
			walletchanEntity,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[WalletInfo.ACCOUNT_ADDRESS]: optIn,
				endpoint: RegularEndpoint,
				multiAddress: parallel(),
			},
			[DataCollectionPurpose.CHAIN_DATA_LOOKUP],
			code(
				'apps/extension/src/components/Portfolio/Bundle/useBundlePortfolio.ts#not-line-specific',
				'Portfolio Bundle refresh',
				'Each member has a separate balance request. The service can correlate requests by IP and timing.',
			),
		),
		row(
			walletchanEntity,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[WalletInfo.ACCOUNT_ADDRESS]: optIn,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.CHAIN_DATA_LOOKUP],
			seedRef(),
		),
		row(walletchanEntity, bridgeData, [DataCollectionPurpose.SWAP_QUOTE], bridgeRef),
		row(
			safeService,
			safeData,
			[DataCollectionPurpose.CHAIN_DATA_LOOKUP, DataCollectionPurpose.TRANSACTION_BROADCAST],
			safeRef,
		),
		row(
			trezor,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[WalletInfo.ACCOUNT_ADDRESS]: optIn,
				[WalletInfo.MEMPOOL_TRANSACTIONS]: optIn,
				endpoint: RegularEndpoint,
				multiAddress: active(),
			},
			[DataCollectionPurpose.EXTERNAL_ACCOUNT_LINKING, DataCollectionPurpose.TRANSACTION_BROADCAST],
			trezorRef,
		),
		row(
			privacyAssociationService,
			{
				[PersonalInfo.IP_ADDRESS]: optIn,
				[PersonalInfo.TRACKING_IDENTIFIER]: optIn,
				endpoint: RegularEndpoint,
				multiAddress: null,
			},
			[DataCollectionPurpose.CHAIN_DATA_LOOKUP],
			poolRef,
		),
		row(
			sourcifyService,
			{ [PersonalInfo.IP_ADDRESS]: always, endpoint: RegularEndpoint, multiAddress: null },
			[DataCollectionPurpose.ASSET_METADATA],
			[metadataRef, signaturesRef],
		),
		row(
			fourbyteService,
			{ [PersonalInfo.IP_ADDRESS]: always, endpoint: RegularEndpoint, multiAddress: null },
			[DataCollectionPurpose.ASSET_METADATA],
			signaturesRef,
		),
	]

	for (const entity of [fastRelayService, cloakedTechnologies]) {
		rows.push(
			row(
				entity,
				{
					[PersonalInfo.IP_ADDRESS]: optIn,
					[WalletInfo.ACCOUNT_ADDRESS]: optIn,
					[WalletInfo.MEMPOOL_TRANSACTIONS]: optIn,
					endpoint: RegularEndpoint,
					multiAddress: active(),
				},
				[DataCollectionPurpose.GAS_QUOTE, DataCollectionPurpose.TRANSACTION_BROADCAST],
				relayerRef,
			),
		)
	}

	for (const entity of [ensLimoService, gnsGatewayService, web3GatewayService]) {
		rows.push(
			row(
				entity,
				{
					[PersonalInfo.IP_ADDRESS]: optIn,
					[PersonalInfo.BROWSING_HISTORY_URLS]: optIn,
					endpoint: RegularEndpoint,
					multiAddress: null,
				},
				[DataCollectionPurpose.STATIC_ASSETS],
				gatewayRef,
			),
		)
	}

	return rows
}

const rpcReads = chainReads()
const relayTraffic = relay()

/** Source-reviewed standard wallet flows. Conditional services are identified in their references. */
const walletchanSourceReviewedDataCollection: DataCollection = {
	[UserFlow.UNCLASSIFIED]: {
		collected: [
			...firstPartyPortfolio(),
			...rpcReads,
			...prices(),
			...reputationUpdates(),
			...optionalServices(),
			...privateRoutes(true),
		],
	},
	[UserFlow.INSTALL]: { collected: [...relayTraffic, ...reputationUpdates()] },
	[UserFlow.ONBOARDING_NEW]: {
		collected: [...relayTraffic, ...firstPartyPortfolio(), ...rpcReads, ...prices()],
		publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
	},
	[UserFlow.ONBOARDING_IMPORT]: {
		collected: [
			...relayTraffic,
			...firstPartyPortfolio(true),
			...rpcReads,
			...prices(),
			...bankr(true),
		],
		publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
	},
	[UserFlow.SEND_ETHER]: {
		collected: [
			...firstPartyPortfolio(),
			...chainReads(true),
			...prices(),
			...labels(),
			...tokenGas(),
			...bankr(),
		],
	},
	[UserFlow.SEND_USDC]: {
		collected: [
			...firstPartyPortfolio(),
			...chainReads(true),
			...prices(),
			...labels(),
			...tokenGas(),
			...bankr(),
		],
	},
	[UserFlow.NATIVE_SWAP]: {
		collected: [
			...firstPartyPortfolio(),
			...chainReads(true),
			...prices(),
			...labels(),
			...swaps(),
			...privateRoutes(false),
			...tokenGas(),
			...bankr(),
		],
	},
	[UserFlow.MAKE_TRANSACTION]: {
		collected: [...chainReads(true), ...prices(), ...labels(), ...tokenGas(), ...bankr()],
	},
	[UserFlow.APP_CONNECTION]: { collected: [...rpcReads, ...relayTraffic] },
}

const walletchanTransactionPrivacy: TransactionPrivacy = {
	defaultFungibleTokenTransferMode: 'PUBLIC',
	[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
	[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
	[PrivateTransferTechnology.RAILGUN]: notSupported,
	[PrivateTransferTechnology.PRIVACY_POOLS]: supported({
		ref: [
			code(
				'apps/extension/src/chrome/privacy/deployment/mainnetManifest.ts#not-line-specific',
				'WalletChan Privacy Pools v1 mainnet deployment',
				'Privacy Pools v1 supports the Ethereum mainnet ETH pool. No USDC pool is integrated.',
			),
			code(
				'apps/extension/src/app/home/walletHomeMode.ts#not-line-specific',
				'WalletChan default public mode',
				'Public mode is the default. Shielding and private withdrawals are optional.',
			),
			code(
				'apps/extension/src/components/Shield/WithdrawalMethodSheet.tsx#not-line-specific',
				'WalletChan withdrawal methods',
				'Users can choose a private relay, a withdrawal where the receiver pays gas, or a whole deposit public exit using ragequit. Public exit reveals the depositor link.',
			),
			code(
				'apps/extension/src/chrome/privacy/repository.ts#not-line-specific',
				'WalletChan local privacy vault',
				'The encrypted privacy vault is stored in local browser extension storage. Recovery secrets are not stored with a remote custodian.',
			),
			code(
				'apps/extension/src/chrome/privacy/recovery/operations.ts#not-line-specific',
				'WalletChan privacy recovery phrase export',
				'The master password authorizes export of the separate Shield recovery phrase. Local recovery data is encrypted.',
			),
			code(
				'apps/extension/src/components/Settings/PrivacyRecovery/PrivacyRecoverySettings.tsx#not-line-specific',
				'WalletChan privacy recovery phrase import',
				'Users can restore a compatible 12-word Shield recovery phrase and scan the chain again. Import is based on a recovery phrase rather than an arbitrary deposit file.',
			),
			code(
				'apps/extension/src/chrome/privacy/protocol/primitives.ts#not-line-specific',
				'WalletChan standard Privacy Pools key derivation',
				'Recovery uses the official Privacy Pools SDK key derivation.',
			),
			code(
				'apps/extension/src/chrome/privacy/commitments/rescan.ts#not-line-specific',
				'WalletChan recovery deposit discovery',
				'Recovery derives deposit secrets locally and reconstructs commitments from pool events.',
			),
			code(
				'apps/extension/src/chrome/privacy/relayer/client.ts#not-line-specific',
				'WalletChan automatic relay selection',
				'The cheapest valid Fast Relay or Cloaked Relay quote is selected. Relayer URLs are fixed and direct requests expose the browser IP.',
			),
			code(
				'apps/extension/src/components/Shield/UnshieldReview.tsx#not-line-specific',
				'WalletChan withdrawal correlation notice',
				'Receiver-paid withdrawals show a general warning about timing, amounts, and account activity. This is not a warning triggered by multiple pool operations in quick succession.',
			),
		],
		capabilities: {
			etherL1Pool: featureSupported,
			importDeposits: featureSupported,
			ragequit: featureSupported,
			usdcL1Pool: notSupported,
			warnAboutSuccessiveOperations: notSupported,
			withdrawalWithoutRelayer: featureSupported,
			withdrawalWithRelayer: supported({
				customizableRelayer: notSupported,
				defaultRelayer: walletchanPrivacyRelayers,
				relayerLearnsUserIpAddress: true,
			}),
		},
		depositData: {
			type: 'LOCAL_ONLY',
			exportable: featureSupported,
		},
	}),
}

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
					code(
						'apps/extension/src/constants/chainRegistry.ts#not-line-specific',
						'WalletChan default delegation contract',
						'Eligible local and GridPlus accounts can delegate to the MetaMask stateless account contract.',
					),
					code(
						'apps/extension/src/chrome/gasTank/preSigned.ts#not-line-specific',
						'Gas Tank delegation funding',
						'Local accounts can use USDC on Base to fund gas for a batch that includes the first delegation.',
					),
				],
				contract: metamask7702DelegatorContract,
			}),
			eoa: supported({
				ref: {
					explanation:
						'Local seed accounts use BIP39 phrases and BIP44 derivation. Local secrets can be revealed with master authorization.',
					label: 'WalletChan seed derivation',
					url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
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
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/SwapConfirmation.tsx#not-line-specific',
						},
						{
							explanation:
								'The confirmation displays network gas fees, complementing the wallet and protocol fees disclosed on the quote screen.',
							label: 'WalletChan bridge network fees',
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/SwapDecisionSummary.tsx#not-line-specific',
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
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Transfer/AmountSection.tsx#not-line-specific',
						},
						{
							explanation:
								'Users select bridge networks manually. Insufficient balances block review.',
							label: 'WalletChan insufficient swap balance',
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/SwapView.tsx#not-line-specific',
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
					url: 'https://github.com/walletchan/walletchan/blob/2792ca4db0643f0eb6bee4472bb20ec369292359/apps/extension/src/pages/onboarding/EthereumRpcSetupStep.tsx#not-line-specific',
				},
				{
					explanation:
						'Validation probes only the chosen endpoint and requires Ethereum mainnet. The saved RPC remains in use through setup and wallet reload.',
					url: 'https://github.com/walletchan/walletchan/blob/2792ca4db0643f0eb6bee4472bb20ec369292359/apps/extension/src/pages/onboarding/useOnboardingEthereumRpc.ts#not-line-specific',
				},
				{
					explanation:
						'The settings let the user add an RPC endpoint to each network, including Ethereum and L2 networks, and select it as the endpoint in use.',
					label: 'WalletChan RPC endpoint settings code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/components/Settings/RpcEndpointManager.tsx#L316-L325',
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
						'The user can add a custom EVM network with its own RPC endpoint. WalletChan checks the chain ID of the endpoint before it saves the network.',
					label: 'WalletChan add network code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/components/Settings/AddChain.tsx#L393-L401',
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
						'The token picker shows 100 test USDC and 2.49989 ETH on a local development node with chain ID 1. The local cache contained token metadata and a bundled USDC logo. The wallet read balances from the node.',
					file: 'public/references/wallets/walletchan/screenshots/2026-12-27-l1-token-balance-before.png',
					label: 'Balances before the local ERC-20 transfer',
					lastRetrieved: '2026-12-27',
				},
				{
					explanation:
						'WalletChan sends signed transactions to the RPC endpoint of the network with standard Ethereum RPC methods.',
					label: 'WalletChan transaction broadcast code',
					url: 'https://github.com/walletchan/walletchan/blob/7f33e0f3b47516c59cfe682b11ff19d8f44704dc/apps/extension/src/chrome/localSigning/transactionBroadcast.ts#L24-L75',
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
			ref: {
				explanation:
					'Swap and bridge fees depend on the staking rank of the sender on Base. The quote shows the fee percentage.',
				label: 'WalletChan swap fees',
				url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapFormScreen.tsx#not-line-specific',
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
						'WalletChan supports local, hardware, Safe, Bankr and WalletConnect accounts.',
					label: 'WalletChan account types',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/hardware/accountCapabilities.ts#not-line-specific',
				},
			],
		}),
		privacy: {
			analytics: {
				crashReports: notSupportedWithRef({
					ref: {
						explanation: 'The extension has no crash reporting client configured.',
						label: 'WalletChan extension dependencies',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/package.json#not-line-specific',
					},
				}),
				usage: walletchanUsageAnalytics,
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
			dataCollection: walletchanSourceReviewedDataCollection,
			privacyPolicy:
				'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/PRIVACY_POLICY.md#L36-L76',
			transactionPrivacy: walletchanTransactionPrivacy,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				drills: notSupportedWithRef({
					ref: {
						explanation:
							'WalletChan keeps a backup reminder visible until the user confirms saving their seed phrase. After confirmation, it does not periodically prompt users to re-verify access to that backup.',
						label: 'WalletChan recovery phrase acknowledgment',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/SeedBackup/SeedBackupConfirmation.tsx#not-line-specific',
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
					code(
						'apps/extension/src/chrome/trezor/connectAdapter.ts#L127-L141',
						'WalletChan Trezor integration',
						'WalletChan uses Trezor Connect to request transaction signatures. Trezor Suite handles wallet selection.',
					),
					code(
						'apps/extension/src/offscreen/ledgerSigner.ts#L137-L157',
						'WalletChan Ledger integration',
						'WalletChan connects to Ledger devices via WebHID on Chromium browsers with offscreen document support.',
					),
					code(
						'apps/extension/src/offscreen/gridplusClient.ts#L51-L68',
						'WalletChan GridPlus Lattice1 integration',
						'WalletChan pairs with Lattice1 through the default GridPlus relay or a custom relay.',
					),
					code(
						'apps/extension/src/components/KeycardShell/Signing.tsx#L104-L119',
						'WalletChan Keycard Shell integration',
						'WalletChan displays a signing request as a QR code and scans the signature from Keycard Shell.',
					),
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
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
					},
					{
						explanation:
							'New private keys are generated locally using browser cryptographic randomness. Imported private keys are supplied by the user and used locally.',
						label: 'WalletChan local private key generation',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/utils/privateKeyUtils.ts#not-line-specific',
					},
					{
						explanation:
							'The local transaction signer creates a signing account from the complete private key on the user device. Signing does not use an MPC protocol or remote key shares.',
						label: 'WalletChan local transaction signing account',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/localSigning/client.ts#not-line-specific',
					},
					{
						explanation: 'Personal messages are signed locally using the complete private key.',
						label: 'WalletChan local message signing',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/localSigning/messageSigner.ts#not-line-specific',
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
			scamAlerts: {
				contractTransactionWarning: notSupportedWithRef({
					ref: {
						explanation:
							'Transaction review has no first-interaction, contract-age or known-scam warning. Send warns separately about transfers to contracts.',
						label: 'WalletChan transaction review notices',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/TransactionConfirmation/TransactionContext.tsx#not-line-specific',
					},
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: code(
						'apps/extension/src/chrome/dapp/reputationClient.ts#not-line-specific',
						'WalletChan local scam check',
						"WalletChan checks the site's domain against locally stored scam lists without sending the domain to external services.",
					),
					leaksUserAddress: false,
					leaksUserIp: false,
					leaksVisitedUrl: 'NO',
				}),
				sendTransactionWarning: supported({
					ref: {
						explanation:
							'Lookalike recipient detection compares saved contacts and prior outgoing transfers locally. It does not warn for every new recipient.',
						label: 'WalletChan local recipient checks',
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Transfer/hooks/useSendRecipientSafety.ts#not-line-specific',
					},
					addressPoisoningDetection: true,
					leaksRecipient: false,
					leaksUserAddress: false,
					leaksUserIp: false,
					newRecipientWarning: false,
					userWhitelist: false,
				}),
				unlimitedApprovalWarning: supported<UnlimitedApprovalWarning>({
					ref: [],
					leaksSpenderAddress: true,
					leaksUserAddress: false,
					leaksUserIp: true,
					warnsOnUnlimitedApproval: {
						[UnlimitedApprovalWarningBenchmarkSpenders.PUBLIC_EOA]: supported({
							ref: [
								{
									explanation:
										'Unlimited approval detection is local. Spender label lookups expose the spender, chain, and IP, without the user wallet address.',
									url: [
										'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/ERC20ApproveDisplay.tsx#not-line-specific',
										'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/lib/ethShLabelsCache.ts#not-line-specific',
									],
								},
								{
									explanation:
										'All five approval requests used a local Ethereum network with a test USDC contract and simulated token metadata. Each request was rejected.',
									file: 'public/references/wallets/walletchan/screenshots/2026-12-27-scam-public-eoa.png',
									label: 'Public EOA unlimited approval warning',
								},
							],
						}),
						[UnlimitedApprovalWarningBenchmarkSpenders.UNISWAP_V3_ROUTER]: supported({
							ref: {
								file: 'public/references/wallets/walletchan/screenshots/2026-12-27-scam-uniswap-router.png',
								label: 'Uniswap router unlimited approval warning',
							},
						}),
						[UnlimitedApprovalWarningBenchmarkSpenders.PINK_PHISHING_ADDRESS]: supported({
							ref: {
								file: 'public/references/wallets/walletchan/screenshots/2026-12-27-scam-pink-drainer.png',
								label: 'Pink Drainer address unlimited approval warning',
							},
						}),
						[UnlimitedApprovalWarningBenchmarkSpenders.CONTRACT_NOT_INTERACTED_BEFORE]: supported({
							ref: {
								file: 'public/references/wallets/walletchan/screenshots/2026-12-27-scam-unseen-contract.png',
								label: 'Unlimited approval warning for a previously unused contract',
							},
						}),
						[UnlimitedApprovalWarningBenchmarkSpenders.RECENTLY_DEPLOYED_CONTRACT]: supported({
							ref: {
								file: 'public/references/wallets/walletchan/screenshots/2026-12-27-scam-recent-contract.png',
								label: 'Recently deployed contract unlimited approval warning',
							},
						}),
					},
				}),
			},
			securityBestPractices: {
				browser: {
					ref: [
						{
							explanation:
								'The manifest permits HTTP and HTTPS hosts and injects into local files. Local secrets use password-derived authenticated encryption. The extension uses the operating system random source.',
							label: 'WalletChan Chromium manifest',
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/public/manifest.json#not-line-specific',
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
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/mnemonic/derivation.ts#not-line-specific',
						},
					],
					browserExtensionHardening: {
						contentScripts: HostPermissionScope.UNRESTRICTED,
						externallyConnectable: {
							extensionIds: ExternalExtensionIdScope.NONE,
							pageMatches: HostPermissionScope.HTTPS_ONLY,
						},
						hostPermissions: HostPermissionScope.HTTP_AND_HTTPS,
						permissions: [
							BrowserExtensionPermission.ACTIVE_TAB,
							BrowserExtensionPermission.ALARMS,
							BrowserExtensionPermission.FAVICON,
							BrowserExtensionPermission.STORAGE,
							BrowserExtensionPermission.SIDE_PANEL,
							BrowserExtensionPermission.OFFSCREEN,
							BrowserExtensionPermission.NOTIFICATIONS,
							BrowserExtensionPermission.TABS,
							BrowserExtensionPermission.DECLARATIVE_NET_REQUEST_WITH_HOST_ACCESS,
							BrowserExtensionPermission.UNLIMITED_STORAGE,
						],
						webAccessibleResources: WebAccessibleResourcesScope.UNRESTRICTED,
					},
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
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/approvalCleanup/detection.ts#not-line-specific',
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
							'Swaps approve the input amount. Bridges use the route-provided amount, which matched the input in all eight reviewed USDC Ethereum-to-Base quotes.',
						url: [
							'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/prepareSameChainSwap.ts#not-line-specific',
							'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/prepareBridgeSwap.ts#not-line-specific',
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
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/localSigning/transactionBroadcast.ts#not-line-specific',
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
				builtInErc20Swap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'WalletChan shows the 0.40% swap fee by default for the Rookie tier in this simulated quote for 100 USDC to ETH.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-walletchan-browser-swap-default.png',
							label: 'WalletChan default swap screen for USDC to ETH on Ethereum',
						},
						{
							explanation:
								'Expanding “Minimum received” in the same simulated quote shows 0.40 USDC for WalletChan and 0.05 USDC for the 0x Protocol.',
							file: 'public/references/wallets/walletchan/screenshots/2026-12-27-walletchan-browser-swap-fee-details.png',
							label: 'WalletChan swap screen with fee details expanded for USDC to ETH on Ethereum',
						},
						{
							explanation:
								'WalletChan v4.5.0 shows the quoted swap fee percentage on the swap form. Expanding the quote shows the fee breakdown.',
							url: [
								'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Staking/FeeTiers.tsx#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/Swap/SwapQuoteDisplay.tsx#not-line-specific',
								'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/Swap/SwapDecisionSummary.tsx#not-line-specific',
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
							url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/components/GasEstimate/GasFeeTrigger.tsx#not-line-specific',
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
						url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/.github/workflows/release.yml#not-line-specific',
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
						'Local and GridPlus accounts support atomic batches on eligible networks. GridPlus users can opt out per account. WalletConnect accounts report the connected wallet’s capabilities.',
					label: 'WalletChan batch capability code',
					url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/batch/batchCapabilities.ts#not-line-specific',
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
	overrides: {
		attributes: {
			privacy: {
				multiAddressCorrelation: {
					note: mdParagraph(
						'Each identity lookup sends one account per request. Visible accounts can still be queried close together from the same IP. Seed selection queries only the selected account automatically. Checking all balances is explicit.',
					),
				},
			},
		},
	},
	variants: {
		[Variant.BROWSER]: true,
	},
}
