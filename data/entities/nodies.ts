import type {
	ChainDataProvider,
	CorporateEntity,
	TransactionBroadcastProvider,
} from '@/schema/entity'

export const nodies: CorporateEntity & ChainDataProvider & TransactionBroadcastProvider = {
	id: 'nodies',
	name: 'Nodies',
	legalName: { name: 'Nodies', soundsDifferent: false },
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
	linkedin: 'https://www.linkedin.com/company/nodies',
	privacyPolicy: 'https://www.nodies.app/privacy.txt',
	repoUrl: { type: 'NO_REPO' },
	twitter: 'https://x.com/nodies_infra',
	url: 'https://www.nodies.app',
}
