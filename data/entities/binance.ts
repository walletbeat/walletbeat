import type { CorporateEntity, Exchange, WalletDeveloper } from '@/schema/entity'

export const binance: CorporateEntity & Exchange & WalletDeveloper = {
	id: 'binance',
	name: 'Binance',
	legalName: { name: 'Binance Holdings Ltd', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: true,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: true,
	},
	crunchbase: 'https://www.crunchbase.com/organization/binance',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'svg',
	},
	jurisdiction: 'Malta',
	linkedin: 'https://www.linkedin.com/company/binance',
	privacyPolicy: 'https://www.binance.com/en/about-legal/privacy-portal',
	repoUrl: 'https://github.com/binance',
	twitter: 'https://x.com/binance',
	url: 'https://binance.com/',
}
