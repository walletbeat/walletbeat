import type { Entity } from '@/schema/entity'

export const coingeckoService: Entity = {
	id: 'coingeckoService',
	name: 'CoinGecko',
	legalName: {
		name: 'Gecko Labs Pte. Ltd.',
		soundsDifferent: true,
	},
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: true,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: false,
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
	privacyPolicy: 'https://www.coingecko.com/en/privacy',
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://www.coingecko.com',
}
