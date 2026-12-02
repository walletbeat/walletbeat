import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const moreover4u2: CorporateEntity & WalletDeveloper = {
	id: 'moreover4u2',
	name: 'Moreover4u2',
	legalName: { name: 'Moreover4u2 Ltd', soundsDifferent: false },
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
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'London, United Kingdom',
	linkedin: 'https://www.linkedin.com/company/dokwallet',
	privacyPolicy: 'https://dokwallet.com/privacypolicy',
	repoUrl: 'https://github.com/KM-opensource-crypto-wallet',
	twitter: 'https://x.com/dokwallet',
	url: 'https://dokwallet.com',
}
