import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const tangem: CorporateEntity & WalletDeveloper = {
	id: 'tangem',
	name: 'Tangem',
	legalName: { name: 'Tangem AG', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/tangem',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Zug, Switzerland',
	linkedin: 'https://www.linkedin.com/company/tangem',
	privacyPolicy: 'https://tangem.com/docs/en/privacy-policy.pdf',
	repoUrl: 'https://github.com/tangem',
	twitter: 'https://x.com/tangem',
	url: 'https://tangem.com/',
}
