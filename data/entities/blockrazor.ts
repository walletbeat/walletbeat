import type {
	ChainDataProvider,
	CorporateEntity,
	TransactionBroadcastProvider,
} from '@/schema/entity'

export const blockrazor: CorporateEntity & ChainDataProvider & TransactionBroadcastProvider = {
	id: 'blockrazor',
	name: 'BlockRazor',
	legalName: { name: 'BlockRazor', soundsDifferent: false },
	type: {
		chainDataProvider: true,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: false,
	},
	crunchbase: 'https://www.crunchbase.com/organization/blockrazor',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: 'Hong Kong',
	linkedin: 'https://www.linkedin.com/company/blockrazor/',
	privacyPolicy: 'https://docs.blockrazor.io/statement/privacy-statement',
	repoUrl: 'https://github.com/BlockRazorinc',
	twitter: 'https://x.com/BlockRazor_Inc',
	url: 'https://blockrazor.io',
}
