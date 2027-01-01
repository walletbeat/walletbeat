import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupportedWithRef } from '@/schema/features/support'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const taho: SoftwareWallet = {
	metadata: {
		id: 'taho',
		displayName: 'Taho',
		tableName: 'Taho',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-22',
		urls: {
			docs: ['https://tahowallet.notion.site/Taho-Knowledge-Base-4d95ed5439c64d6db3d3d27abf1fdae5'],
			extensions: [
				'https://chromewebstore.google.com/detail/taho/eajafomhmkipbjmfmhebemolkcicgfmd',
			],
			repositories: ['https://github.com/tahowallet/extension'],
			socials: {
				discord: 'https://discord.com/invite/f5G36jeKb2',
				x: 'https://x.com/taho_xyz',
			},
			websites: ['https://taho.xyz'],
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
				ref: [
					{
						explanation:
							'The Taho extension repository includes a complete copy of the GNU General Public License version 3.',
						label: 'Taho extension license',
						url: 'https://github.com/tahowallet/extension/blob/3eda426859abab8914ea75d68a0bd24d9cc17753/LICENSE#not-line-specific',
					},
					{
						explanation:
							'Taho is licensed under the GNU General Public License, either version 3 or any later version.',
						label: 'Taho extension license notice',
						url: 'https://github.com/tahowallet/extension/blob/3eda426859abab8914ea75d68a0bd24d9cc17753/LICENSE.txt#not-line-specific',
					},
					{
						explanation:
							'Taho grants authorized entities an additional permission to distribute the wallet through application stores. The source code must remain available under the GNU General Public License.',
						label: 'Taho extension additional license terms',
						url: 'https://github.com/tahowallet/extension/blob/3eda426859abab8914ea75d68a0bd24d9cc17753/LICENSE-additional-terms.txt#not-line-specific',
					},
				],
				license: FOSSLicense.GPL_3_0,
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
	},
}
