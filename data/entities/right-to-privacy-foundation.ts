import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const rightToPrivacyFoundation: CorporateEntity & WalletDeveloper = {
	id: 'right-to-privacy-foundation',
	name: 'Right to Privacy Foundation',
	legalName: { name: 'Right to Privacy Foundation', soundsDifferent: false },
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
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: { type: 'VERIFIED_NO_LINKEDIN_URL_EXISTS' },
	privacyPolicy: 'https://railway.xyz/privacy-policy',
	repoUrl: 'https://github.com/Railway-Wallet',
	twitter: 'https://x.com/Railway_xyz',
	url: 'https://www.railway.xyz/',
}
