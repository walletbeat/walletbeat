import type { Entity } from '@/schema/entity'

export const relayService: Entity = {
	id: 'relayService',
	name: 'Relay',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: false,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: true,
		offchainDataProvider: true,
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
	url: 'https://relay.link',
}
