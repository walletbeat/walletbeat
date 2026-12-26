import type { CorporateEntity, WalletDeveloper } from '@/schema/entity'

export const exodusEntity: CorporateEntity & WalletDeveloper = {
	id: 'exodus',
	name: 'Exodus',
	legalName: { name: 'Exodus Movement, Inc.', soundsDifferent: false },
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
	crunchbase: 'https://www.crunchbase.com/organization/exodus-052e',
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: { extension: 'svg' },
	jurisdiction: 'Texas, United States', // https://www.exodus.com/investors/sec-filings/all-sec-filings/content/0001193125-25-314369/exod-20251208.htm
	linkedin: 'https://www.linkedin.com/company/exodus-io',
	privacyPolicy: 'https://www.exodus.com/privacy',
	repoUrl: 'https://github.com/ExodusMovement',
	twitter: 'https://x.com/exodus',
	url: 'https://www.exodus.com/',
}
