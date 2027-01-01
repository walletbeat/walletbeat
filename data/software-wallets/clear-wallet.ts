import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, notSupportedWithRef } from '@/schema/features/support'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const clearWallet: SoftwareWallet = {
	metadata: {
		id: 'clear-wallet',
		displayName: 'Clear Wallet',
		tableName: 'Clear Wallet',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'png',
		lastUpdated: '2026-12-23',
		urls: {
			docs: ['https://clear-wallet.flashsoft.eu/docs/'],
			extensions: [
				'https://chromewebstore.google.com/detail/clear-evm-wallet-clw/djlahdpfkflehaepgohnnodmaajabdlg',
			],
			others: [
				{
					label: 'Firefox Add-ons',
					url: 'https://addons.mozilla.org/en-US/firefox/addon/clear-wallet-evm/',
				},
			],
			repositories: ['https://github.com/andrei0x309/clear-wallet'],
			websites: ['https://clear-wallet.flashsoft.eu/'],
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
			frameTransactions: notSupportedWithRef({ ref: refTodo }),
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
		licensing: {
			type: LicensingType.SINGLE_WALLET_REPO_AND_LICENSE,
			walletAppLicense: {
				ref: {
					explanation: 'The Clear Wallet repository is licensed under the MIT license.',
					label: 'Clear Wallet LICENSE file',
					url: 'https://github.com/andrei0x309/clear-wallet/blob/044db6666801da7d3a52fe60ef3965665e0372c5/LICENSE#not-line-specific',
				},
				license: FOSSLicense.MIT,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'The Clear Wallet docs say the wallet has no revenue model, is made by a single developer and accepts donations.',
					label: 'Clear Wallet docs: Introduction',
					url: 'https://clear-wallet.flashsoft.eu/docs/#no-ads',
				},
				{
					explanation:
						'The settings screen says that Clear Wallet has no fees and no revenue model, and links to a donation page.',
					label: 'Clear Wallet settings screen source',
					url: 'https://github.com/andrei0x309/clear-wallet/blob/044db6666801da7d3a52fe60ef3965665e0372c5/src/views/SettingsTab.vue#L237-L243',
				},
				{
					explanation: 'The developer accepts tips by card, PayPal, or crypto.',
					label: 'Tip page of the developer',
					url: 'https://blog.flashsoft.eu/tip-me',
				},
				{
					explanation:
						'Optimism Retro Funding results list Clear Wallet as not eligible, with a reward of 0 OP.',
					label: 'Optimism Retro Funding Season 8 results',
					url: 'https://github.com/ethereum-optimism/Retro-Funding/blob/24c3bad69a0d7a5714f03decaebf44c999b6598c/results/S8/M11/outputs/devtooling__results.json#L6933-L6938',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: true,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: null,
				transparentConvenienceFees: false,
				ventureCapital: false,
			},
		},
		multiAddress: null,
		privacy: {
			analytics: {
				crashReports: null,
				usage: null,
			},
			appIsolation: null,
			dataCollection: null,
			defaultL1Rpc: null,
			privacyPolicy: 'https://github.com/andrei0x309/clear-wallet/blob/main/PRIVACY_POLICY.md',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: notSupported,
			duressResistance: null,
			hardwareWalletSupport: null,
			keysHandling: null,
			lightClient: {
				ethereumL1: null,
			},
			passkeyVerification: null,
			postQuantumAccount: null,
			postQuantumRiskWarnings: null,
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
		[Variant.BROWSER]: true,
	},
}
