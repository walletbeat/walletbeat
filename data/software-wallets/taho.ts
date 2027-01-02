import { mattmatt } from '@/data/contributors/0xmattmatt'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import { SecurityFlawSeverity } from '@/schema/features/security/security-audits'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported } from '@/schema/features/support'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'

import { leastAuthority } from '../entities/least-authority'

export const taho: SoftwareWallet = {
	metadata: {
		id: 'taho',
		displayName: 'Taho',
		tableName: 'Taho',
		coinspectId: { type: 'NO_COINSPECT_ID' },
		contributors: [mattmatt],
		iconExtension: 'svg',
		lastUpdated: '2026-12-23',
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
		monetization: {
			ref: [
				{
					explanation:
						'Thesis raised $21 million in a Series A co-led by ParaFi Capital and Nascent. The funding was meant to help launch new projects, including a Web 3 wallet.',
					label: 'Thesis raises $21 million in a Series A round',
					url: 'https://www.theblock.co/news/deals/2021-07-22-crypto-venture-studio-thesis-21-million-series-a-funding-112214',
				},
				{
					explanation:
						'The team reported $76k in Gitcoin donations and a 0.5% fee per swap in its 2022 Optimism grant proposal. It said it was not asking for OP to fund development.',
					label: 'Optimism Governance Fund proposal by Tally Ho',
					url: 'https://gov.optimism.io/t/review-gf-phase-1-proposal-optimism-tally-ho/3517',
				},
				{
					explanation: 'All fees from in-wallet swaps go to the Community Multisig.',
					label: 'Taho blog: Introducing in-wallet swaps',
					url: 'https://blog.taho.xyz/introducing-tally-swaps/',
				},
				{
					explanation: 'Taho adds a swap fee for the Community Multisig to its 0x swap requests.',
					label: 'Taho swap fee source code',
					url: 'https://github.com/tahowallet/extension/blob/3eda426859abab8914ea75d68a0bd24d9cc17753/background/lib/0x-swap.ts#L121-L132',
				},
				{
					explanation: 'Taho shows the swap fee as a DAO fee in the transaction details.',
					label: 'Taho swap details source code',
					url: 'https://github.com/tahowallet/extension/blob/3eda426859abab8914ea75d68a0bd24d9cc17753/ui/components/Signing/SignatureDetails/TransactionSignatureDetails/TransactionAdditionalDetails/SwapAssetDetails.tsx#L18-L21',
				},
				{
					explanation: 'Taho has no standalone token.',
					label: 'Taho security policy',
					url: 'https://taho.xyz/SECURITY.md',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: true,
				ecosystemGrants: null,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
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
			privacyPolicy: 'https://taho.xyz/privacy',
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
			publicSecurityAudits: [
				{
					ref: 'https://leastauthority.com/static/publications/LeastAuthority-YLVIS_LLC_Tally_Browser_Extension_Wallet_Key_Handling_Final_Audit_Report.pdf',
					auditDate: '2022-03-18',
					auditor: leastAuthority,
					codeSnapshot: {
						commit: 'cc22b1bbdec37611511978c7f91373a4de7cc4fd',
						date: '2021-10-25',
					},
					unpatchedFlaws: [
						{
							name: 'Issue A: Key Derivation Function Used for Passwords is Easy to Run in Parallel',
							ref: {
								explanation:
									'Least Authority verified that Taho migrated its vault encryption to a stronger key derivation function and re-encrypts existing vaults.',
								label: 'Least Authority audit of Taho Wallet, July 2023',
								url: 'https://leastauthority.com/wp-content/uploads/2023/07/Thesis_Taho_Wallet_Extension_Final_Audit_Report_Least-Authority.pdf',
							},
							fixedDate: '2023-07-07',
							presentStatus: 'FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Issue B: No Provision for Old Vaults to be Deleted or Updated',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: { [Variant.BROWSER]: true },
				},
				{
					ref: 'https://leastauthority.com/wp-content/uploads/2023/07/Thesis_Taho_Wallet_Extension_Final_Audit_Report_Least-Authority.pdf',
					auditDate: '2023-07-07',
					auditor: leastAuthority,
					codeSnapshot: {
						commit: '98ea9e7ead335ae6bc33527d815f985f3ad5c063',
						date: '2023-05-12',
					},
					unpatchedFlaws: [
						{
							name: 'Issue A: Weak Passwords Allowed',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Issue B: Seed Phrase and Private Key Can Be Copied to Clipboard',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
						{
							name: 'Issue C: No Option To Change User Passwords',
							presentStatus: 'NOT_FIXED',
							severityAtAuditPublication: SecurityFlawSeverity.MEDIUM,
						},
					],
					variantsScope: { [Variant.BROWSER]: true },
				},
			],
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
