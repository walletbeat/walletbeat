import {
	ImpactCategory,
	IncidentStatus,
	NewsType,
	Severity,
	type WalletSecurityNews,
} from '@/types/content/news'

export default {
	slug: 'trezor-skladon-data-breach',
	type: NewsType.DATA_BREACH,
	ref: [
		{
			label: 'Trezor blog: Data breach at Trezor shipping partner, Skladon',
			url: 'https://trezor.io/blog/news/data-breach-at-trezor-shipping-partner-skladon',
		},
		{
			label: 'Trezor on X: Data breach involving Skladon',
			url: 'https://x.com/Trezor/status/2122363569891135655',
		},
		{
			label: 'Trezor on X: Update on the Skladon data breach',
			url: 'https://x.com/Trezor/status/2132481170717774132',
		},
	],
	impact: {
		category: ImpactCategory.PRIVACY_LEAK,
		fundsImpacted: false,
	},
	publishedAt: '2026-11-16',
	severity: Severity.HIGH,
	status: IncidentStatus.ONGOING,
	summary:
		'Skladon, a shipping partner for Trezor, experienced a data breach on 7 November 2026 in which an attacker gained unauthorized access to Trezor order data. Trezor initially disclosed approximately 27,000 orders placed between 9 August and 7 November 2026, but a 2026-12-14 update revealed that Skladon leaked data for 114,133 more customers: 10,169 who ordered between 8 November and 4 December 2026, and 103,964 older orders, mostly from 2021, that Skladon had not anonymized. The exposed data includes full names, phone numbers, delivery addresses, email addresses, and order details. Trezor systems were not compromised and no wallet backups or passphrases were involved, but some customers have already reported scam calls, and affected customers face an elevated risk of phishing and physical-security threats.',
	title: 'Customer Data Exposed in Trezor Shipping Partner Skladon Breach',
	updatedAt: '2026-12-14',
	wallets: ['trezor'],
} as const satisfies WalletSecurityNews
