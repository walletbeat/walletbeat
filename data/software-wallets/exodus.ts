import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupportedWithRef } from '@/schema/features/support'
import {
	FOSSLicense,
	LicensingType,
	SourceNotAvailableLicense,
} from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const exodus: SoftwareWallet = {
	metadata: {
		id: 'exodus',
		displayName: 'Exodus',
		tableName: 'Exodus',
		coinspectId: 'exodus',
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-22',
		urls: {
			appstore: 'https://apps.apple.com/us/app/exodus-crypto-payments/id1414384820',
			docs: ['https://www.exodus.com/support/en'],
			playstore: 'https://play.google.com/store/apps/details?id=exodusmovement.exodus',
			socials: {
				facebook: 'https://www.facebook.com/exodus.io',
				instagram: 'https://www.instagram.com/exodus',
				linkedin: 'https://www.linkedin.com/company/exodus-io/home/',
				reddit: 'https://www.reddit.com/r/ExodusWallet',
				x: 'https://x.com/exodus',
				youtube: 'https://www.youtube.com/c/exodus',
			},
			websites: ['https://www.exodus.com/'],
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
			type: LicensingType.SEPARATE_CORE_CODE_LICENSE_VS_WALLET_CODE_LICENSE,
			coreLicense: {
				ref: [
					{
						explanation:
							'The Exodus keychain library, which handles private keys, is licensed under the MIT license.',
						label: 'Exodus keychain license',
						url: 'https://github.com/ExodusOSS/hydra/blob/ed2c2974955eb5c3ec015a9419720dd9c2528148/features/keychain/LICENSE#not-line-specific',
					},
					{
						explanation: 'The Exodus transaction signer library is licensed under the MIT license.',
						label: 'Exodus transaction signer license',
						url: 'https://github.com/ExodusOSS/hydra/blob/ed2c2974955eb5c3ec015a9419720dd9c2528148/features/tx-signer/LICENSE#not-line-specific',
					},
					{
						explanation:
							'Exodus states that the libraries in its public Hydra repository are used in Exodus applications.',
						label: 'Exodus Hydra documentation',
						url: 'https://docs.exodus.com/open-source/hydra',
					},
					{
						explanation: 'Exodus describes its public SDK as the one that powers Exodus itself.',
						label: 'Exodus open source profile',
						url: 'https://github.com/ExodusOSS/.github/blob/a211b88ba4b14b072733e1edfa452a79ceaca14f/profile/README.md?plain=1#L5',
					},
				],
				license: FOSSLicense.MIT,
			},
			walletAppLicense: {
				ref: [
					{
						explanation:
							'Exodus publishes some of its code, but states that some components of Exodus are not open source.',
						label: 'Exodus support article on open source',
						url: 'https://www.exodus.com/support/en/articles/8598678-is-exodus-open-source',
					},
					{
						explanation:
							'Exodus describes the Exodus Platform, which includes its desktop and mobile apps, as proprietary software.',
						label: 'Exodus 2025 annual report',
						url: 'https://investors.exodus.com/investors/sec-filings/all-sec-filings/content/0001821534-26-000009/0001821534-26-000009.pdf',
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
		[Variant.DESKTOP]: true,
		[Variant.MOBILE]: true,
	},
}
