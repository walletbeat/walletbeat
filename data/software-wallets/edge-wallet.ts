import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupportedWithRef } from '@/schema/features/support'
import {
	FOSSLicense,
	LicensingType,
	SourceAvailableNonFOSSLicense,
} from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

export const edgeWallet: SoftwareWallet = {
	metadata: {
		id: 'edge-wallet',
		displayName: 'Edge Wallet',
		tableName: 'Edge',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-23',
		urls: {
			appstore: 'https://apps.apple.com/us/app/edge-crypto-bitcoin-wallet/id1344400091',
			docs: ['https://support.edge.app/en/'],
			playstore: 'https://play.google.com/store/apps/details?id=co.edgesecure.app',
			repositories: ['https://github.com/EdgeApp/edge-react-gui'],
			socials: {
				discord: 'https://discord.com/invite/hntBJXpu9e',
				linkedin: 'https://www.linkedin.com/company/edgeapp/',
				x: 'https://x.com/EdgeWallet',
				youtube: 'https://www.youtube.com/c/Edgewallet',
			},
			websites: ['https://edge.app/'],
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
							'The Edge core library uses a custom license. Redistribution or use of modified source code requires written permission from Airbitz Inc.',
						label: 'Edge core library license',
						url: 'https://github.com/EdgeApp/edge-core-js/blob/c79340bde160948da79f196ee4450cb1746a6fe3/LICENSE#not-line-specific',
					},
				],
				license: SourceAvailableNonFOSSLicense.PROPRIETARY_SOURCE_AVAILABLE,
			},
			walletAppLicense: {
				ref: {
					explanation: 'The Edge app is licensed under the BSD 3-Clause license.',
					label: 'Edge app license',
					url: 'https://github.com/EdgeApp/edge-react-gui/blob/cf8e05c818990a8d044033ec4108062257aae487/LICENSE#not-line-specific',
				},
				license: FOSSLicense.BSD_3_CLAUSE,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'A venture fund invested $450,000 in Airbitz, the former name of Edge, and led its seed round in 2015.',
					label: 'Airbitz seed round announcement',
					url: 'https://edge.app/blog/company-news/block26-leads-seed-round-in-bitcoin-wallet-platform-airbitz-with-450000-investment/',
				},
				{
					explanation:
						'Airbitz opened its 2016 funding round to the public through equity crowdfunding.',
					label: 'Crowdfunding Airbitz with Title III',
					url: 'https://edge.app/blog/company-news/crowdfunding-airbitz-with-title-iii/',
				},
				{
					explanation: 'Two venture capital firms led the 2019 funding round of Edge.',
					label: 'Edge 2019 funding round announcement',
					url: 'https://edge.app/blog/market-updates/bitmex-and-fenbushi-lead-funding-round-with-bnk-to-the-future-campaign/',
				},
				{
					explanation:
						'Edge states that exchange fees are typically around 0.5% to 2%, and can be 5% or higher for some trades.',
					label: 'Edge support: exchange fees',
					url: 'https://support.edge.app/en/articles/13892243-what-are-the-fees-when-using-exchange',
				},
				{
					explanation:
						'The 0x swap plugin of Edge sets a default fee of 0.75% and a default address that receives it.',
					label: 'Edge 0x swap plugin fee options',
					url: 'https://github.com/EdgeApp/edge-exchange-plugins/blob/c5e7a3e1a385b66cb9737237f4254c69c9de35c8/src/swap/defi/0x/types.ts#L3-L10',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: null,
				publicOffering: true,
				selfFunded: null,
				transparentConvenienceFees: true,
				ventureCapital: true,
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
			privacyPolicy: 'https://edge.app/terms-of-service-privacy-policy/?pg=pp',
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
