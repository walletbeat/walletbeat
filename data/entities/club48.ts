import type { Entity } from '@/schema/entity'

export const club48: Entity = {
	id: 'club48',
	name: '48 Club',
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
	privacyPolicy: 'https://web3.48.club/docs/privacy-policy',
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://48.club',
}
