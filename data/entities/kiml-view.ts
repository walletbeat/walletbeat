import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const kimlView: CorporateEntity & WalletDeveloper = {
	id: 'kimlView',
	name: 'KIML View',
	legalName: { name: 'KIML View Ltd', soundsDifferent: false },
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
	jurisdiction: 'Road Town, British Virgin Islands',
	linkedin: 'https://www.linkedin.com/company/kimlwallet',
	privacyPolicy: 'https://kimlwallet.com/privacy-policy',
	repoUrl: 'https://github.com/KM-opensource-crypto-wallet',
	twitter: 'https://x.com/KIMLWallet',
	url: 'https://kimlwallet.com',
}
