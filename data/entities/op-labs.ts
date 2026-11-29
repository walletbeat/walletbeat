import type {
	ChainDataProvider,
	CorporateEntity,
	TransactionBroadcastProvider,
} from '@/schema/entity'

export const opLabs: CorporateEntity & ChainDataProvider & TransactionBroadcastProvider = {
	id: 'opLabs',
	name: 'OP Labs',
	legalName: { name: 'OP Labs PBC', soundsDifferent: false },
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
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: 'https://www.linkedin.com/company/oplabs',
	privacyPolicy: 'https://www.oplabs.co/privacy-policy',
	repoUrl: 'https://github.com/ethereum-optimism',
	twitter: 'https://x.com/oplabspbc',
	url: 'https://www.oplabs.co',
}
