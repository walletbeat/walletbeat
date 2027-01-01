import { minimalsm } from '@/data/contributors/minimalsm'
import type { SoftwareWallet } from '@/data/software-wallets'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
	type BugBountyProgramImplementation,
	CoverageBreadth,
	LegalProtectionType,
} from '@/schema/features/security/bug-bounty-program'
import {
	BasicUnlockMechanism,
	BasicUnlockMechanismSupport,
} from '@/schema/features/security/duress-resistance'
import {
	HardwareWalletConnection,
	HardwareWalletType,
	type SupportedHardwareWallet,
} from '@/schema/features/security/hardware-wallet-support'
import { type SecurityAudit } from '@/schema/features/security/security-audits'
import {
	KeyStorageMechanism,
	SecureRngSource,
} from '@/schema/features/security/security-best-practices'
import { TransactionSubmissionL2Type } from '@/schema/features/self-sovereignty/transaction-submission'
import { notSupported, notSupportedWithRef, supported } from '@/schema/features/support'
import {
	FeeDisplayLevel,
	FeeType,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import {
	FOSSLicense,
	LicensingType,
	SourceNotAvailableLicense,
} from '@/schema/features/transparency/license'
import { refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import { certik } from '../entities/certik'
import { cure53 } from '../entities/cure53'
import trustWalletRawExtManifest from './manifests/trustWallet/egjidjbpglichdcondbcbdnbeeppgdph.manifest.json'

// Trust Wallet's smart contract and library audits don't cover the app or extension code.
const securityAudits: SecurityAudit[] = [
	{
		ref: {
			label: 'CertiK audit of the Trust Wallet browser extension',
			url: 'https://assets-cdn.trustwallet.com/audits/Certik-browser-extension_Feb24.pdf',
		},
		auditDate: '2023-02-24',
		auditor: certik,
		unpatchedFlaws: 'ALL_FIXED',
		variantsScope: { [Variant.BROWSER]: true },
	},
	{
		ref: {
			label: 'Cure53 audit of the Trust Wallet browser extension',
			url: 'https://trustwallet.com/assets/files/cure53_tw_browser_extension_04.2023.pdf',
		},
		auditDate: '2023-04-20',
		auditor: cure53,
		unpatchedFlaws: 'ALL_FIXED',
		variantsScope: { [Variant.BROWSER]: true },
	},
]

export const trustWallet: SoftwareWallet = {
	metadata: {
		id: 'trust-wallet',
		displayName: 'Trust Wallet',
		tableName: 'Trust Wallet',
		coinspectId: 'trust-wallet',
		contributors: [minimalsm],
		iconExtension: 'svg',
		lastUpdated: '2026-12-16',
		urls: {
			docs: ['https://developer.trustwallet.com/developer'],
			extensions: [
				'https://chromewebstore.google.com/detail/trust-wallet/egjidjbpglichdcondbcbdnbeeppgdph',
			],
			repositories: ['https://github.com/trustwallet/wallet-core'],
			socials: {
				facebook: 'https://facebook.com/trustweb3',
				instagram: 'https://instagram.com/trustwallet',
				linkedin: 'https://www.linkedin.com/company/trustwallet',
				reddit: 'https://reddit.com/r/trustapp',
				telegram: 'https://t.me/trustwallet',
				x: 'https://x.com/TrustWallet',
				youtube: 'https://www.youtube.com/@Trustwallet',
			},
			websites: ['https://trustwallet.com'],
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
						explanation: 'Trust Wallet Core is published under the Apache License 2.0.',
						label: 'Trust Wallet Core license',
						url: 'https://github.com/trustwallet/wallet-core/blob/d40d24a63d92619167903369308bf0e2f7eb3a59/LICENSE#L1-L3',
					},
					{
						explanation:
							'Trust Wallet Core is an open-source library that forms a core part of Trust Wallet.',
						label: 'Trust Wallet Core README',
						url: 'https://github.com/trustwallet/wallet-core/blob/d40d24a63d92619167903369308bf0e2f7eb3a59/README.md#L3-L5',
					},
				],
				license: FOSSLicense.APACHE_2_0,
			},
			walletAppLicense: {
				ref: [
					{
						explanation:
							'The source code of the Trust Wallet Android and iPhone apps is not public.',
						label: 'WalletScrutiny review of the Trust Wallet Android app',
						url: 'https://walletscrutiny.com/android/com.wallet.crypto.trustapp/',
					},
					{
						label: 'WalletScrutiny review of the Trust Wallet iPhone app',
						url: 'https://walletscrutiny.com/iphone/com.sixdays.trust/',
					},
				],
				license: SourceNotAvailableLicense.PROPRIETARY,
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						"Binance acquired Trust Wallet in July 2018, paying with a mix of cash, Binance stock and Binance's own token.",
					label: 'TechCrunch report on the Binance acquisition',
					url: 'https://techcrunch.com/2018/07/31/crypto-exchange-binance-buys-trust-wallet-in-first-acquisition-deal',
				},
				{
					explanation:
						'Trust Wallet charges a fee on built-in swaps. The fee breakdown lists it on a separate line from the network fee.',
					file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-swap-fees-expanded.png',
					label: 'Trust Wallet browser extension swap screen with the fee breakdown open',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: null,
				ecosystemGrants: null,
				governanceTokenLowFloat: null,
				governanceTokenMostlyDistributed: null,
				hiddenConvenienceFees: false,
				publicOffering: null,
				selfFunded: null,
				transparentConvenienceFees: true,
				ventureCapital: null,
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
			privacyPolicy: 'https://trustwallet.com/privacy-notice',
			transactionPrivacy: null,
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: supported<BugBountyProgramImplementation>({
				ref: [
					{
						explanation:
							"Trust Wallet's apps, browser extension and wallet-core are covered by Binance's bug bounty on Bugcrowd.",
						label: 'Binance bug bounty program on Bugcrowd',
						url: 'https://bugcrowd.com/engagements/binance',
					},
					{
						explanation:
							'The Trust Wallet apps and wallet-core joined the Binance program on 2020-07-01.',
						label: 'Binance bug bounty announcements on Bugcrowd',
						url: 'https://bugcrowd.com/engagements/binance/announcements',
					},
				],
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: nonEmptySet(CoverageBreadth.APP_ONLY),
				dateStarted: '2020-07-01' as const,
				disclosure: notSupported,
				legalProtections: supported({
					type: LegalProtectionType.LEGAL_ASSURANCE,
					ref: [
						{
							explanation:
								'Bugcrowd marks the Binance program as "Partial safe harbor", a limited promise not to take legal action over security research.',
							label: 'Binance bug bounty program on Bugcrowd',
							url: 'https://bugcrowd.com/engagements/binance',
						},
					],
				}),
				platform: BugBountyPlatform.BUG_CROWD,
				rewards: supported({
					currency: 'USD',
					maximum: 100000,
					minimum: 200,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: [
							{
								explanation: 'The browser extension asks for a password to unlock.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-unlock-password.png',
								label: 'Trust Wallet browser extension unlock screen',
								lastRetrieved: '2026-12-15',
							},
							{
								explanation: 'Biometrics login is an optional setting that can be turned on.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-biometrics-login.png',
								label: 'Trust Wallet browser extension security settings',
								lastRetrieved: '2026-12-15',
							},
						],
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
							[BasicUnlockMechanism.PASSWORD]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.BIOMETRIC]: supported({
								type: BasicUnlockMechanismSupport.OPTIONAL,
							}),
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
					},
					duressMode: notSupported,
				},
				[Variant.MOBILE]: {
					basicUnlock: {
						ref: [
							{
								explanation: 'The app asks for a 6-digit passcode to unlock.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-16-trust-wallet-ios-unlock-passcode.jpg',
								label: 'Trust Wallet iOS unlock screen',
								lastRetrieved: '2026-12-16',
							},
							{
								explanation:
									'The security settings have separate switches for the passcode and Face ID.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-16-trust-wallet-ios-security-settings.jpg',
								label: 'Trust Wallet iOS security settings',
								lastRetrieved: '2026-12-16',
							},
						],
						mechanisms: {
							[BasicUnlockMechanism.PIN]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.PASSWORD]: notSupported,
							[BasicUnlockMechanism.BIOMETRIC]: supported({
								type: BasicUnlockMechanismSupport.OPTIONAL,
							}),
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
					},
					duressMode: notSupported,
				},
			},
			hardwareWalletSupport: {
				[Variant.BROWSER]: {
					ref: {
						explanation:
							"The extension's existing wallet screen lists Ledger under hardware wallets.",
						file: 'public/references/wallets/trust-wallet/screenshots/2026-11-26-trust-wallet-browser-connect-hardware-wallet.png',
						label:
							"Screenshot of the Trust Wallet extension's existing wallet screen, provided by a maintainer",
					},
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webHID],
						}),
					},
				},
				[Variant.MOBILE]: {
					ref: refTodo,
					wallets: {},
				},
			},
			keysHandling: null,
			lightClient: {
				ethereumL1: notSupportedWithRef({
					ref: [
						{
							explanation:
								'With its Ethereum RPC set to a test proxy that reports false ERC-20 balances, Trust Wallet shows 1,000,000 USDC for an address that holds none. The wallet shows no warning.',
							file: 'public/references/wallets/trust-wallet/screenshots/2026-11-11-trust-wallet-browser-fake-usdc-balance.png',
							label: 'Trust Wallet browser extension showing a balance of 1,000,000 USDC',
						},
						{
							explanation:
								'Trust Wallet lets the user enter the fake balance of 1,000,000 USDC as the amount to send.',
							file: 'public/references/wallets/trust-wallet/screenshots/2026-11-11-trust-wallet-browser-send-fake-usdc.png',
							label: 'Trust Wallet browser extension send screen for USDC',
						},
						{
							explanation:
								'The Ethereum RPC endpoint is set to a local test proxy. Trust Wallet warns that a malicious RPC provider can lie about balances and transaction results.',
							file: 'public/references/wallets/trust-wallet/screenshots/2026-11-11-trust-wallet-browser-custom-rpc.png',
							label: 'Trust Wallet browser extension Ethereum RPC endpoint settings',
						},
						{
							explanation:
								'Trust Wallet requests the USDC balance through the proxy. The proxy changes the real balance of zero to a fake one.',
							file: 'public/references/wallets/trust-wallet/screenshots/2026-11-11-trust-wallet-browser-lying-proxy-log.png',
							label: 'Log of the lying RPC proxy during the Trust Wallet test',
						},
						{
							explanation:
								'Trust Wallet states that it does not verify the legitimacy, security, or reliability of custom networks or RPC endpoints.',
							label: 'Trust Wallet announcement on network support changes',
							url: 'https://trustwallet.com/blog/product/trust-wallet-to-sunset-support-for-multiple-networks-on-september-15-2026',
						},
					],
				}),
			},
			passkeyVerification: null,
			postQuantumAccount: null,
			postQuantumRiskWarnings: null,
			publicSecurityAudits: securityAudits,
			scamAlerts: null,
			securityBestPractices: {
				browser: {
					ref: [
						{
							explanation:
								'The extension source code is not public, so how it stores keys and generates random numbers cannot be checked.',
							label: 'Trust Wallet on the Chrome Web Store',
							url: 'https://chromewebstore.google.com/detail/trust-wallet/egjidjbpglichdcondbcbdnbeeppgdph',
						},
					],
					browserExtensionHardening: parseBrowserExtensionManifest(trustWalletRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.NOT_VERIFIABLE,
					secureRng: SecureRngSource.NOT_VERIFIABLE,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: 'SOURCE_NOT_AVAILABLE',
			},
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
				[Variant.BROWSER]: {
					builtInErc20Swap: supported({
						ref: [
							{
								explanation:
									'The screen for a swap from ETH to USDC on Ethereum shows one total for fees in dollars by default.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-swap-default.png',
								label: 'Trust Wallet browser extension swap screen with a single fee total',
							},
							{
								explanation:
									'A click on the fee total shows the Trust Wallet fee and the network fee on separate lines. Each fee is shown in ETH and in dollars, not as a percentage.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-swap-fees-expanded.png',
								label: 'Trust Wallet browser extension swap screen with the fee breakdown open',
							},
						],
						fees: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: true,
								[FeeType.WALLET_FEE]: true,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.AGGREGATED,
								units: nonEmptySet(WalletServiceFeeDisplayUnit.FIAT),
							},
						},
					}),
					erc20L1Transfer: supported({
						ref: [
							{
								explanation:
									'The confirmation screen for a USDC transfer on Ethereum shows the network fee in ETH and in dollars by default.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-14-trust-wallet-browser-send-usdc-confirm.png',
								label: 'Trust Wallet browser extension confirmation screen for a USDC transfer',
							},
							{
								explanation:
									'The network fee estimate updates while the confirmation screen is open.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-14-trust-wallet-browser-send-usdc-confirm-updated-fee.png',
								label: 'Trust Wallet browser extension USDC transfer with an updated network fee',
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
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
						},
					}),
					ethL1Transfer: supported({
						ref: [
							{
								explanation:
									'The confirmation screen for an ETH transfer on Ethereum shows the network fee in ETH and in dollars by default.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-15-trust-wallet-browser-send-eth-confirm.png',
								label: 'Trust Wallet browser extension confirmation screen for an ETH transfer',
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
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
						},
					}),
					uniswapUSDCToEtherSwap: supported({
						ref: [
							{
								explanation:
									'The approval screen for a swap from ETH to USDC on Uniswap shows the network fee in ETH and in dollars.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-14-trust-wallet-browser-uniswap-swap.png',
								label: 'Trust Wallet browser extension approval screen for a Uniswap swap',
							},
							{
								explanation:
									'A click on the network fee shows the cost of each speed option in ETH and in dollars.',
								file: 'public/references/wallets/trust-wallet/screenshots/2026-12-14-trust-wallet-browser-edit-network-fee.png',
								label: 'Trust Wallet browser extension network fee options for a Uniswap swap',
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
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: nonEmptySet(
									WalletServiceFeeDisplayUnit.FIAT,
									WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								),
							},
						},
					}),
				},
				[Variant.MOBILE]: null,
			},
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
				reproducibleBuilds: notSupportedWithRef({
					ref: [
						{
							explanation:
								'WalletScrutiny cannot rebuild the Trust Wallet mobile apps because their source code is not public.',
							label: 'WalletScrutiny review of the Trust Wallet Android app',
							url: 'https://walletscrutiny.com/android/com.wallet.crypto.trustapp/',
						},
						{
							label: 'WalletScrutiny review of the Trust Wallet iPhone app',
							url: 'https://walletscrutiny.com/iphone/com.sixdays.trust/',
						},
					],
				}),
			},
		},
		walletCall: null,
	},
	variants: {
		[Variant.MOBILE]: true,
		[Variant.BROWSER]: true,
	},
}
