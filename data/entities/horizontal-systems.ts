import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const horizontalSystems: CorporateEntity & WalletDeveloper = {
	id: 'horizontal-systems',
	name: 'Horizontal Systems',
	legalName: { name: 'Horizontal Systems Limited', soundsDifferent: false },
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
	jurisdiction: 'Hong Kong',
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://unstoppable.money/privacy-policy',
	repoUrl: 'https://github.com/horizontalsystems',
	twitter: 'https://x.com/unstoppablebyhs',
	url: 'https://horizontalsystems.io/',
}
