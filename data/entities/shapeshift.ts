import type {
	ChainDataProvider,
	TransactionBroadcastProvider,
	WalletDeveloper,
} from '@/schema/entity'

export const shapeshiftDao: ChainDataProvider & TransactionBroadcastProvider & WalletDeveloper = {
	id: 'shapeshift',
	name: 'ShapeShift DAO',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: true,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: true, // https://github.com/shapeshift/unchained
		walletDeveloper: true,
	},
	crunchbase: 'https://www.crunchbase.com/organization/shapeshift',
	farcaster: 'https://farcaster.xyz/shapeshift',
	icon: { extension: 'svg' },
	jurisdiction: { type: 'GLOBAL' },
	linkedin: { type: 'VERIFIED_NO_LINKEDIN_URL_EXISTS' },
	privacyPolicy: 'https://shapeshift.com/privacy-policy',
	repoUrl: 'https://github.com/shapeshift',
	twitter: 'https://x.com/shapeshift',
	url: 'https://shapeshift.com/',
}
