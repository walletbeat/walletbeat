import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const edgeEntity: CorporateEntity & WalletDeveloper = {
	id: 'edge',
	name: 'Edge',
	legalName: { name: 'Airbitz Inc.', soundsDifferent: true },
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
	crunchbase: 'https://www.crunchbase.com/organization/airbitz',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'San Diego, California, United States',
	linkedin: 'https://www.linkedin.com/company/edgeapp/',
	privacyPolicy: 'https://edge.app/terms-of-service-privacy-policy/?pg=pp',
	repoUrl: 'https://github.com/EdgeApp',
	twitter: 'https://x.com/EdgeWallet',
	url: 'https://edge.app/',
}
