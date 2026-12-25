import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const cakeWallet: SoftwareWallet = {
	metadata: {
		id: 'cake-wallet',
		displayName: 'Cake Wallet',
		tableName: 'Cake Wallet',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-15',
		urls: {
			appstore: 'https://apps.apple.com/us/app/cake-wallet/id1334702542',
			docs: ['https://docs.cakewallet.com/'],
			playstore: 'https://play.google.com/store/apps/details?id=com.cakewallet.cake_wallet',
			repositories: ['https://github.com/cake-tech/cake_wallet'],
			socials: {
				discord: 'https://discord.gg/2vqYJdXG2H',
				facebook: 'https://www.facebook.com/cakewallet/',
				instagram: 'https://www.instagram.com/cakewallet/',
				linkedin: 'https://www.linkedin.com/company/cakewallet/home/',
				reddit: 'https://www.reddit.com/r/cakewallet/',
				telegram: 'https://t.me/cakewalletannouncements',
				x: 'https://x.com/cakewallet',
				youtube: 'https://www.youtube.com/@cakewalletapp',
			},
			websites: ['https://cakewallet.com/'],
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
			frameTransactions: null,
			postQuantumMigration: null,
		},
		integration: {
			browser: {
				ref: refTodo,
				'1193': null,
				'2700': null,
				'6963': null,
			},
		},
		licensing: null,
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
			postQuantumAccount: null,
			postQuantumRiskWarnings: null,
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
		[Variant.DESKTOP]: true,
	},
}
