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
	crunchbase: 'https://www.crunchbase.com/organization/0xbow',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: 'United Nashville, Tennessee, United States',
	linkedin: 'https://www.linkedin.com/company/0xbow/',
	privacyPolicy: 'https://0xbow.io/privac-policy',
	repoUrl: 'https://github.com/0xbow-io',
	twitter: 'https://x.com/0xbowio',
	url: 'https://0xbow.io',
}
