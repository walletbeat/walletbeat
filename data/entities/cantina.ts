import type { CorporateEntity, SecurityAuditor } from '@/schema/entity'

export const cantina: CorporateEntity & SecurityAuditor = {
	id: 'cantina',
	name: 'Cantina',
	legalName: { name: 'Cantina Consulting', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: true,
		transactionBroadcastProvider: false,
		walletDeveloper: false,
	},
	crunchbase: { type: 'VERIFIED_NO_CRUNCHBASE_URL_EXISTS' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 200,
		width: 200,
	},
	jurisdiction: 'United States',
	linkedin: 'https://www.linkedin.com/company/cantinasecurity',
	privacyPolicy: 'https://cantina.xyz/privacy-policy',
	repoUrl: { type: 'NO_REPO' },
	twitter: 'https://x.com/cantinaxyz',
	url: 'https://cantina.xyz/',
}
