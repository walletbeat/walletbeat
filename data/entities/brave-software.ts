import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const braveSoftware: CorporateEntity & WalletDeveloper = {
	id: 'brave-software',
	name: 'Brave Software',
	legalName: { name: 'Brave Software, Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/brave-software',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'United States',
	linkedin: 'https://www.linkedin.com/company/brave-software',
	privacyPolicy: 'https://brave.com/privacy/browser/',
	repoUrl: 'https://github.com/brave',
	twitter: 'https://x.com/brave',
	url: 'https://brave.com/',
}
