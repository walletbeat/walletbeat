import type { WalletDeveloper } from '@/schema/entity'

export const andrei0x309: WalletDeveloper = {
	id: 'andrei0x309',
	name: 'Andrei O.',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: false,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: true,
	},
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: 'https://farcaster.xyz/andrei0x309',
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://github.com/andrei0x309/clear-wallet/blob/main/PRIVACY_POLICY.md',
	repoUrl: 'https://github.com/andrei0x309',
	twitter: 'https://x.com/andrei0x309',
	url: 'https://flashsoft.eu/',
}
