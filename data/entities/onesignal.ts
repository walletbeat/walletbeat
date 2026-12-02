import type { CorporateEntity, OffchainDataProvider } from '@/schema/entity'

export const oneSignal: CorporateEntity & OffchainDataProvider = {
	id: 'onesignal',
	name: 'OneSignal',
	legalName: { name: 'OneSignal, Inc.', soundsDifferent: false },
	type: {
		chainDataProvider: false,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: false,
	},
	crunchbase: 'https://www.crunchbase.com/organization/one-signal',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: 'San Mateo, California, United States',
	linkedin: 'https://www.linkedin.com/company/onesignal',
	privacyPolicy: 'https://onesignal.com/privacy_policy',
	repoUrl: 'https://github.com/OneSignal',
	twitter: 'https://x.com/OneSignal',
	url: 'https://onesignal.com/',
}
