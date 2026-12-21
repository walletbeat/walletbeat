import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const myEtherWallet: CorporateEntity & WalletDeveloper = {
	id: 'myetherwallet',
	name: 'MyEtherWallet',
	legalName: { name: 'MyEtherWallet Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/myetherwallet',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'United States',
	linkedin: 'https://www.linkedin.com/company/myetherwallet/',
	privacyPolicy: 'https://www.myetherwallet.com/privacy-policy',
	repoUrl: 'https://github.com/MyEtherWallet',
	twitter: 'https://x.com/myetherwallet',
	url: 'https://www.myetherwallet.com/',
}
