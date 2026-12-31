import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const coin98Entity: CorporateEntity & WalletDeveloper = {
	id: 'coin98',
	name: 'Coin98',
	legalName: { name: 'Coin98 Wallet Ltd.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/coin98-finance',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'British Virgin Islands', // https://docs.coin98.com/legal/coin98-super-wallet/privacy-policy
	linkedin: 'https://www.linkedin.com/company/coin98-finance/',
	privacyPolicy: 'https://docs.coin98.com/legal/coin98-super-wallet/privacy-policy',
	repoUrl: 'https://github.com/coin98',
	twitter: 'https://x.com/coin98_wallet',
	url: 'https://coin98.com/',
}
