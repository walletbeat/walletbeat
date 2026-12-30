import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const thesis: CorporateEntity & WalletDeveloper = {
	id: 'thesis',
	name: 'Thesis',
	legalName: { name: 'Thesis, Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/thesis',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 256,
		width: 256,
	},
	jurisdiction: 'Delaware, United States',
	linkedin: 'https://www.linkedin.com/company/thesis-co/home/',
	privacyPolicy: 'https://thesis.co/privacy-policy',
	repoUrl: 'https://github.com/thesis',
	twitter: 'https://x.com/thesis_co',
	url: 'https://thesis.co/',
}
