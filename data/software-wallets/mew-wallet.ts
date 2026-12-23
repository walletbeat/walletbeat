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
		lastUpdated: '2026-12-22',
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
						explanation: 'The ethereum.org listing shows that MEW wallet is not open source.',
						label: 'MEW wallet on ethereum.org',
						url: 'https://ethereum.org/wallets/find-wallet/mew-wallet/',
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
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: {
					explanation:
						'The program covers the MEW wallet iOS and Android apps and the MyEtherWallet web app. It pays from $350 to $3,000 depending on severity.',
					label: 'MEW wallet bug bounty program page',
					url: 'https://hackenproof.com/programs/myetherwallet',
				},
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: 'FULL_SCOPE',
				dateStarted: '2023-06-21',
				disclosure: notSupported,
				legalProtections: supported({
					type: LegalProtectionType.SAFE_HARBOR,
					ref: {
						explanation:
							'The Safe Harbor section says MyEtherWallet will not initiate legal action over activities that follow the policy.',
						label: 'Safe Harbor section of the MEW wallet bug bounty program',
						url: 'https://hackenproof.com/programs/myetherwallet',
					},
				}),
				platform: BugBountyPlatform.HACKEN_PROOF,
				rewards: supported({
					currency: 'USD',
					maximum: 3000,
					minimum: 350,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: null,
			hardwareWalletSupport: null,
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			passkeyVerification: null,
			publicSecurityAudits: [],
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
