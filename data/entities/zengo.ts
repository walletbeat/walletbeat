import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const zengoEntity: CorporateEntity & WalletDeveloper = {
	id: 'zengo',
	name: 'Zengo',
	legalName: { name: 'ZenGo Ltd.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/zengo',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 256,
		width: 256,
	},
	jurisdiction: 'Israel',
	linkedin: 'https://www.linkedin.com/company/zengo',
	privacyPolicy: 'https://zengo.com/privacy-policy/',
	repoUrl: 'https://github.com/ZenGo-X',
	twitter: 'https://x.com/zengo',
	url: 'https://zengo.com/',
}
