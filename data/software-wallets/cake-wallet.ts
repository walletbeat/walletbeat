import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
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
		lastUpdated: '2026-12-23',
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
						explanation: 'The Cake Wallet repository is licensed under the MIT license.',
						label: 'Cake Wallet license',
						url: 'https://github.com/cake-tech/cake_wallet/blob/440431effa1df1252f6e16242b7a2d6448b58b10/LICENSE.md#not-line-specific',
					},
					{
						explanation:
							'The repository README describes Cake Wallet as an open-source wallet for Android, iOS, macOS, and Linux.',
						label: 'Cake Wallet README',
						url: 'https://github.com/cake-tech/cake_wallet/blob/440431effa1df1252f6e16242b7a2d6448b58b10/README.md?plain=1#L19',
					},
				],
				license: FOSSLicense.MIT,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'The founder says they funded Cake Wallet on their own, without going to a VC. The company gets a portion of the fee from its exchange, on-ramp, and off-ramp partners, and from the cards it sells.',
					label: 'Bitcoin Takeover interview with the Cake Wallet founder',
					url: 'https://podscan.fm/podcasts/bitcoin-takeover-podcast/episodes/s16-e43-vikrant-sharma-on-cake-wallet-bitcoin-amp-privacy',
				},
				{
					explanation:
						'Cake Wallet does not charge a fee to send or receive. Swap, buy, and sell services build their spread or fee into the quoted rate.',
					label: 'Cake Wallet docs: Does Cake Wallet charge a fee?',
					url: 'https://docs.cakewallet.com/faq/common-questions#does-cake-wallet-charge-a-fee',
				},
				{
					explanation:
						'Cake Wallet passes a commission setting to Chainflip when it requests a swap quote.',
					label: 'Cake Wallet Chainflip swap provider',
					url: 'https://github.com/cake-tech/cake_wallet/blob/107854050a1c52f7b2d511c73bc9560e51a5d102/lib/exchange/provider/chainflip/chainflip_exchange_provider.dart#not-line-specific',
				},
				{
					explanation:
						'Cake Wallet adds an app fee and a fee recipient to NEAR Intents swap requests when the fee is configured.',
					label: 'Cake Wallet NEAR Intents swap provider',
					url: 'https://github.com/cake-tech/cake_wallet/blob/107854050a1c52f7b2d511c73bc9560e51a5d102/lib/exchange/provider/near_intents/near_intents_exchange_provider.dart#not-line-specific',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: null,
				publicOffering: false,
				selfFunded: true,
				transparentConvenienceFees: null,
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
			privacyPolicy: 'https://cakewallet.com/privacy/',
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
		[Variant.DESKTOP]: true,
	},
}
