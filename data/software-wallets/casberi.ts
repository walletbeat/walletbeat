import { alexanderchopan } from '@/data/contributors/alexanderchopan'
import { apple } from '@/data/entities/apple'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import {
	type AccountRecoveryDrill,
	AccountRecoveryDrillType,
	GuardianPolicyType,
	GuardianType,
} from '@/schema/features/security/account-recovery'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, notSupportedWithRef, supported } from '@/schema/features/support'
import {
	FeeDisplayLevel,
	FeeType,
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { RepositoryChangeControlState } from '@/schema/features/transparency/release-transparency'
import { refTodo, type WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { type NonEmptyArray, nonEmptySet } from '@/types/utils/non-empty'

const source =
	'https://github.com/alexanderchopan/casberi/blob/b7789bb29e48277dffd6f4871ce7d61c42b8a9dd'

const currentSource =
	'https://github.com/alexanderchopan/casberi/blob/b4084cbec7b165307291a8b3bfdb0fbc53993a84'

export const casberi: SoftwareWallet = {
	metadata: {
		id: 'casberi',
		displayName: 'Casberi',
		tableName: 'Casberi',
		coinspectId: null,
		contributors: [alexanderchopan],
		iconExtension: 'svg',
		lastUpdated: '2026-12-11',
		urls: {
			docs: ['https://casberi.app/docs.html'],
			repositories: ['https://github.com/alexanderchopan/casberi'],
			socials: {
				x: 'https://x.com/casberi_app',
			},
			websites: ['https://casberi.app'],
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
							'The LICENSE file holds the text of the GNU General Public License version 3.',
						label: 'Casberi license file',
						url: `${source}/LICENSE#not-line-specific`,
					},
					{
						explanation:
							'The README licenses Casberi under version 3 of the GPL or any later version, and adds a section 7 permission for linking the `reown-swift` library.',
						label: 'License section of the README',
						url: 'https://github.com/alexanderchopan/casberi/blob/a341ce9e0f6a34ec90cfe12872c4d3c8f51e1fee/README.md#L88-L96',
					},
				],
				license: FOSSLicense.GPL_3_0,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'Swaps are written on the device against the Uniswap, Aerodrome and Sushi routers. No fee recipient, partner fee or referral code is added to a swap.',
					label: 'Swap calls built on the device with no wallet fee',
					url: `${source}/Casberi/Casberi/Model/YourAccountSwap.swift#L3-L30`,
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: false,
				selfFunded: true,
				transparentConvenienceFees: false,
				ventureCapital: false,
			},
		},
		multiAddress: null,
		privacy: {
			analytics: {
				crashReports: notSupported,
				usage: notSupported,
			},
			appIsolation: null,
			dataCollection: null,
			privacyPolicy: 'https://casberi.app/privacy.html',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				drills: supported({
					entries: [
						{
							type: AccountRecoveryDrillType.GUARDIAN_ACCOUNT_CHECK,
							ref: [
								{
									explanation:
										'A row in the wallet asks the user to check the recovery key 30 days after the last good check. The check unlocks the key from iCloud Keychain, signs a random challenge, and reads whether the key is still an owner of the account on each network. It sends nothing and costs no fee.',
									label: 'Monthly recovery key check',
									url: `${currentSource}/Casberi/Casberi/Model/YourAccountRecoveryCheck.swift#L3-L26`,
								},
								{
									explanation: 'The row that asks for the check when it is due.',
									label: 'Recovery key check row',
									url: `${currentSource}/Casberi/Casberi/Screens/RecoveryCheckPage.swift#L60-L72`,
								},
							],
							reminderEveryNDays: 30,
						},
					] satisfies NonEmptyArray<WithRef<AccountRecoveryDrill>>,
				}),
				guardianRecovery: supported({
					ref: [
						{
							explanation:
								'The recovery key is a P-256 key in iCloud Keychain, so every device signed in to the same Apple account holds it. It is a second owner of the Safe account, at threshold 1 with no delay, and the device owner must unlock the device before it signs.',
							label: 'Recovery key in iCloud Keychain',
							url: `${currentSource}/Casberi/Casberi/Model/YourAccountRecovery.swift#L6-L21`,
						},
						{
							explanation:
								'When Casberi makes the account, it also makes the recovery key, without a separate step.',
							label: 'Recovery key made with the account',
							url: `${currentSource}/Casberi/Casberi/Model/YourAccountFirstOpen.swift#L56-L70`,
						},
						{
							explanation:
								'The first transaction on each network adds the recovery key as an owner at threshold 1.',
							label: 'Recovery key added with the first transaction',
							url: `${currentSource}/Casberi/Casberi/Model/YourAccountChain.swift#L479-L486`,
						},
						{
							explanation:
								'On a new device, the recovery key alone signs the transaction that moves the account to a new Secure Enclave key on that device. The old device key stops signing.',
							label: 'Recovery transaction',
							url: `${currentSource}/Casberi/Casberi/Model/YourAccountChain.swift#L782-L803`,
						},
					],
					minimumGuardianPolicy: {
						type: GuardianPolicyType.SECRET_SPLIT_ACROSS_GUARDIANS,
						descriptionMarkdown: `
							Each Casberi account is a Safe smart account. Its signing key is a P-256 key in
							the Secure Enclave of the device. Casberi also makes a second P-256 key, the
							recovery key, and stores it in iCloud Keychain, which syncs it to every device
							signed in to the same Apple account.

							The recovery key becomes an owner of the account, at threshold 1 and with no
							timelock, in the first transaction on each network. Until then, it is not an
							owner on that network. On a new device, the recovery key alone signs a
							transaction that moves the account to a new Secure Enclave key, after the user
							unlocks the device.
						`,
						optionalGuardians: [
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'iCloud Keychain',
								entity: apple,
							},
						],
						optionalGuardiansMinimumConfigurable: 1,
						optionalGuardiansMinimumNeededForRecovery: 1,
						requiredGuardians: [],
						secretReconstitution: 'CLIENT_SIDE',
					},
				}),
			},
			bugBountyProgram: notSupported,
			duressResistance: {
				basicUnlock: 'NO_LOCK_MECHANISM',
				duressMode: notSupported,
			},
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
			operationFees: {
				builtInErc20Swap: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'A swap shows the network fee as a ceiling in dollars and names the venue with its pool fee as a percentage. No wallet fee is charged.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The swap screen before signing. It shows the network fee in dollars, the exchange with its pool fee as a percentage, and the exact amount approved.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-swap-review.png',
							label: 'Swap screen before signing',
							lastRetrieved: '2026-11-24',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.PERCENTAGE,
								WalletServiceFeeDisplayUnit.FIAT,
							),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.PERCENTAGE,
								WalletServiceFeeDisplayUnit.FIAT,
							),
						},
					},
				}),
				erc20L1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'A send shows the network fee before signing as a ceiling in dollars, or in ETH when no price is known.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The send screen for USDC on Ethereum before signing. It shows the network fee in dollars.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-send-usdc-review.png',
							label: 'USDC send screen before signing',
							lastRetrieved: '2026-11-24',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
						},
					},
				}),
				ethL1Transfer: supported<OperationFeeDisplay>({
					ref: [
						{
							explanation:
								'A send shows the network fee before signing as a ceiling in dollars, or in ETH when no price is known.',
							label: 'Fee wording for sends and swaps',
							url: `${source}/Casberi/Casberi/Model/YourAccountPreview.swift#L36-L46`,
						},
						{
							explanation:
								'The send screen for ETH on Ethereum before signing. It shows the network fee in dollars.',
							file: 'public/references/wallets/casberi/screenshots/2026-11-24-casberi-send-eth-review.png',
							label: 'ETH send screen before signing',
							lastRetrieved: '2026-11-24',
						},
					],
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
						},
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
						},
					},
				}),
				uniswapUSDCToEtherSwap: null,
			},
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: notSupportedWithRef({
					ref: {
						explanation:
							'The repository publishes no releases and no build attestations. App Store builds are signed for Apple distribution, but no signature is published that others can check.',
						label: 'Casberi releases on GitHub',
						url: 'https://github.com/alexanderchopan/casberi/releases',
					},
				}),
				dependencyAgeGate: null,
				dependencyLocking: supported({
					ref: [
						{
							label: 'Swift package versions pinned in Package.resolved',
							url: `${source}/Casberi/Casberi.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved#not-line-specific`,
						},
					],
				}),
				dependencySandboxing: notSupportedWithRef({
					ref: [
						{
							explanation:
								'The Swift packages are linked into the app and run in its process, with the same access as the app code.',
							label: 'Swift packages of the app',
							url: `${currentSource}/Casberi/Casberi.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved#not-line-specific`,
						},
						{
							explanation:
								'Each JavaScript engine runs in its own web view, apart from the Swift code. The packages inside one engine are bundled together, with no isolation between them.',
							label: 'Privacy Pools engine in a web view',
							url: `${currentSource}/Casberi/Casberi/Model/PrivacyEngine.swift#L76-L83`,
						},
					],
				}),
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: supported({
					ref: {
						explanation:
							'The changelog lists the release notes for each App Store version from 3.0.28 on. Earlier versions are reconstructed from the repository and say so.',
						label: 'Casberi changelog',
						url: 'https://github.com/alexanderchopan/casberi/blob/05cc3fcfb91e773fa3e8c2c8060565cf6213a95e/CHANGELOG.md#not-line-specific',
					},
				}),
				hermeticBuilds: notSupportedWithRef({
					ref: {
						explanation:
							'The build script fetches and builds the Aztec engine before each app build, and Xcode resolves the Swift packages from the network. There is no offline build from a fetched input set.',
						label: 'Build script',
						url: `${currentSource}/scripts/xcb.sh#L48-L51`,
					},
				}),
				repositoryChangeControls: {
					ref: [
						{
							explanation:
								'The one repository ruleset applies to the default branch and blocks deletion and force-push. It does not require a review or status checks.',
							label: 'Default branch ruleset',
							url: 'https://api.github.com/repos/alexanderchopan/casberi/rulesets/19857550',
						},
						{
							explanation:
								'The repository has no tag ruleset, and the main branch has no classic branch protection.',
							urls: [
								{
									label: 'Repository ruleset list',
									url: 'https://api.github.com/repos/alexanderchopan/casberi/rulesets',
								},
								{
									label: 'Main branch protection',
									url: 'https://api.github.com/repos/alexanderchopan/casberi/branches/main',
								},
							],
						},
					],
					branchDeletionBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					forcePushBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
					requiredChecks: RepositoryChangeControlState.VERIFIABLY_ABSENT,
					requiredReview: RepositoryChangeControlState.VERIFIABLY_ABSENT,
					tagsImmutable: RepositoryChangeControlState.VERIFIABLY_ABSENT,
				},
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: null,
	},
	variants: {
		[Variant.MOBILE]: true,
	},
}
