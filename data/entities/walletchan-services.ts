import type { Entity } from '@/schema/entity'

function service(
	id: string,
	name: string,
	url: Entity['url'],
	privacyPolicy: Entity['privacyPolicy'] = { type: 'NO_PRIVACY_POLICY' },
): Entity {
	return {
		id,
		name,
		legalName: 'NOT_A_LEGAL_ENTITY',
		type: {
			chainDataProvider: false,
			corporate: false,
			dataBroker: false,
			exchange: false,
			infrastructureProvider: true,
			offchainDataProvider: true,
			securityAuditor: false,
			transactionBroadcastProvider: false,
			walletDeveloper: false,
		},
		crunchbase: { type: 'NO_CRUNCHBASE_URL' },
		farcaster: { type: 'NO_FARCASTER_PROFILE' },
		icon: 'NO_ICON',
		jurisdiction: { type: 'UNKNOWN' },
		linkedin: { type: 'NO_LINKEDIN_URL' },
		privacyPolicy,
		repoUrl: { type: 'NO_REPO' },
		twitter: { type: 'NO_TWITTER_URL' },
		url,
	}
}

export const bankrService = service(
	'bankrService',
	'Bankr API service',
	'https://bankr.bot',
	'https://bankr.bot/privacy',
)
export const ensLimoService = service(
	'ensLimoService',
	'ENS public content gateway',
	'https://eth.limo',
)
export const fastRelayService = service(
	'fastRelayService',
	'FastRelay privacy withdrawal service',
	'https://fastrelay.xyz',
)
export const fourbyteService = service(
	'fourbyteService',
	'Four Byte signature directory',
	'https://www.4byte.directory',
)
export const gnsGatewayService = service(
	'gnsGatewayService',
	'GNS public content gateway',
	'https://gwei.domains',
)
export const privacyAssociationService = service(
	'privacyAssociationService',
	'Privacy Pools association service',
	'https://api.0xbow.io',
)
export const reownService = service(
	'reownService',
	'WalletConnect relay service',
	'https://walletconnect.network',
	'https://walletconnect.network/privacy',
)
export const safeService = service(
	'safeService',
	'Safe service infrastructure',
	'https://safe.global',
	'https://safe.global/privacy',
)
export const sourcifyService = service(
	'sourcifyService',
	'Sourcify metadata service',
	'https://sourcify.dev',
)
export const web3GatewayService = service('web3GatewayService', 'w3eth.io', 'https://w3eth.io')

// Walletbeat accepts one default relayer. WalletChan chooses between these two by quote.
export const walletchanPrivacyRelayers = service(
	'walletchanPrivacyRelayers',
	'Fast Relay and Cloaked Relay',
	'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/chrome/privacy/deployment/mainnetManifest.ts#L50-L62',
)

export const walletchanConfiguredRpcProviders: Entity = {
	id: 'walletchanConfiguredRpcProviders',
	name: 'Configured RPC providers',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: true,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: true,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: false,
	},
	crunchbase: {
		type: 'NO_CRUNCHBASE_URL',
	},
	farcaster: {
		type: 'NO_FARCASTER_PROFILE',
	},
	icon: 'NO_ICON',
	jurisdiction: {
		type: 'UNKNOWN',
	},
	linkedin: {
		type: 'NO_LINKEDIN_URL',
	},
	privacyPolicy: {
		type: 'NO_PRIVACY_POLICY',
	},
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/apps/extension/src/constants/externalUrls.ts#L260-L286',
}
