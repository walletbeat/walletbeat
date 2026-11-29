import type {
	ChainDataProvider,
	CorporateEntity,
	TransactionBroadcastProvider,
} from '@/schema/entity'

export const oneRpc: CorporateEntity & ChainDataProvider & TransactionBroadcastProvider = {
	id: 'oneRpc',
	name: '1RPC',
	legalName: { name: 'Automata Network', soundsDifferent: true },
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
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://www.ata.network/privacy',
	repoUrl: { type: 'NO_REPO' },
	twitter: 'https://x.com/1rpc_',
	url: 'https://www.1rpc.io',
}
