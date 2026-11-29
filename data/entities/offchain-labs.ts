import type {
	ChainDataProvider,
	CorporateEntity,
	TransactionBroadcastProvider,
} from '@/schema/entity'

export const offchainLabs: CorporateEntity & ChainDataProvider & TransactionBroadcastProvider = {
	id: 'offchainLabs',
	name: 'Offchain Labs',
	legalName: { name: 'Offchain Labs, Inc.', soundsDifferent: false },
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
	linkedin: 'https://www.linkedin.com/company/offchain-labs-inc',
	privacyPolicy: 'https://www.offchain.io/privacy',
	repoUrl: 'https://github.com/OffchainLabs',
	twitter: 'https://x.com/Offchain',
	url: 'https://www.offchain.io/',
}
