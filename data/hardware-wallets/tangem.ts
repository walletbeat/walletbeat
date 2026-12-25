import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { HardwareWallet } from '@/data/hardware-wallets'
import { HardwareWalletManufactureType, WalletProfile } from '@/schema/features/profile'
import { Variant } from '@/schema/variants'

export const tangemWallet: HardwareWallet = {
	metadata: {
		id: 'tangem',
		displayName: 'Tangem Wallet',
		tableName: 'Tangem',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		hardwareWalletManufactureType: HardwareWalletManufactureType.FACTORY_MADE,
		hardwareWalletModels: [
			{
				id: 'tangem-wallet',
				name: 'Tangem Wallet',
				isFlagship: true,
				url: 'https://tangem.com/en/',
			},
			{
				id: 'tangem-ring',
				name: 'Tangem Ring',
				isFlagship: false,
				url: 'https://tangem.com/en/ring/',
			},
		],
		iconExtension: 'svg',
		lastUpdated: '2026-12-23',
		urls: {
			docs: ['https://tangem.com/en/help-center/'],
			repositories: [
				'https://github.com/tangem/tangem-app-android',
				'https://github.com/tangem/tangem-app-ios',
			],
			socials: {
				discord: 'https://discord.com/invite/sFGdnMtsnG',
				facebook: 'https://www.facebook.com/tangemwallet',
				instagram: 'https://www.instagram.com/tangemwallet',
				linkedin: 'https://www.linkedin.com/company/tangem',
				reddit: 'https://www.reddit.com/r/Tangem/',
				telegram: 'https://t.me/+GD8JTzWMYMZmNWRi',
				tiktok: 'https://www.tiktok.com/@tangemwallet',
				x: 'https://x.com/tangem',
			},
			websites: ['https://tangem.com/'],
		},
	},
	features: {
		accountSupport: null,
		appConnectionSupport: null,
		licensing: null,
		monetization: null,
		multiAddress: null,
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			dataCollection: null,
			hardwarePrivacy: null,
			privacyPolicy: null,
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: null,
			duressResistance: null,
			firmware: null,
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			publicSecurityAudits: null,
			secureElement: null,
			securityBestPractices: null,
			supplyChainDIY: null,
			supplyChainFactory: null,
			transactionLegibility: null,
			userSafety: null,
		},
		selfSovereignty: {
			interoperability: null,
		},
		transparency: {
			maintenance: null,
			operationFees: null,
			releaseTransparency: {
				artifactSigning: null,
				dependencyLocking: null,
				dependencySandboxing: null,
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: null,
				hermeticBuilds: null,
				repositoryChangeControls: null,
				reproducibleBuilds: null,
			},
			reputation: null,
		},
	},
	variants: {
		[Variant.HARDWARE]: true,
	},
}
