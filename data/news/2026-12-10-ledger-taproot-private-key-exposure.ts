import {
	ImpactCategory,
	IncidentStatus,
	NewsType,
	Severity,
	type WalletSecurityNews,
} from '@/types/content/news'

export default {
	slug: 'ledger-taproot-private-key-exposure',
	type: NewsType.VULNERABILITY,
	ref: [
		{
			label:
				'Robert Clarke on X: Urgent security warning for Ledger users storing Bitcoin in a Taproot address',
			url: 'https://x.com/robertjfclarke/status/2131155113192329631',
		},
		{
			label: 'Bitcoin News on X: Ledger users warned of Taproot vulnerability',
			url: 'https://x.com/BitcoinNewsCom/status/2131174668509864042',
		},
	],
	impact: {
		category: ImpactCategory.PRIVATE_KEY_LEAK,
		fundsImpacted: true,
	},
	publishedAt: '2026-12-10',
	severity: Severity.HIGH,
	status: IncidentStatus.ONGOING,
	summary:
		'A security researcher reported that Ledger devices running firmware older than Ledger OS 2.6.0 can expose the private key of Bitcoin Taproot addresses under certain conditions. Several Taproot addresses were drained, while other addresses derived from the same seed phrase were left untouched, and the researcher states that seed phrases are not compromised. Ledger has received the technical details but has not publicly confirmed the issue; affected users are advised to update their firmware and Bitcoin app, then move Taproot funds to a fresh address or a fresh seed phrase.',
	title: 'Older Ledger Firmware May Expose Taproot Private Keys',
	updatedAt: '2026-12-11',
	wallets: ['ledger'],
} as const satisfies WalletSecurityNews
