import type { CorporateEntity } from '@/schema/entity'

export const relayService: CorporateEntity = {
	id: 'relayService',
	name: 'Relay',
	legalName: { name: 'Uneven Labs, Inc.', soundsDifferent: true },
	type: {
		chainDataProvider: false,
		corporate: true,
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
	jurisdiction: 'Delaware, United States',
	linkedin: {
		type: 'NO_LINKEDIN_URL',
	},
	privacyPolicy: 'https://relay.link/privacy-policy',
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://relay.link',
}
