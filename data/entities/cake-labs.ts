import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const cakeLabs: CorporateEntity & WalletDeveloper = {
	id: 'cake-labs',
	name: 'Cake Labs',
	legalName: { name: 'Cake Labs LLC', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/cake-wallet',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Saint Kitts and Nevis',
	linkedin: 'https://www.linkedin.com/company/cakewallet/home/',
	privacyPolicy: 'https://cakewallet.com/privacy/',
	repoUrl: 'https://github.com/cake-tech',
	twitter: 'https://x.com/cake',
	url: 'https://cakelabs.com/',
}
