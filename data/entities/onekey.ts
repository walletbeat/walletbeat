import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const oneKey: CorporateEntity & WalletDeveloper = {
	id: 'onekey',
	name: 'OneKey',
	legalName: { name: 'ONEKEY LIMITED', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/onekey-4263',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Hong Kong',
	linkedin: 'https://www.linkedin.com/company/onekeyhq',
	privacyPolicy: 'https://help.onekey.so/en/articles/11461298',
	repoUrl: 'https://github.com/OneKeyHQ',
	twitter: 'https://x.com/OneKeyHQ',
	url: 'https://onekey.so/',
}
