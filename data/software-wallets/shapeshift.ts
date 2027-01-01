import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupportedWithRef } from '@/schema/features/support'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const shapeshift: SoftwareWallet = {
	metadata: {
		id: 'shapeshift',
		displayName: 'ShapeShift',
		tableName: 'ShapeShift',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-22',
		urls: {
			appstore: 'https://apps.apple.com/us/app/shapeshift-crypto-platform/id996569075',
			docs: ['https://shapeshift.com/faq'],
			playstore: 'https://play.google.com/store/apps/details?id=com.shapeshift.droid_shapeshift',
			repositories: [
				'https://github.com/shapeshift/web',
				'https://github.com/shapeshift/mobile-app',
			],
			socials: {
				discord: 'https://discord.gg/XT464CmK8Q',
				farcaster: 'https://farcaster.xyz/shapeshift',
				x: 'https://x.com/shapeshift',
			},
			webapps: ['https://app.shapeshift.com/'],
			websites: ['https://shapeshift.com/'],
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
				[Variant.BROWSER]: {
					ref: [
						{
							explanation: "ShapeShift's web app is licensed under the MIT license.",
							label: 'ShapeShift web app license',
							url: 'https://github.com/shapeshift/web/blob/1c0c2da5f0b1837ff82a683ee67e7c1c78401db1/LICENSE.md#not-line-specific',
						},
					],
					license: FOSSLicense.MIT,
				},
				[Variant.MOBILE]: {
					ref: [
						{
							explanation: "ShapeShift's mobile app is licensed under the MIT license.",
							label: 'ShapeShift mobile app license',
							url: 'https://github.com/shapeshift/mobile-app/blob/fa1414d2bcddd3342a282a4deff5180db001af92/LICENSE#not-line-specific',
						},
					],
					license: FOSSLicense.MIT,
				},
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
			defaultL1Rpc: null,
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
		[Variant.MOBILE]: true,
	},
}
