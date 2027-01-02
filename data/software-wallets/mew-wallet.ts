import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { LicensingType, SourceNotAvailableLicense } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const mewWallet: SoftwareWallet = {
	metadata: {
		id: 'mew-wallet',
		displayName: 'MEW Wallet',
		tableName: 'MEW',
		coinspectId: 'mew-wallet',
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-29',
		urls: {
			appstore: 'https://apps.apple.com/us/app/mew-wallet-trade-invest/id1464614025',
			docs: ['https://help.myetherwallet.com/en/collections/3868766-mew-mobile-app'],
			playstore: 'https://play.google.com/store/apps/details?id=com.myetherwallet.mewwallet',
			socials: {
				instagram: 'https://www.instagram.com/myetherwallet/',
				linkedin: 'https://www.linkedin.com/company/myetherwallet/',
				reddit: 'https://www.reddit.com/r/MyEtherWallet/',
				telegram: 'https://t.me/myetherwallet',
				x: 'https://x.com/myetherwallet',
				youtube: 'https://www.youtube.com/@MyEtherWallet',
			},
			websites: ['https://www.mewwallet.com/'],
		},
	},
	features: {
		accountSupport: null,
		addressResolution: {
			ref: refTodo,
			chainSpecificAddressing: {
				erc7828: null,
				erc7831: null,
			},
			nonChainSpecificEnsResolution: null,
		},
		chainAbstraction: null,
		chainConfigurability: null,
		ecosystem: {
			delegation: null,
		},
		integration: {
			browser: {
				ref: refTodo,
				'1193': null,
				'2700': null,
				'6963': null,
			},
		},
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: [
					{
						explanation:
							'The MEW wallet GitHub organization publishes libraries, but not the source code of the wallet app. Some of the repositories use the MIT license, and most have no license file.',
						label: 'MEW wallet GitHub organization',
						url: 'https://github.com/mewwallet',
					},
				],
				license: SourceNotAvailableLicense.PROPRIETARY,
			},
		},
		monetization: null,
		multiAddress: null,
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			appIsolation: null,
			dataCollection: null,
			privacyPolicy: null,
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: null,
			duressResistance: null,
			hardwareWalletSupport: null,
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			passkeyVerification: null,
			publicSecurityAudits: null,
			scamAlerts: null,
			securityBestPractices: null,
			transactionLegibility: null,
		},
		selfSovereignty: {
			permissionsManagement: null,
			transactionSubmission: {
				l1: {
					ref: refTodo,
					selfBroadcastViaDirectGossip: null,
					selfBroadcastViaSelfHostedNode: null,
				},
				l2: {
					[TransactionSubmissionL2Type.arbitrum]: null,
					[TransactionSubmissionL2Type.opStack]: null,
					ref: refTodo,
				},
			},
		},
		transparency: {
			operationFees: null,
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: null,
				dependencyAgeGate: null,
				dependencyLocking: null,
				dependencySandboxing: null,
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: null,
				hermeticBuilds: null,
				repositoryChangeControls: null,
				reproducibleBuilds: null,
			},
		},
		walletCall: null,
	},
	variants: {
		[Variant.MOBILE]: true,
	},
}
