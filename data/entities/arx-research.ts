import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const arxResearch: CorporateEntity & WalletDeveloper = {
	id: 'arx-research',
	name: 'Arx Research',
	legalName: { name: 'Arx Research, Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/arx-0980',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'png', height: 460, width: 460 },
	jurisdiction: 'Middletown, Delaware, United States',
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://www.burner.pro/privacy',
	repoUrl: 'https://github.com/arx-research',
	twitter: 'https://x.com/arxresearch',
	url: 'https://arx.org/',
}
