import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	type BugBountyProgramImplementation,
	CoverageBreadth,
} from '@/schema/features/security/bug-bounty-program'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, notSupportedWithRef, supported } from '@/schema/features/support'
import { fullyClosedSource } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { nonEmptySet } from '@/types/utils/non-empty'

export const oneInch: SoftwareWallet = {
	metadata: {
		id: '1inch',
		displayName: '1inch Wallet',
		tableName: '1inch',
		coinspectId: '1inch',
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-23',
		urls: {
			appstore: 'https://apps.apple.com/us/app/1inch-defi-crypto-wallet/id1546049391',
			docs: ['https://help.1inch.com/en/collections/2897068-1inch-wallet'],
			playstore: 'https://play.google.com/store/apps/details?id=io.oneinch.android',
			socials: {
				discord: 'https://discord.com/invite/1inch',
				linkedin: 'https://www.linkedin.com/company/1inchcom/',
				telegram: 'https://t.me/OneInchNetworkNews',
				x: 'https://x.com/1inch',
			},
			websites: ['https://1inch.com/wallet'],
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
		licensing: fullyClosedSource,
		monetization: {
			ref: [
				{
					explanation:
						'1inch raised $12 million in its second funding round of 2020, after a $2.8 million seed round.',
					label: '1inch closes $12 million funding round',
					url: 'https://1inch.com/blog/post/1inch-successfully-closes-12-mln-funding-round-led-by-pantera-capital',
				},
				{
					explanation:
						'1inch sold $175 million of 1INCH tokens to institutional investors in a Series B led by Amber Group in December 2021.',
					label: '1inch raises $175 million in token sale',
					url: 'https://techcrunch.com/2021/12/01/decentralized-exchange-aggregator-1inch-grabs-175-million-in-token-sale/',
				},
				{
					explanation:
						'The founders of 1inch received a $50,000 Gitcoin grant after a 2019 hackathon.',
					label: 'Gitcoin case study on 1inch',
					url: 'https://gitcoin.co/case-studies/1inch-from-hackathon-to-decentralized-exchange-powerhouse',
				},
				{
					explanation:
						'Swaps in 1inch Wallet may include infrastructure fees of 0 to 0.05% for stable pairs and 0 to 0.3% for other pairs.',
					label: '1inch infrastructure fees',
					url: 'https://business.1inch.com/portal/documentation/faq/infrastructure-fee',
				},
				{
					explanation:
						'1inch Business keeps the swap surplus when the final price is better than the quoted price.',
					label: 'Do I pay fees when using 1inch?',
					url: 'https://help.1inch.com/en/articles/13531432-do-i-pay-fees-when-using-1inch',
				},
				{
					explanation:
						'The company behind 1inch receives the infrastructure fees and swap surplus. 1INCH is a governance token that was sold only in private rounds.',
					label: '1inch Network disclosures',
					url: 'https://app.blockworks.com/projects/1inch-network/disclosures',
				},
				{
					explanation:
						'1.42 billion 1INCH are circulating of a 1.5 billion maximum supply, a float of about 95%, as of December 2026.',
					label: '1INCH circulating supply',
					url: 'https://coinmarketcap.com/currencies/1inch/',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: null,
				ecosystemGrants: true,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: true,
				hiddenConvenienceFees: null,
				publicOffering: false,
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
			privacyPolicy: 'https://1inch.com/assets/1inch_wallet_privacy_policy',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: [
					{
						explanation:
							'The program covers the 1inch Wallet iOS and Android apps. It pays from $100 to $100,000 depending on severity.',
						label: '1inch Wallet bug bounty scope and rewards',
						url: 'https://immunefi.com/bug-bounty/1inch-wallet/information/',
					},
					{
						explanation:
							'The 1inch Wallet program has been live since 23 June 2025. Public disclosure needs written consent.',
						label: '1inch Wallet bug bounty program page',
						url: 'https://hackenproof.com/programs/1inch-wallet',
					},
					{
						explanation: '1inch runs the same bug bounty programs on two platforms.',
						label: 'How to claim a 1inch bug bounty',
						url: 'https://1inch.com/blog/post/how-to-claim-a-1inch-bug-bounty',
					},
				],
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: nonEmptySet(CoverageBreadth.APP_ONLY),
				dateStarted: '2025-06-23',
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.HACKEN_PROOF,
				rewards: supported({
					currency: 'USD',
					maximum: 100000,
					minimum: 100,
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
