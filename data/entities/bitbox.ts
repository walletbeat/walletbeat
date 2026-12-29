import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const bitbox: CorporateEntity & WalletDeveloper = {
	id: 'bitbox',
	name: 'BitBox/Shift Crypto',
	legalName: { name: 'Shift Crypto AG', soundsDifferent: false },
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
	icon: 'NO_ICON',
	jurisdiction: 'Switzerland',
	linkedin: 'https://www.linkedin.com/company/bitbox-swiss',
	privacyPolicy: 'https://bitbox.swiss/policies/privacy-policy/',
	repoUrl: 'https://github.com/BitBoxSwiss/bitbox02-firmware',
	twitter: { type: 'NO_TWITTER_URL' },
	url: 'https://bitbox.swiss/',
}
