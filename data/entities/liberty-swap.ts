import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const libertySwap: CorporateEntity & WalletDeveloper = {
	id: 'liberty-swap',
	name: 'LibertySwap',
	legalName: { name: 'Liberty Apps LLC', soundsDifferent: true },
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
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: {
		extension: 'png',
		height: 192,
		width: 192,
	},
	jurisdiction: 'Saint Vincent and the Grenadines',
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://docs.libertyswap.finance/zkx-wallet-coming-soon/privacy-policy',
	repoUrl: 'https://github.com/LibertySwap-Finance',
	twitter: 'https://x.com/LibertySwapFi',
	url: 'https://libertyswap.finance/',
}
