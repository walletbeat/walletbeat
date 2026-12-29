import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const firefly: CorporateEntity & WalletDeveloper = {
	id: 'firefly',
	name: 'Firefly',
	legalName: { name: 'Firefly', soundsDifferent: false },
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
	crunchbase: { type: 'VERIFIED_NO_CRUNCHBASE_URL_EXISTS' },
	farcaster: 'https://warpcast.com/firefly',
	icon: {
		extension: 'jpg',
		height: 400,
		width: 400,
	},
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: { type: 'VERIFIED_NO_LINKEDIN_URL_EXISTS' },
	privacyPolicy: { type: 'NO_PRIVACY_POLICY' },
	repoUrl: 'https://github.com/firefly',
	twitter: 'https://x.com/FireflyPocket',
	url: 'https://firefly.city/',
}
