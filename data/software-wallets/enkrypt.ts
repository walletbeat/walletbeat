import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const enkrypt: SoftwareWallet = {
	metadata: {
		id: 'enkrypt',
		displayName: 'Enkrypt',
		tableName: 'Enkrypt',
		coinspectId: 'enkrypt',
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-15',
		urls: {
			docs: ['https://myetherwallet.gitbook.io/enkrypt-documentation'],
			extensions: [
				'https://chromewebstore.google.com/detail/enkrypt-eth-btc-and-solan/kkpllkodjeloidieedojogacfhpaihoh',
			],
			others: [
				{
					label: 'Firefox add-on',
					url: 'https://addons.mozilla.org/en-US/firefox/addon/enkrypt/',
				},
				{
					label: 'Edge add-on',
					url: 'https://microsoftedge.microsoft.com/addons/detail/gfenajajnjjmmdojhdjmnngomkhlnfjl',
				},
				{
					label: 'Opera add-on',
					url: 'https://addons.opera.com/en/extensions/details/enkrypt/',
				},
				{
					label: 'Safari extension',
					url: 'https://apps.apple.com/us/app/enkrypt-eth-btc-sol-wallet/id1640164309',
				},
			],
			repositories: ['https://github.com/enkryptcom/enKrypt'],
			socials: {
				discord: 'https://discord.gg/Gz8vBneyKe',
				facebook: 'https://www.facebook.com/MyEtherWallet/',
				instagram: 'https://www.instagram.com/myetherwallet/',
				reddit: 'https://www.reddit.com/r/MyEtherWallet/',
				x: 'https://x.com/enkrypt',
			},
			websites: ['https://www.enkrypt.com/'],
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
		[Variant.BROWSER]: true,
	},
}
