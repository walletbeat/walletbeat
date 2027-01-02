import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const coinspace: CorporateEntity & WalletDeveloper = {
	id: 'coinspace',
	name: 'Coinspace',
	legalName: { name: 'Coinspace LLC', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: true,
	},
	crunchbase: 'https://www.crunchbase.com/organization/coinspace',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Georgia, United States',
	linkedin: 'https://www.linkedin.com/company/coin-space/',
	privacyPolicy: 'https://coin.space/privacy-policy/',
	repoUrl: 'https://github.com/CoinSpace',
	twitter: 'https://x.com/CoinAppWallet',
	url: 'https://coin.space/',
}
