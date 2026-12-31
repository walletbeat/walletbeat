import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const citromMedia: CorporateEntity & WalletDeveloper = {
	id: 'citromMedia',
	name: 'Citrom Media',
	legalName: { name: 'Citrom Media Ltd.', soundsDifferent: false },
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
	icon: 'NO_ICON',
	jurisdiction: 'Romania',
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy: 'https://biowallet.metaspace.bio/privacy.html',
	repoUrl: 'https://github.com/LemonScripter',
	twitter: 'https://x.com/MetaSpaceBio',
	url: 'https://lemonscript.info/',
}
