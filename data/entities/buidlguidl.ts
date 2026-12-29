import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const buidlGuidl: CorporateEntity & WalletDeveloper = {
	id: 'buidlguidl',
	name: 'BuidlGuidl',
	legalName: { name: 'BuidlGuidl LLC', soundsDifferent: false },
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
	crunchbase: { type: 'VERIFIED_NO_CRUNCHBASE_URL_EXISTS' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 256,
		width: 256,
	},
	jurisdiction: 'United States',
	linkedin: 'https://www.linkedin.com/company/buidlguidl',
	privacyPolicy: { type: 'NO_PRIVACY_POLICY' },
	repoUrl: 'https://github.com/BuidlGuidl',
	twitter: 'https://x.com/buidlguidl',
	url: 'https://buidlguidl.com/',
}
