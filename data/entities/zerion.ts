import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const zerionEntity: CorporateEntity & WalletDeveloper = {
	id: 'zerion',
	name: 'Zerion',
	legalName: { name: 'Zerion, Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/zerion',
	farcaster: 'https://farcaster.xyz/zerion.eth',
	icon: { extension: 'svg' },
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: 'https://www.linkedin.com/company/zeriontech/',
	privacyPolicy: 'https://zerion.io/privacy-policy',
	repoUrl: 'https://github.com/zeriontech',
	twitter: 'https://x.com/zerion',
	url: 'https://zerion.io',
}
