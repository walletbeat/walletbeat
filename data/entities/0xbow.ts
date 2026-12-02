import type { CorporateEntity, TransactionBroadcastProvider } from '@/schema/entity'

export const zeroXBow: CorporateEntity & TransactionBroadcastProvider = {
	id: '0xbow',
	name: '0xbow',
	legalName: { name: '0xbow Limited', soundsDifferent: false },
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
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: 'United States',
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://0xbow.io/privac-policy',
	repoUrl: 'https://github.com/0xbow-io',
	twitter: 'https://x.com/0xbowio',
	url: 'https://0xbow.io',
}
