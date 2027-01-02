import type { ChainDataProvider, OffchainDataProvider } from '@/schema/entity'

/** JiffyLabs */
export const jiffylabs: ChainDataProvider & OffchainDataProvider = {
	id: 'jiffylabs',
	name: 'Jiffy Labs',
	legalName: { name: 'Jiffy Labs', soundsDifferent: false },
	type: {
		chainDataProvider: true,
		corporate: true,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: false,
	},
	crunchbase: { type: 'VERIFIED_NO_CRUNCHBASE_URL_EXISTS' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 400,
		width: 400,
	},
	jurisdiction: 'UNKNOWN',
	linkedin: 'https://www.linkedin.com/company/jiffylabs/',
	privacyPolicy: { type: 'NO_PRIVACY_POLICY' },
	repoUrl: 'https://github.com/jiffy-labs/',
	twitter: 'https://x.com/JiffyScan',
	url: 'https://jiffyscan.xyz/',
}
