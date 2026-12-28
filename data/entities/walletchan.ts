import type { WalletDeveloper } from '@/schema/entity'

export const walletchanEntity: WalletDeveloper = {
	id: 'walletchan',
	name: 'WalletChan',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: false,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: true,
	},
	crunchbase: { type: 'VERIFIED_NO_CRUNCHBASE_URL_EXISTS' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: 'https://www.linkedin.com/in/apoorvlathey/',
	privacyPolicy:
		'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/PRIVACY_POLICY.md#L36-L76',
	repoUrl: 'https://github.com/walletchan/walletchan',
	twitter: 'https://x.com/walletchan_',
	url: 'https://walletchan.com',
}
