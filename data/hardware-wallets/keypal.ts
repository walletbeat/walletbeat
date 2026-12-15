import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { HardwareWallet } from '@/data/hardware-wallets'
import { HardwareWalletManufactureType, WalletProfile } from '@/schema/features/profile'
import { Variant } from '@/schema/variants'

export const keypalWallet: HardwareWallet = {
	metadata: {
		id: 'keypal',
		displayName: 'KeyPal',
		tableName: 'KeyPal',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		hardwareWalletManufactureType: HardwareWalletManufactureType.FACTORY_MADE,
		hardwareWalletModels: [
			{
				id: 'keypal-2',
				name: 'KeyPal 2',
				isFlagship: true,
				url: 'https://keypal.gitbook.io/en/user-manual/keypal-2',
			},
		],
		iconExtension: 'png',
		lastUpdated: '2026-12-15',
		urls: {
			docs: ['https://keypal.gitbook.io/en'],
			socials: {
				telegram: 'https://t.me/KeyPal_Official',
				x: 'https://x.com/KeyPalWallet',
				youtube: 'https://www.youtube.com/@KeyPalWallet',
			},
			websites: ['https://www.keypal.pro/'],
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
