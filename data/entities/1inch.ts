import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const oneInchEntity: CorporateEntity & WalletDeveloper = {
	id: '1inch',
	name: '1inch',
	legalName: { name: 'Degensoft Ltd.', soundsDifferent: true },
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
	crunchbase: 'https://www.crunchbase.com/organization/1inch-limited',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'British Virgin Islands',
	linkedin: 'https://www.linkedin.com/company/1inchcom/home/',
	privacyPolicy: 'https://configs.1inch.io/frontend/legal/1inch_com_privacy_policy.pdf',
	repoUrl: 'https://github.com/1inch',
	twitter: 'https://x.com/1inch',
	url: 'https://1inch.com/',
}
