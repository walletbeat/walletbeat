import { minimalsm } from '@/data/contributors/minimalsm'
import { ren2140 } from '@/data/contributors/ren2140'
import { cantina } from '@/data/entities/cantina'
import { certora } from '@/data/entities/certora'
import { code4rena } from '@/data/entities/code4rena'
import { coinbase } from '@/data/entities/coinbase'
import type { SoftwareWallet } from '@/data/software-wallets'
import { coinbaseEip7702ProxyContract } from '@/data/wallet-contracts/coinbase-eip7702-proxy'
import { coinbaseSmartWalletContract } from '@/data/wallet-contracts/coinbase-smart-wallet'
import type { WalletAnalytics } from '@/schema/features'
import { AccountType, TransactionGenerationCapability } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { CollectionPolicy } from '@/schema/features/privacy/data-collection'
import { PrivateTransferTechnology } from '@/schema/features/privacy/transaction-privacy'
import { WalletProfile } from '@/schema/features/profile'
import {
	BugBountyPlatform,
	BugBountyProgramAvailability,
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
import {
	KeyGenerationLocation,
	MultiPartyKeyReconstruction,
} from '@/schema/features/security/keys-handling'
import { PasskeyVerificationLibrary } from '@/schema/features/security/passkey-verification'
import type {
	ContractTransactionWarning,
	ScamUrlWarning,
} from '@/schema/features/security/scam-alerts'
import {
	KeyStorageMechanism,
	SecureRngSource,
} from '@/schema/features/security/security-best-practices'
import {
	BasicBenchmarkTransactions,
	CallDataDisplay,
	ComplexBenchmarkTransactions,
	DataDisplayOptions,
	MessageSigningDetails,
	SimulationBenchmarkTransactions,
	TransactionOutcome,
} from '@/schema/features/security/transaction-legibility'
import {
	BuiltInSwapDefaultApprovalBehavior,
	SpendingApprovalsControl,
} from '@/schema/features/self-sovereignty/permissions-management'
import {
	TransactionSubmissionL2Support,
	TransactionSubmissionL2Type,
} from '@/schema/features/self-sovereignty/transaction-submission'
import {
	featureSupported,
	notSupported,
	notSupportedWithRef,
	supported,
} from '@/schema/features/support'
import { FeeDisplayLevel, FeeType } from '@/schema/features/transparency/fee-display'
import { fullyClosedSource } from '@/schema/features/transparency/license'
import { refNotNecessary, refTodo } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseBrowserExtensionManifest } from '@/tools/manifest-collector/browser-ext-manifest-parser'

import coinbaseWalletRawExtManifest from './manifests/coinbaseWallet/hnfanknocfeofbddgcijnmhnfnkdnaad.manifest.json'

export const coinbaseWallet: SoftwareWallet = {
	metadata: {
		id: 'coinbase-wallet',
		displayName: 'Coinbase Wallet (Formerly Base App)',
		tableName: 'Coinbase Wallet',
		coinspectId: 'coinbase-wallet',
		contributors: [ren2140, minimalsm],
		iconExtension: 'svg',
		lastUpdated: '2026-12-17',
		urls: {
			docs: ['https://docs.base.org/get-started/base'],
			extensions: [
				'https://chromewebstore.google.com/detail/coinbase-wallet-extension/hnfanknocfeofbddgcijnmhnfnkdnaad',
			],
			repositories: [
				'https://github.com/coinbase/smart-wallet',
				'https://github.com/base/account-sdk',
			],
			socials: {
				discord: 'https://discord.com/invite/buildonbase',
				farcaster: 'https://farcaster.xyz/baseapp.base.eth',
				x: 'https://x.com/coinbasewallet',
			},
			websites: ['https://wallet.coinbase.com/'],
		},
	},
	features: {
		accountSupport: {
			// New accounts created via passkey onboarding are ERC-4337 Smart Wallets per https://docs.base.org/base-account/overview/what-is-base-account.
			// Legacy 12-word-recovery-phrase users still hold EOAs; Coinbase is migrating them to Base Accounts.
			defaultAccountType: AccountType.rawErc4337,
			eip7702: supported({
				ref: [
					{
						explanation:
							'Legacy Coinbase Wallet EOA users can be upgraded to smart-wallet behavior via EIP-7702 delegation to the EIP7702Proxy (an ERC-1967 proxy whose implementation can be set to the Coinbase Smart Wallet). The delegation is sponsored by Coinbase on Base mainnet and is performed transparently as part of app interactions. There is no user-facing "upgrade my account" UI in Coinbase Wallet.',
						url: 'https://blog.base.dev/securing-eip-7702-upgrades',
					},
					{
						explanation:
							'Per the Base App team statement, supported account types are "EOA + 7702 delegation / 4337".',
						file: 'public/references/wallets/coinbase-wallet/2026-02-23-questionnaire.md',
						label: 'Base App team statement (2026-02-23)',
					},
				],
				contract: coinbaseEip7702ProxyContract,
				postQuantumMigration: null,
			}),
			eoa: supported({
				ref: 'https://help.coinbase.com/en/wallet/managing-account/wallet-recovery-phrase',
				canExportPrivateKey: true,
				keyDerivation: {
					type: 'BIP32',
					canExportSeedPhrase: true,
					derivationPath: 'BIP44',
					seedPhrase: 'BIP39',
				},
				postQuantumMigration: null,
			}),
			mpc: notSupported,
			rawErc4337: supported({
				ref: {
					explanation:
						'Base Accounts are ERC-4337 Smart Wallets created via passkey onboarding. The user is sole owner by default (passkey held in device secure enclave). Coinbase does not hold a co-owner key per Terms of Service. The underlying contract supports multi-owner via `addOwner`/`removeOwnerAtIndex`, but the mobile app does not expose passkey or owner management UI. Account Management shows only "Sign out". Optional recovery-key setup lives in `keys.coinbase.com` rather than the mobile app.',
					url: 'https://docs.base.org/base-account/overview/what-is-base-account',
				},
				contract: coinbaseSmartWalletContract,
				controllingSharesInSelfCustodyByDefault: 'YES',
				keyRotationTransactionGeneration: TransactionGenerationCapability.RELYING_ON_EXTERNAL_API,
				postQuantumMigration: null,
				tokenTransferTransactionGeneration:
					TransactionGenerationCapability.USING_PROPRIETARY_STANDALONE_APP,
			}),
			safe: notSupported,
		},
		addressResolution: {
			// Verified in the extension (v3.151.1).
			[Variant.BROWSER]: {
				ref: [
					{
						explanation:
							"The extension supports sending funds to ENS names using Coinbase's servers.",
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-ens-recipient.png',
						label: 'Browser extension sending to an ENS name',
					},
					{
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-ens-lookup-capture.png',
						label:
							"Network capture of the browser extension looking up an ENS name through Coinbase's servers",
					},
				],
				chainSpecificAddressing: {
					erc7828: notSupportedWithRef({
						ref: {
							explanation: "The extension doesn't support ERC-7828 names.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-erc7828-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7828 name',
						},
					}),
					erc7831: notSupportedWithRef({
						ref: {
							explanation: "The extension doesn't support ERC-7831 names.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-erc7831-unresolved.png',
							label: 'Browser extension fails to resolve an ERC-7831 name',
						},
					}),
				},
				nonChainSpecificEnsResolution: supported<AddressResolutionData>({
					medium: 'OFFCHAIN',
					offchainDataVerifiability: 'NOT_VERIFIABLE',
					offchainProviderConnection: 'DIRECT_CONNECTION',
				}),
			},
			[Variant.MOBILE]: {
				ref: refTodo,
				// Confirmed in-app (Coinbase Wallet v29.94.123): neither ERC-7828
				// (donations.walletbeat.eth@optimism.eth) nor ERC-7831
				// (donations.walletbeat.eth:optimism:1) resolves in the Send recipient
				// field. No public documentation indicates support for either standard.
				chainSpecificAddressing: {
					erc7828: notSupported,
					erc7831: notSupported,
				},
				nonChainSpecificEnsResolution: supported<AddressResolutionData>({
					medium: 'CHAIN_CLIENT',
				}),
			},
		},
		chainAbstraction: {
			[Variant.BROWSER]: null,
			[Variant.MOBILE]: {
				bridging: {
					builtInBridging: supported({
						ref: refTodo,
						feesLargerThan1bps: {
							feesInvolved: {
								[FeeType.NETWORK_FEE]: true,
								[FeeType.ONCHAIN_APP_FEE]: true,
								[FeeType.WALLET_FEE]: true,
							},
							shownAfterSingleAction: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: null,
							},
							shownByDefault: {
								comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
								units: null,
							},
						},
						risksExplained: 'NOT_IN_UI',
					}),
					suggestedBridging: notSupported,
				},
				crossChainBalances: {
					ref: refTodo, // Source: Base team responses via Fileverse questionnaire (Q7, Q8, Q9)
					ether: supported({
						ref: refTodo,
						crossChainSumView: featureSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					}),
					globalAccountValue: featureSupported,
					perChainAccountValue: featureSupported,
					usdc: supported({
						ref: refTodo,
						crossChainSumView: featureSupported,
						perChainBalanceViewAcrossMultipleChains: featureSupported,
					}),
				},
			},
		},
		chainConfigurability: {
			[Variant.BROWSER]: null,
			[Variant.MOBILE]: notSupported,
		},
		ecosystem: {
			delegation: null,
			frameTransactions: notSupportedWithRef({ ref: refTodo }),
		},
		integration: {
			browser: {
				ref: {
					explanation:
						'The injected provider script of the Chrome Web Store package (`requestProvider.js`, version 3.149.0, `.crx` file SHA-256 `40e8e5ce04bc3266c7a7bda57a80213b441a8af8afabcd0232cf81036ddd0ce6`) exposes an EIP-1193 `request` method and `on`/`removeListener` event subscriptions (EIP-2700). It dispatches `eip6963:announceProvider` with the name "Coinbase Wallet" and the rdns `com.coinbase.wallet`, and announces again on each `eip6963:requestProvider` event (EIP-6963).',
					label: 'Coinbase Wallet extension on the Chrome Web Store',
					lastRetrieved: '2026-10-09',
					url: 'https://chromewebstore.google.com/detail/coinbase-wallet-extension/hnfanknocfeofbddgcijnmhnfnkdnaad',
				},
				'1193': featureSupported,
				'2700': featureSupported,
				'6963': featureSupported,
			},
		},
		licensing: fullyClosedSource,
		// Coinbase is the parent company funding Coinbase Wallet development. Public via
		// direct listing on Nasdaq (COIN, April 2021), so publicOffering captures
		// the public-equity-funded nature. Coinbase Wallet's in-app swap UI displays a
		// separate Coinbase-attributed fee, so transparentConvenienceFees applies.
		// No governance token tied to Coinbase Wallet or Coinbase. SEC filings provide
		// public revenue breakdown.
		monetization: {
			ref: 'https://www.sec.gov/edgar/browse/?CIK=0001679788',
			revenueBreakdownIsPublic: true,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: false,
				publicOffering: true,
				selfFunded: false,
				transparentConvenienceFees: true,
				ventureCapital: false,
			},
		},
		multiAddress: {
			// Verified in the extension (v3.151.1).
			[Variant.BROWSER]: supported({
				ref: [
					{
						explanation: 'The extension has multi-address support.',
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-02-browser-wallet-switcher.png',
						label: 'Address switcher in the browser extension',
					},
					{
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-02-browser-manage-wallets.png',
						label: 'Add address option in the browser extension',
					},
				],
			}),
			// Verified in-app (Coinbase Wallet v29.99.7).
			[Variant.MOBILE]: supported({
				ref: [
					{
						explanation:
							'The wallet picker in Coinbase Wallet lists multiple coexisting wallets with an "Add Wallet" button, and the Add Wallet sheet offers "Create Wallet" (add a multi-chain wallet) and "Import Wallet" (sign into a passkey).',
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-06-19-multi-address-add-wallet-sheet.png',
						label: 'Coinbase Wallet "Add Wallet" sheet: Create Wallet / Import Wallet options',
					},
					{
						explanation:
							'Multiple wallets ("Wallet 5", "Wallet 6") coexist in the picker above the "Add Wallet" button, confirming more than one address per install.',
						file: 'public/references/wallets/coinbase-wallet/screenshots/2026-06-19-multi-address-wallet-list.jpg',
						label: 'Wallet picker in Coinbase Wallet showing multiple coexisting wallets',
					},
				],
			}),
		},
		privacy: {
			// Per direct in-app check (Settings > Privacy & Security, Coinbase Wallet v29.94.123):
			// there is NO toggle to disable crash reporting, diagnostics, or usage
			// analytics. The only data-collection toggle is "Personalized Advertising"
			// (defaulted ON), which reduces ad-related data sharing but does not stop
			// the underlying analytics collection.
			analytics: {
				crashReports: {
					[Variant.BROWSER]: null,
					[Variant.MOBILE]: supported<WalletAnalytics>({
						ref: [
							{
								explanation:
									'Apple App Store privacy label declares "Diagnostics: Crash Data" and performance metrics are collected.',
								url: 'https://apps.apple.com/us/app/base-formerly-coinbase-wallet/id1278383455',
							},
							{
								explanation:
									'No opt-out exists in the Coinbase Wallet Privacy & Security settings as of v29.94.123.',
								url: 'https://wallet.coinbase.com/privacy-policy',
							},
						],
						entity: coinbase,
						policy: CollectionPolicy.ALWAYS,
					}),
				},
				usage: {
					[Variant.BROWSER]: null,
					[Variant.MOBILE]: supported<WalletAnalytics>({
						ref: [
							{
								explanation:
									'Apple App Store privacy label declares Product Interaction (usage data) is collected and linked to identity. It states that it is used for external advertising, developer advertising/marketing, and analytics. The in-app "Personalized Advertising" toggle (defaulted on) reduces sharing, but does not stop the underlying analytics collection.',
								url: 'https://apps.apple.com/us/app/base-formerly-coinbase-wallet/id1278383455',
							},
							{
								explanation:
									'Coinbase privacy policy: in the past 12 months, Coinbase has disclosed identifiers with external analytics providers and advertising partners.',
								url: 'https://wallet.coinbase.com/privacy-policy',
							},
						],
						entity: coinbase,
						policy: CollectionPolicy.ALWAYS,
					}),
				},
			},
			appIsolation: null,
			dataCollection: null,
			defaultL1Rpc: null,
			privacyPolicy: {
				[Variant.BROWSER]: 'https://wallet.coinbase.com/privacy-policy',
				[Variant.MOBILE]: 'https://wallet.coinbase.com/dapp-privacy-policy',
			},
			// Coinbase Wallet ships no built-in privacy features as of v29.94.123. Default
			// transfers are public ERC-20 / ETH sends on Base. Coinbase has signaled
			// future work on private transactions (Iron Fish acquisition, March 2025),
			// but no stealth address, Railgun, Privacy Pools, or Tornado Cash Nova
			// integration is in the app today. Confirmed by direct app testing.
			transactionPrivacy: {
				[Variant.BROWSER]: null,
				[Variant.MOBILE]: {
					defaultFungibleTokenTransferMode: 'PUBLIC',
					[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
					[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
					[PrivateTransferTechnology.PRIVACY_POOLS]: notSupported,
					[PrivateTransferTechnology.RAILGUN]: notSupported,
				},
			},
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: null,
			bugBountyProgram: supported({
				ref: 'https://hackerone.com/coinbase?type=team',
				availability: BugBountyProgramAvailability.ACTIVE,
				coverageBreadth: 'FULL_SCOPE' as const,
				dateStarted: '2014-02-14' as const,
				disclosure: notSupported,
				legalProtections: notSupported,
				platform: BugBountyPlatform.HACKER_ONE,
				rewards: supported({
					currency: 'USD',
					maximum: 1000000,
					minimum: 200,
				}),
				upgradePathAvailable: true,
			}),
			duressResistance: {
				// Verified in the extension (v3.151.1).
				[Variant.BROWSER]: {
					basicUnlock: {
						ref: {
							explanation: 'The extension unlocks with a password.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-02-browser-lock-screen.png',
							label: 'Browser extension lock screen',
						},
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
							[BasicUnlockMechanism.PASSWORD]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.BIOMETRIC]: notSupported,
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
					},
					duressMode: notSupported,
				},
				// Verified in-app (Coinbase Wallet v29.94.123).
				[Variant.MOBILE]: {
					basicUnlock: 'NO_LOCK_MECHANISM',
					duressMode: notSupported,
				},
			},
			hardwareWalletSupport: {
				// Verified in the extension (v3.151.1).
				[Variant.BROWSER]: {
					ref: [
						{
							explanation: 'The extension supports Ledger devices.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-02-browser-manage-wallets.png',
							label: 'Connect Ledger wallet option in the browser extension',
						},
						{
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-02-browser-ledger-connect.png',
							label: 'Ledger connection steps in the browser extension',
						},
					],
					wallets: {
						[HardwareWalletType.LEDGER]: supported<SupportedHardwareWallet>({
							connectionTypes: [HardwareWalletConnection.webHID],
						}),
					},
				},
				[Variant.MOBILE]: {
					ref: refNotNecessary,
					wallets: {},
				},
			},
			// New passkey accounts (rawErc4337 default): WebAuthn passkey generated in
			// the device secure enclave (iOS) / Android Keystore. Legacy 12-word-phrase
			// accounts: BIP39 seed phrase generated locally. Both paths fall under
			// FULLY_ON_USER_DEVICE / NON_MULTIPARTY — keys never leave the device
			// during generation, and there is no key-splitting or threshold scheme.
			keysHandling: {
				ref: [
					{
						explanation:
							'Per Coinbase Help, Smart Wallet passkeys are stored on the device (in the platform passkey store backed by iOS Secure Enclave or Android Keystore). The user retains control of the device-bound credential.',
						url: 'https://help.coinbase.com/en/wallet/getting-started/smart-wallet-passkeys',
					},
					{
						explanation:
							'Per Coinbase Help, legacy 12-word recovery phrase accounts are generated on-device using BIP39. The seed phrase is shown only to the user and stored locally.',
						url: 'https://help.coinbase.com/en/wallet/managing-account/wallet-recovery-phrase',
					},
				],
				keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
				multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
			},
			lightClient: {
				ethereumL1: notSupported,
			},
			passkeyVerification: supported({
				ref: {
					explanation:
						'Coinbase Smart Wallet verifies passkey signatures onchain via `webauthn-sol`, which uses the RIP-7212 precompile when available and falls back to `FreshCryptoLib`.',
					url: 'https://github.com/coinbase/smart-wallet/blob/0fe87f18488fa89b792896d79de3200242778a68/src/CoinbaseSmartWallet.sol#not-line-specific',
				},
				details:
					'Uses base-org/webauthn-sol (built on Daimo WebAuthn.sol). Tries RIP-7212 P-256 precompile first, falls back to FreshCryptoLib.',
				library: PasskeyVerificationLibrary.WEB_AUTHN_SOL,
				libraryUrl: 'https://github.com/base-org/webauthn-sol',
			}),
			// Audits cover the Coinbase Smart Wallet contracts that power Coinbase Wallet passkey-created accounts.
			// Legacy 12-word-recovery-phrase accounts are EOAs and out of scope for these audits.
			postQuantumAccount: null,
			postQuantumRiskWarnings: null,
			publicSecurityAudits: [
				{
					ref: 'https://github.com/coinbase/smart-wallet/blob/0fe87f18488fa89b792896d79de3200242778a68/audits/Cantina-December-2023.pdf#binary-file',
					auditDate: '2024-01-07',
					auditor: cantina,
					codeSnapshot: {
						commit: '2779bed4',
						date: '2023-12-11',
					},
					unpatchedFlaws: 'NONE_FOUND',
					variantsScope: { [Variant.MOBILE]: true },
				},
				{
					ref: 'https://github.com/coinbase/smart-wallet/blob/0fe87f18488fa89b792896d79de3200242778a68/audits/Certora-February-2024.pdf#binary-file',
					auditDate: '2024-02-29',
					auditor: certora,
					codeSnapshot: {
						commit: '7aa092a',
						date: '2024-02-08',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: { [Variant.MOBILE]: true },
				},
				{
					ref: 'https://code4rena.com/reports/2024-03-coinbase',
					auditDate: '2024-05-01',
					auditor: code4rena,
					codeSnapshot: {
						date: '2024-03-14',
					},
					unpatchedFlaws: 'ALL_FIXED',
					variantsScope: { [Variant.MOBILE]: true },
				},
				{
					ref: 'https://github.com/coinbase/smart-wallet/blob/0fe87f18488fa89b792896d79de3200242778a68/audits/Cantina-April-2024.pdf#binary-file',
					auditDate: '2024-04-23',
					auditor: cantina,
					codeSnapshot: {
						commit: '9edcf7f1',
						date: '2024-04-15',
					},
					unpatchedFlaws: 'NONE_FOUND',
					variantsScope: { [Variant.MOBILE]: true },
				},
			],
			scamAlerts: {
				[Variant.BROWSER]: null,
				[Variant.MOBILE]: {
					contractTransactionWarning: supported<ContractTransactionWarning>({
						ref: refTodo,
						contractRegistry: true,
						leaksContractAddress: true,
						leaksUserAddress: true,
						leaksUserIp: true,
						previousContractInteractionWarning: false,
						recentContractWarning: true,
					}),
					scamUrlWarning: supported<ScamUrlWarning>({
						ref: [
							{
								explanation:
									'Coinbase Wallet v30.1.0 issues a `useBlocklistQueryQuery` query to `graphql-base.coinbase.com` on every in-app-browser navigation. The request carries the full visited URL, including path and query string (e.g. `{"domain":"https://example.com/path?leaktest=..."}`), plus a second lookup of the bare origin. Coinbase additionally documents that Coinbase Wallet warns users before they proceed to a flagged site.',
								lastRetrieved: '2026-06-29',
								url: 'https://help.coinbase.com/en/wallet/security/avoiding-crypto-scams',
							},
						],
						leaksUserAddress: false,
						leaksUserIp: true,
						leaksVisitedUrl: 'FULL_URL',
					}),
					sendTransactionWarning: notSupported,
					unlimitedApprovalWarning: null,
				},
			},
			securityBestPractices: {
				browser: {
					ref: {
						explanation:
							'Extension hardening is parsed from the manifest of the Chrome Web Store package (version 3.149.0, `.crx` file SHA-256 `40e8e5ce04bc3266c7a7bda57a80213b441a8af8afabcd0232cf81036ddd0ce6`). Key storage and the randomness source cannot be verified because the extension source code is not public.',
						label: 'Coinbase Wallet extension on the Chrome Web Store',
						lastRetrieved: '2026-10-09',
						url: 'https://chromewebstore.google.com/detail/coinbase-wallet-extension/hnfanknocfeofbddgcijnmhnfnkdnaad',
					},
					browserExtensionHardening: parseBrowserExtensionManifest(coinbaseWalletRawExtManifest),
					keyStorageMechanism: KeyStorageMechanism.NOT_VERIFIABLE,
					secureRng: SecureRngSource.NOT_VERIFIABLE,
				},
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: 'SOURCE_NOT_AVAILABLE',
			},
			transactionLegibility: {
				[Variant.BROWSER]: {
					ref: [
						{
							explanation: "The extension doesn't show the nonce.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-eth-transfer-request.png',
							label: 'Browser extension request from an app to send ETH',
						},
						{
							explanation: "The extension doesn't show the nonce.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-fee-settings.png',
							label: 'Browser extension custom fee settings for an ETH transfer',
						},
						{
							explanation:
								'The extension shows the amount and the recipient when sending an ERC-20 token.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-erc20-transfer.png',
							label: 'Browser extension request for an ERC-20 transfer',
						},
						{
							explanation:
								'The extension shows a truncated NFT collection name and the recipient when sending an ERC-721 token.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-erc721-transfer.png',
							label: 'Browser extension request for an ERC-721 transfer',
						},
						{
							explanation:
								"The extension shows an ERC-1155 token as unknown and doesn't show the amount sent.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-erc1155-transfer.png',
							label: 'Browser extension request for an ERC-1155 transfer',
						},
						{
							explanation:
								"The extension shows the amount and the spender's address when approving USDC, but not the calldata or its digest.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-usdc-approval.png',
							label: 'Browser extension request for a USDC approval',
						},
						{
							explanation:
								"The extension doesn't give you an explicit warning when a transaction will fail.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-failed-transaction.png',
							label: 'Browser extension request for a failing transaction',
						},
						{
							explanation:
								"The extension doesn't warn you if a transaction result can change before it goes through.",
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-nondeterministic-transaction.png',
							label: 'Browser extension request for a nondeterministic transaction',
						},
					],
					erc4361: notSupportedWithRef({
						ref: [
							{
								explanation:
									"The extension shows a sign-in request as plain text and doesn't warn when it's for a different website.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-siwe-domain-mismatch.png',
								label: 'Browser extension sign-in request with a mismatched domain',
							},
						],
					}),
					erc7730: supported({
						ref: [
							{
								explanation:
									"The extension shows the amount and the spender's address when approving USDC, but not the calldata or its digest.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-usdc-approval.png',
								label: 'Browser extension request for a USDC approval',
							},
							{
								explanation: "The extension doesn't accept EIP-5792 batch requests.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-eip5792-test.png',
								label: 'Walletbeat EIP-5792 test results for the browser extension',
							},
							{
								explanation:
									"The extension doesn't show that USDC goes to Aave, or which address the deposit is credited to.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-17-browser-aave-supply.png',
								label: 'Browser extension request for an Aave supply',
							},
							{
								explanation: "The extension doesn't show what a Safe{Wallet} transaction does.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-17-browser-safe-aave-supply.png',
								label: 'Browser extension request for a Safe{Wallet} Aave supply',
							},
							{
								explanation: "The extension doesn't show what a Safe{Wallet} transaction does.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-17-browser-safe-multisend.png',
								label: 'Browser extension request for a batched Safe{Wallet} Aave supply',
							},
						],
						[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
							decoded: DataDisplayOptions.SHOWN_BY_DEFAULT,
						},
						[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
							decoded: DataDisplayOptions.NOT_IN_UI,
						},
						[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
							decoded: DataDisplayOptions.NOT_IN_UI,
						},
						[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
							{
								decoded: DataDisplayOptions.NOT_IN_UI,
							},
						[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
							decoded: DataDisplayOptions.NOT_IN_UI,
						},
					}),
					erc8213: supported({
						ref: [
							{
								explanation:
									'The extension shows an EIP-712 message as raw data, but not its hashes or digest.',
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-eip712-domain.png',
								label: 'Browser extension EIP-712 signature request showing the domain',
							},
							{
								explanation:
									'The extension shows an EIP-712 message as raw data, but not its hashes or digest.',
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-eip712-message.png',
								label: 'Browser extension EIP-712 signature request showing the message',
							},
							{
								explanation:
									"The extension shows the amount and the spender's address when approving USDC, but not the calldata or its digest.",
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-16-browser-usdc-approval.png',
								label: 'Browser extension request for a USDC approval',
							},
						],
						calldataDisplay: {
							[CallDataDisplay.RAW_HEX]: DataDisplayOptions.NOT_IN_UI,
							[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.NOT_IN_UI,
							[CallDataDisplay.FORMATTED]: DataDisplayOptions.NOT_IN_UI,
							[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
						},
						messageSigningLegibility: {
							[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.SHOWN_BY_DEFAULT,
							[MessageSigningDetails.DOMAIN_HASH]: DataDisplayOptions.NOT_IN_UI,
							[MessageSigningDetails.MESSAGE_HASH]: DataDisplayOptions.NOT_IN_UI,
							[MessageSigningDetails.EIP712_DIGEST]: DataDisplayOptions.NOT_IN_UI,
						},
					}),
					transactionDetailsDisplay: {
						chain: DataDisplayOptions.SHOWN_BY_DEFAULT,
						from: DataDisplayOptions.SHOWN_BY_DEFAULT,
						gas: DataDisplayOptions.SHOWN_BY_DEFAULT,
						nonce: DataDisplayOptions.NOT_IN_UI,
						to: DataDisplayOptions.SHOWN_BY_DEFAULT,
						value: DataDisplayOptions.SHOWN_BY_DEFAULT,
					},
					transactionSimulations: supported({
						[BasicBenchmarkTransactions.ETH_TRANSFER]: {
							transactionOutcome: TransactionOutcome.EXPLAINED,
						},
						[BasicBenchmarkTransactions.ZKSYNC_USDC_TRANSFER]: null,
						[BasicBenchmarkTransactions.ERC_20_TRANSFER]: {
							transactionOutcome: TransactionOutcome.EXPLAINED,
						},
						[BasicBenchmarkTransactions.ERC_721_TRANSFER]: {
							transactionOutcome: TransactionOutcome.EXPLAINED,
						},
						[BasicBenchmarkTransactions.ERC_1155_TRANSFER]: {
							transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
						},
						[ComplexBenchmarkTransactions.USDC_APPROVAL]: {
							transactionOutcome: TransactionOutcome.EXPLAINED,
						},
						[ComplexBenchmarkTransactions.AAVE_SUPPLY]: {
							transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
						},
						[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
							transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
						},
						[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]:
							{
								transactionOutcome: TransactionOutcome.NOT_EXPLAINED,
							},
						[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: null,
						[SimulationBenchmarkTransactions.FAILED_TRANSACTION]: {
							failure: 'NOT_DETECTED' as const,
						},
						[SimulationBenchmarkTransactions.NONDETERMINISTIC_TRANSACTION]: {
							nondeterminism: 'STATIC_SINGLE_OUTCOME' as const,
						},
					}),
				},
				[Variant.MOBILE]: null,
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				// Verified in the extension (v3.151.1).
				[Variant.BROWSER]: {
					ref: [
						{
							explanation: 'The extension supports limited approvals.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-swap-review.png',
							label: 'Browser extension swap review for 1 USDC to ETH',
						},
						{
							label: 'Approval of exactly 1 USDC sent by the browser extension for that swap',
							url: 'https://basescan.org/tx/0xb3ec095f4bb92b08dcb85463e8689581b23f44400f520e8d7961f172787840d1',
						},
						{
							explanation: 'The extension supports revoking token and NFT allowances.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-token-allowances.png',
							label: 'Token allowances screen in the browser extension',
						},
						{
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-nft-allowances.png',
							label:
								'NFT allowances in the browser extension, for an ERC-721 and an ERC-1155 collection',
						},
						{
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-erc1155-revoke.png',
							label: 'Browser extension revoking the ERC-1155 allowance',
						},
					],
					approvalsManagement: supported({
						erc1155Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
						erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
						erc721Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
					}),
					builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
				},
				// Verified in-app (Coinbase Wallet v29.94.123).
				[Variant.MOBILE]: {
					ref: [
						{
							explanation:
								'Coinbase Wallet Trade screen for a $1.52 USDC to ETH swap, before tapping "Trade now". No approve step or approval amount is shown to the user here.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-09-09-coinbase-wallet-swap-review.png',
							label: 'Coinbase Wallet Trade screen for a $1.52 USDC to ETH swap',
							lastRetrieved: '2026-09-09',
						},
						{
							explanation:
								'The onchain Approval event emitted for that swap shows value 1524712, 1.524712 USDC (6 decimals), matching the $1.52 swap amount.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-09-09-coinbase-wallet-approve-exact-amount-event.png',
							label:
								'Decoded Approval event log showing a value of 1524712 (1.524712 USDC) for the swap',
							lastRetrieved: '2026-09-09',
						},
					],
					approvalsManagement: supported({
						erc1155Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
						erc20Approvals: SpendingApprovalsControl.CAN_INSPECT_AND_REVOKE,
						erc721Approvals: SpendingApprovalsControl.CANNOT_INSPECT,
					}),
					builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
				},
			},
			transactionSubmission: {
				// Verified in the extension (v3.151.1).
				[Variant.BROWSER]: {
					l1: {
						ref: [
							{
								explanation:
									'The extension sends transactions through custom RPCs, including your own Ethereum node.',
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-ethereum-rpc-localhost.png',
								label: 'Browser extension Ethereum network set to a self-hosted node',
							},
							{
								file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-self-hosted-broadcast-capture.png',
								label: 'Browser extension broadcasting a transaction through a self-hosted node',
							},
							{
								label: 'Transaction broadcast through the self-hosted node',
								url: 'https://etherscan.io/tx/0xc79ca258f7621d5455fddea34c1648faee87464113636120a6f973be17b22fe1',
							},
						],
						selfBroadcastViaDirectGossip: notSupported,
						selfBroadcastViaSelfHostedNode: featureSupported,
					},
					l2: {
						[TransactionSubmissionL2Type.arbitrum]:
							TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
						[TransactionSubmissionL2Type.opStack]:
							TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
						ref: {
							explanation:
								'The extension supports Arbitrum and Base but does not support force inclusion on L1.',
							file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-networks.png',
							label: 'Networks in the browser extension',
						},
					},
				},
				[Variant.MOBILE]: {
					l1: {
						ref: {
							explanation:
								"Coinbase Wallet and `base/account-sdk` are both built by Coinbase. The SDK (open-source) handles externally-initiated transactions for Base accounts and uses `viem`'s HTTP RPC transport. It does not implement Ethereum's `devp2p` protocol.",
							url: 'https://github.com/base/account-sdk/blob/24ab30c1a42a66bde605a43b1a60045b2fd19fec/packages/account-sdk/src/store/chain-clients/utils.ts#not-line-specific',
						},
						selfBroadcastViaDirectGossip: notSupported,
						selfBroadcastViaSelfHostedNode: notSupported,
					},
					l2: {
						[TransactionSubmissionL2Type.arbitrum]:
							TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
						[TransactionSubmissionL2Type.opStack]:
							TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
						ref: {
							explanation:
								'Per the open-source `base/account-sdk` that backs Coinbase Wallet account flows, `SUPPORTED_MAINNET_CHAINS` includes Base, Optimism (both OP Stack), Arbitrum, and Ethereum mainnet (plus several other major chains). The Coinbase Wallet mobile UI confirms multi-L2 support but exposes no force-inclusion flow.',
							url: 'https://github.com/base/account-sdk/blob/24ab30c1a42a66bde605a43b1a60045b2fd19fec/packages/account-sdk/src/store/chain-clients/utils.ts#not-line-specific',
						},
					},
				},
			},
		},
		transparency: {
			operationFees: null,
			orderflowPractices: null,
			releaseTransparency: {
				artifactSigning: notSupported,
				dependencyAgeGate: null,
				dependencyLocking: null,
				dependencySandboxing: null,
				dependencyVulnerabilityScanning: null,
				hasPublicChangelog: notSupported,
				hermeticBuilds: notSupported,
				repositoryChangeControls: null,
				reproducibleBuilds: notSupportedWithRef({
					ref: {
						explanation:
							'WalletScrutiny: "Build cannot be done because the source code is not publicly available."',
						url: 'https://walletscrutiny.com/mobile/org.toshi/',
					},
				}),
			},
		},
		walletCall: {
			// Verified in the extension (v3.151.1).
			[Variant.BROWSER]: notSupportedWithRef({
				ref: {
					explanation: "The extension doesn't accept EIP-5792 batch requests.",
					file: 'public/references/wallets/coinbase-wallet/screenshots/2026-12-10-browser-eip5792-test.png',
					label: 'Walletbeat EIP-5792 test results for the browser extension',
				},
			}),
			[Variant.MOBILE]: supported({
				ref: [
					{
						explanation:
							'Base Account documents EIP-5792 batch transactions via `wallet_sendCalls` with an `atomicRequired` flag ("all calls must succeed or all fail"). Apps check support via `wallet_getCapabilities` (`atomicBatch`).',
						url: 'https://docs.base.org/base-account/improve-ux/batch-transactions',
					},
					{
						explanation:
							'Supporting evidence: the open-source `base/account-sdk` (the SDK applications use for Base Account flows) exposes `wallet_sendCalls` with an `atomicRequired` parameter, with no chain restriction. This shows the interface, but the atomicity guarantee itself comes from the account contract, below.',
						url: 'https://github.com/base/account-sdk/blob/8b1c268d5c99023d78092518506a9507da4c1c6c/packages/account-sdk/src/core/rpc/wallet_sendCalls.ts#not-line-specific',
					},
					{
						explanation:
							'Atomicity is enforced by the Coinbase Smart Wallet contract itself: `executeBatch(Call[])` runs every sub-call in a single transaction via `_call`, which bubbles the revert on any failed sub-call. One failure therefore reverts the whole batch (all-or-nothing). This is the load-bearing guarantee behind the EIP-5792 atomic capability.',
						url: 'https://github.com/coinbase/smart-wallet/blob/9edcf7f174c3ebef100a4400e6a17c746ea521a4/src/CoinbaseSmartWallet.sol#not-line-specific',
					},
					{
						explanation:
							"Live confirmation on Ethereum L1 (2026-06-20, via Walletbeat's own EIP-5792 test page): a `wallet_sendCalls` batch from a Coinbase Wallet account was executed on Ethereum mainnet as an ERC-4337 `UserOperation` through `EntryPoint` v0.6, routed through the account's `executeBatch` (selector `0x34fcd5be`), and succeeded.",
						url: 'https://etherscan.io/tx/0x5d7d80b72125903d6d4df9c7af1b98a3a9b23c0719549ee4b915c1659de8ebda',
					},
				],
				atomicMultiTransactions: featureSupported,
			}),
		},
	},
	variants: {
		[Variant.BROWSER]: true,
		[Variant.MOBILE]: true,
	},
}
