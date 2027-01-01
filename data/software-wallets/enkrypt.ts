import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	type BugBountyProgramImplementation,
	LegalProtectionType,
} from '@/schema/features/security/bug-bounty-program'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, notSupportedWithRef, supported } from '@/schema/features/support'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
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
		lastUpdated: '2026-12-23',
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
						explanation: 'The Enkrypt repository is licensed under the MIT License.',
						label: 'Enkrypt repository license',
						url: 'https://github.com/enkryptcom/enKrypt/blob/c5434c2d8160884d33c77c506db0e419f5e04ad9/LICENSE#not-line-specific',
					},
					{
						explanation: 'The Enkrypt keyring package is licensed under the MIT License.',
						label: 'Enkrypt keyring package license',
						url: 'https://github.com/enkryptcom/enKrypt/blob/c5434c2d8160884d33c77c506db0e419f5e04ad9/packages/keyring/LICENSE#not-line-specific',
					},
				],
				license: FOSSLicense.MIT,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'The swap offer screen shows the Enkrypt fee percentage included in the offer.',
					label: 'Enkrypt swap offer screen',
					url: 'https://github.com/enkryptcom/enKrypt/blob/c5434c2d8160884d33c77c506db0e419f5e04ad9/packages/extension/src/ui/action/views/swap/views/swap-best-offer/components/swap-best-offer-block/index.vue#L74-L77',
				},
				{
					explanation:
						'The swap code sets an Enkrypt fee between 0.875% and 1%, depending on the swap provider.',
					label: 'Enkrypt swap fee configuration',
					url: 'https://github.com/enkryptcom/enKrypt/blob/c5434c2d8160884d33c77c506db0e419f5e04ad9/packages/swap/src/configs.ts#L62-L139',
				},
				{
					explanation: 'MyEtherWallet asks for Ethereum and Bitcoin donations in its site footer.',
					label: 'MyEtherWallet donation links',
					url: 'https://www.myetherwallet.com/',
				},
				{
					explanation:
						'In 2018, the MyEtherWallet founder said he turns down investors and that affiliate income made the business profitable.',
					label: 'TechCrunch interview with the MyEtherWallet founder',
					url: 'https://techcrunch.com/2018/07/23/mew-connect-app-secure-login/',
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
				transparentConvenienceFees: true,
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
			privacyPolicy: 'https://www.myetherwallet.com/privacy-policy',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: {
					explanation:
						'The program covers the Enkrypt browser extension and its source code. It pays from $350 to $3,000 depending on severity.',
					label: 'Enkrypt bug bounty program page',
					url: 'https://hackenproof.com/programs/enkrypt-wallet',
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
						label: 'Safe Harbor section of the Enkrypt bug bounty program',
						url: 'https://hackenproof.com/programs/enkrypt-wallet',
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
