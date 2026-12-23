import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const tokenPocket: CorporateEntity & WalletDeveloper = {
	id: 'tokenpocket',
	name: 'TokenPocket',
	legalName: { name: 'TP Global Ltd.', soundsDifferent: true },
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
	crunchbase: 'https://www.crunchbase.com/organization/tokenpocket',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Cayman Islands', // https://help.tokenpocket.pro/en/contact-us/judicial-assistance-policy
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://www.tokenpocket.pro/privacy-en/index.html',
	repoUrl: 'https://github.com/TP-Lab',
	twitter: 'https://x.com/TokenPocket_TP',
	url: 'https://www.tokenpocket.pro/',
}
