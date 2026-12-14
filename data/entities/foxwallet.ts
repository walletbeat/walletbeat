import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const foxWalletEntity: CorporateEntity & WalletDeveloper = {
	id: 'foxwallet',
	name: 'FoxWallet',
	legalName: { name: 'BlockHill Tech Limited', soundsDifferent: true },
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
	crunchbase: 'https://www.crunchbase.com/organization/foxwallet',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://hc.foxwallet.com/privacy-policy',
	repoUrl: 'https://github.com/foxwallet',
	twitter: 'https://x.com/FoxWallet',
	url: 'https://foxwallet.com/',
}
