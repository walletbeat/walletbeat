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
import { walletchanEntity } from '@/data/entities/walletchan'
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
	walletchanConfiguredRpcProviders,
	walletchanPrivacyRelayers,
	web3GatewayService,
} from '@/data/entities/walletchan-services'
import type { SoftwareWallet } from '@/data/software-wallets'
import type { Entity } from '@/schema/entity'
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
	BasicUnlockMechanism,
	BasicUnlockMechanismSupport,
} from '@/schema/features/security/duress-resistance'
import {
	HardwareWalletConnection,
	HardwareWalletType,
	type SupportedHardwareWallet,
} from '@/schema/features/security/hardware-wallet-support'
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
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { type LooseReference, refTodo, type WithRef } from '@/schema/reference'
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
	url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/components/SeedAddressPicker.tsx#not-line-specific',
})
const seedRef = (): LooseReference => ({
	explanation: 'Portfolio discovery checks one address at a time and cancels obsolete requests.',
	url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/hooks/useSeedAddressPortfolio.ts#not-line-specific',
})
const identityRef = (): LooseReference => ({
	explanation:
		'Identity lookups use one account per RPC payload. Visible accounts can still be queried close together from the same IP, with up to two identity jobs running at once.',
	url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/lib/ensBatchIdentity.ts#not-line-specific',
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
			url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/patches/@walletconnect__core@2.23.9.patch#not-line-specific',
		},
		{
			explanation:
				'Production-mode tests verify the installed SDK sends no analytics when disabled. An enabled control sends an initialization event.',
			url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/tests/walletConnect/telemetry.test.ts#not-line-specific',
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
				url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/walletConnect/client.ts#not-line-specific',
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
				'Public mode is the default. Chromium users can switch to private mode for shielding and withdrawals. The Firefox build disables private mode.',
			),
			code(
				'apps/extension/src/components/Shield/WithdrawalMethodSheet.tsx#not-line-specific',
				'WalletChan withdrawal methods',
				'Users can withdraw through a relay or pay gas from the receiving account. A public exit (ragequit) withdraws the whole deposit and reveals the depositor.',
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
				'Users can restore deposits with a compatible 12-word Shield recovery phrase and scan the chain again.',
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
				crashReports: notSupportedWithRef({
					ref: {
						explanation: 'The extension has no crash reporting client configured.',
						label: 'WalletChan extension dependencies',
						url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/package.json#not-line-specific',
					},
				}),
				usage: walletchanUsageAnalytics,
			},
			appIsolation: null,
			dataCollection: walletchanSourceReviewedDataCollection,
			privacyPolicy:
				'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/PRIVACY_POLICY.md#L36-L76',
			transactionPrivacy: walletchanTransactionPrivacy,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: null,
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
			securityBestPractices: null,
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
	overrides: {
		attributes: {
			privacy: {
				multiAddressCorrelation: {
					note: mdParagraph(
						'WalletChan looks up each visible account separately. An RPC provider can still link requests made close together from the same IP address. During seed phrase import, WalletChan checks only the selected address unless you choose Check all balances.',
					),
				},
			},
		},
	},
	variants: {
		[Variant.BROWSER]: true,
	},
}
