import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { HardwareWallet } from '@/data/hardware-wallets'
import { HardwareWalletManufactureType, WalletProfile } from '@/schema/features/profile'
import { Variant } from '@/schema/variants'

export const burnerWallet: HardwareWallet = {
	metadata: {
		id: 'burner',
		displayName: 'Burner',
		tableName: 'Burner',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		hardwareWalletManufactureType: HardwareWalletManufactureType.FACTORY_MADE,
		hardwareWalletModels: [
			{
				id: 'burner-ethereum',
				name: 'Burner Ethereum',
				isFlagship: true,
				url: 'https://www.burner.pro/ethereum',
			},
		],
		iconExtension: 'svg',
		lastUpdated: '2026-12-15',
		urls: {
			docs: ['https://help.burner.pro/'],
			socials: {
				farcaster: 'https://farcaster.xyz/useburner',
				telegram: 'https://t.me/useburner',
				x: 'https://x.com/useburner',
			},
			webapps: ['https://os.burner.pro/'],
			websites: ['https://www.burner.pro/'],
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
