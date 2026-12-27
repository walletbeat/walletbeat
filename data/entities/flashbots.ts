import type { CorporateEntity, TransactionBroadcastProvider } from '@/schema/entity'

export const flashbots: CorporateEntity & TransactionBroadcastProvider = {
	id: 'flashbots',
	name: 'Flashbots',
	legalName: { name: 'Flashbots Ltd.', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: false,
	},
	crunchbase: 'https://www.crunchbase.com/organization/flashbots',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: 'https://www.linkedin.com/company/flashbots',
	privacyPolicy: 'https://docs.flashbots.net/policies/privacy',
	repoUrl: 'https://github.com/flashbots',
	twitter: { type: 'NO_TWITTER_URL' },
	url: 'https://www.flashbots.net/',
}
