import type { CorporateEntity, OffchainDataProvider } from '@/schema/entity'

export const across: CorporateEntity & OffchainDataProvider = {
	id: 'across',
	name: 'Across Protocol',
	legalName: { name: 'Across Protocol', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: false,
	},
	crunchbase: 'https://www.crunchbase.com/organization/across-protocol',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: 'Chicago, Illinois, United States',
	linkedin: 'https://www.linkedin.com/company/across-protocol/',
	privacyPolicy: 'https://across.to/privacy-policy',
	repoUrl: 'https://github.com/across-protocol',
	twitter: 'https://x.com/AcrossProtocol',
	url: 'https://across.to/',
}
