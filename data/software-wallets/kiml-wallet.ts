import { matanKelly } from '@/data/contributors/matan-kelly'
import { alphabet } from '@/data/entities/alphabet'
import { kimlView } from '@/data/entities/kiml-view'
import { oneSignal } from '@/data/entities/onesignal'
import { sentry } from '@/data/entities/sentry'
import type { SoftwareWallet } from '@/data/software-wallets'
import { dokBatchExecutorContract } from '@/data/wallet-contracts/dok-batch-executor'
import type { WalletAnalytics } from '@/schema/features'
import { AccountType } from '@/schema/features/account-support'
import type { AddressResolutionData } from '@/schema/features/privacy/address-resolution'
import { ExposedAccountsBehavior } from '@/schema/features/privacy/app-isolation'
import {
	CollectionPolicy,
	type DataCollection,
	type DataCollectionByEntity,
	DataCollectionPurpose,
	EntityRole,
	MultiAddressPolicy,
	PersonalInfo,
	RegularEndpoint,
	UserFlow,
	WalletInfo,
} from '@/schema/features/privacy/data-collection'
import { PrivateTransferTechnology } from '@/schema/features/privacy/transaction-privacy'
import { WalletProfile } from '@/schema/features/profile'
import { GuardianPolicyType, GuardianType } from '@/schema/features/security/account-recovery'
import {
	BasicUnlockMechanism,
	BasicUnlockMechanismSupport,
} from '@/schema/features/security/duress-resistance'
import {
	KeyGenerationLocation,
	MultiPartyKeyReconstruction,
} from '@/schema/features/security/keys-handling'
import {
	type ScamUrlWarning,
	type SendTransactionWarning,
	type UnlimitedApprovalWarning,
	UnlimitedApprovalWarningBenchmarkSpenders,
} from '@/schema/features/security/scam-alerts'
import {
	KeyStorageMechanism,
	SecureRngSource,
} from '@/schema/features/security/security-best-practices'
import {
	CallDataDisplay,
	ComplexBenchmarkTransactions,
	DataDisplayOptions,
	MessageSigningDetails,
} from '@/schema/features/security/transaction-legibility'
import {
	type ChainConfigurability,
	RpcEndpointConfiguration,
} from '@/schema/features/self-sovereignty/chain-configurability'
import { BuiltInSwapDefaultApprovalBehavior } from '@/schema/features/self-sovereignty/permissions-management'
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
import {
	FeeDisplayLevel,
	FeeType,
	type OperationFeeDisplay,
	WalletServiceFeeDisplayUnit,
} from '@/schema/features/transparency/fee-display'
import { FOSSLicense, LicensingType } from '@/schema/features/transparency/license'
import { OrderflowDisclosureLevel } from '@/schema/features/transparency/orderflow'
import { RepositoryChangeControlState } from '@/schema/features/transparency/release-transparency'
import type { WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { parseMobileManifestJson } from '@/tools/manifest-collector/mobile-manifest-parser'
import { nonEmptySet } from '@/types/utils/non-empty'

import kimlWalletAndroidParsed from './manifests/kimlWallet/android.parsed.json'
import kimlWalletIosParsed from './manifests/kimlWallet/ios.parsed.json'

const mobileTransactionDetailsDisplay = {
	chain: DataDisplayOptions.SHOWN_BY_DEFAULT,
	from: DataDisplayOptions.SHOWN_BY_DEFAULT,
	gas: DataDisplayOptions.SHOWN_BY_DEFAULT,
	nonce: DataDisplayOptions.SHOWN_BY_DEFAULT,
	to: DataDisplayOptions.SHOWN_BY_DEFAULT,
	value: DataDisplayOptions.SHOWN_BY_DEFAULT,
}

const kimlErc4361 = notSupportedWithRef({
	ref: [
		{
			explanation:
				'A personal_sign request, which carries Sign-In with Ethereum messages, is shown as plain text without parsing the sign-in fields or checking the domain.',
			label: 'Mobile message decoding',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/WalletConnectTransactionModal.js#L116-L120',
		},
	],
})

const kimlErc7730 = supported({
	ref: [
		{
			explanation:
				'Calldata is decoded against the ERC-20, ERC-721 and ERC-1155 interfaces, so a USDC approval is decoded and Aave, Safe and MultiSend calls are not.',
			label: 'Calldata decoder',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/evmCalldata.js#L16-L77',
		},
		{
			explanation:
				'Calls the decoder does not recognize get a danger warning with the selector and raw calldata.',
			label: 'Unknown call handling',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/evmTxReview.js#L278-L288',
		},
	],
	[ComplexBenchmarkTransactions.USDC_APPROVAL]: { decoded: DataDisplayOptions.SHOWN_BY_DEFAULT },
	[ComplexBenchmarkTransactions.AAVE_SUPPLY]: { decoded: DataDisplayOptions.NOT_IN_UI },
	[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_SUPPLY_NESTED]: {
		decoded: DataDisplayOptions.NOT_IN_UI,
	},
	[ComplexBenchmarkTransactions.SAFEWALLET_AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
		decoded: DataDisplayOptions.NOT_IN_UI,
	},
	[ComplexBenchmarkTransactions.AAVE_USDC_APPROVE_SUPPLY_BATCH_NESTED_MULTISEND]: {
		decoded: DataDisplayOptions.NOT_IN_UI,
	},
})

const calldataDisplay = {
	[CallDataDisplay.RAW_HEX]: DataDisplayOptions.SHOWN_BY_DEFAULT,
	[CallDataDisplay.COPY_HEX_TO_CLIPBOARD]: DataDisplayOptions.SHOWN_BY_DEFAULT,
	[CallDataDisplay.FORMATTED]: DataDisplayOptions.SHOWN_BY_DEFAULT,
	[CallDataDisplay.CALLDATA_DIGEST]: DataDisplayOptions.NOT_IN_UI,
}

const messageSigningLegibility = {
	[MessageSigningDetails.EIP712_STRUCT]: DataDisplayOptions.SHOWN_BY_DEFAULT,
	[MessageSigningDetails.DOMAIN_HASH]: DataDisplayOptions.NOT_IN_UI,
	[MessageSigningDetails.MESSAGE_HASH]: DataDisplayOptions.NOT_IN_UI,
	[MessageSigningDetails.EIP712_DIGEST]: DataDisplayOptions.NOT_IN_UI,
}

const kimlMobileErc8213 = supported({
	ref: [
		{
			explanation:
				'The review screen shows a risk banner, the decoded method and arguments for token calls, and the raw calldata in a row that copies on tap.',
			label: 'Mobile calldata review',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/WalletConnectTransactionModal.js#L340-L388',
		},
		{
			explanation: 'Typed data is shown as a tree of domain and message fields with a copy button.',
			label: 'Mobile message view',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/WalletConnectTransactionModal.js#L663-L720',
		},
	],
	calldataDisplay,
	messageSigningLegibility,
})

const kimlBackendRegister: WithRef<DataCollectionByEntity> = {
	ref: [
		{
			explanation:
				'Creating or importing a wallet registers its addresses with the wallet backend, together with an identifier for the app install.',
			label: 'Wallet registration',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/dokApi.js#L17-L45',
		},
		{
			explanation:
				'Addresses are sent as hashes, which can be matched against addresses seen onchain.',
			label: 'Address hashing',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/utils/common.js#L26-L46',
		},
		{
			explanation: 'Registration is sent when a wallet is created or imported.',
			label: 'Registration call',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSlice.js#L385-L398',
		},
	],
	byEntity: kimlView,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: { type: MultiAddressPolicy.SINGLE_REQUEST_WITH_MULTIPLE_ADDRESSES },
	},
	purposes: [DataCollectionPurpose.ACCOUNT_SIGNUP],
	role: EntityRole.OPERATOR,
}

const kimlBackendLaunch: WithRef<DataCollectionByEntity> = {
	ref: [
		{
			explanation:
				'At launch the app loads the coin list and network settings from the wallet backend.',
			label: 'Launch requests',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/main.js#L366-L367',
		},
		{
			explanation:
				'On iOS, backend requests carry an app integrity identifier that stays the same for the install.',
			label: 'Integrity headers',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/utils/apiIntegrity.js#L372-L379',
		},
	],
	byEntity: kimlView,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: null,
	},
	purposes: [DataCollectionPurpose.ASSET_METADATA],
	role: EntityRole.OPERATOR,
}

const kimlRpcServiceRefs = [
	{
		explanation:
			'Balances and transactions go through the wallet RPC service first, and through public RPCs only if it is unavailable. A custom RPC replaces both.',
		label: 'Wallet RPC service',
		url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L885-L901',
	},
	{
		explanation: 'The RPC service runs on the wallet backend.',
		label: 'RPC service host',
		url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/rpcUrls/rpcSession.js#L31-L42',
	},
]

const kimlChainLookup: WithRef<DataCollectionByEntity> = {
	ref: kimlRpcServiceRefs,
	byEntity: kimlView,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
		[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
		[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: { type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY },
	},
	purposes: [DataCollectionPurpose.CHAIN_DATA_LOOKUP, DataCollectionPurpose.TOKEN_PRICE_LOOKUP],
	role: EntityRole.OPERATOR,
}

const kimlChainSend: WithRef<DataCollectionByEntity> = {
	ref: kimlRpcServiceRefs,
	byEntity: kimlView,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
		[WalletInfo.ASSETS]: CollectionPolicy.ALWAYS,
		[WalletInfo.BALANCE]: CollectionPolicy.ALWAYS,
		[WalletInfo.MEMPOOL_TRANSACTIONS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: { type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY },
	},
	purposes: [
		DataCollectionPurpose.CHAIN_DATA_LOOKUP,
		DataCollectionPurpose.GAS_QUOTE,
		DataCollectionPurpose.TRANSACTION_BROADCAST,
	],
	role: EntityRole.OPERATOR,
}

const kimlSwapQuote: WithRef<DataCollectionByEntity> = {
	ref: [
		{
			explanation: 'Swap quotes are fetched from the wallet backend with the sending address.',
			label: 'Swap quote',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/exchange/exchangeSlice.js#L107-L131',
		},
		{
			explanation: 'Creating a swap also sends the receiving address and a wallet identifier.',
			label: 'Swap creation',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/exchange/exchangeSlice.js#L302-L317',
		},
	],
	byEntity: kimlView,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: { type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY },
	},
	purposes: [DataCollectionPurpose.SWAP_QUOTE],
	role: EntityRole.OPERATOR,
}

const sentryRefs = [
	{
		explanation: 'Sentry starts at launch in every release build, with no user setting.',
		label: 'Sentry setup',
		url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/index.js#L114-L117',
	},
	{
		explanation: 'Events and logs carry an identifier for the app install.',
		label: 'Sentry user ID',
		url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/services/logger/index.js#L216-L224',
	},
]

const sentryLaunch: WithRef<DataCollectionByEntity> = {
	ref: sentryRefs,
	byEntity: sentry,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		[WalletInfo.USER_ACTIONS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: null,
	},
	purposes: [DataCollectionPurpose.ANALYTICS],
	role: EntityRole.OPERATOR,
}

const sentrySend: WithRef<DataCollectionByEntity> = {
	ref: [
		...sentryRefs,
		{
			explanation:
				'Each send is logged with its transaction hash, which links it to the sending address onchain.',
			label: 'Log of each send',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSlice.js#L2104-L2108',
		},
	],
	byEntity: sentry,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		[WalletInfo.ACCOUNT_ADDRESS]: CollectionPolicy.ALWAYS,
		[WalletInfo.USER_ACTIONS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: { type: MultiAddressPolicy.ACTIVE_ADDRESS_ONLY },
	},
	purposes: [DataCollectionPurpose.ANALYTICS],
	role: EntityRole.OPERATOR,
}

const sentryConnect: WithRef<DataCollectionByEntity> = {
	ref: [
		...sentryRefs,
		{
			explanation: 'Each WalletConnect connection logs the app name and URL.',
			label: 'App connection log',
			url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/walletconnect.js#L273-L280',
		},
	],
	byEntity: sentry,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		[WalletInfo.USER_ACTIONS]: CollectionPolicy.ALWAYS,
		[WalletInfo.WALLET_CONNECTED_DOMAINS]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: null,
	},
	purposes: [DataCollectionPurpose.ANALYTICS],
	role: EntityRole.OPERATOR,
}

const oneSignalLaunch: WithRef<DataCollectionByEntity> = {
	ref: [
		{
			explanation:
				'OneSignal sends push notifications and has no other use. Its SDK starts at every launch, so OneSignal receives the IP address of each install.',
			label: 'Push notification setup',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/utils/onesignal.js#L8-L38',
		},
		{
			explanation:
				'The app links its device ID to OneSignal only after the user allows notifications.',
			label: 'Device link after notification permission',
			url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/main.js#L486-L491',
		},
	],
	byEntity: oneSignal,
	dataCollection: {
		[PersonalInfo.IP_ADDRESS]: CollectionPolicy.ALWAYS,
		[PersonalInfo.TRACKING_IDENTIFIER]: CollectionPolicy.ALWAYS,
		endpoint: RegularEndpoint,
		multiAddress: null,
	},
	purposes: [DataCollectionPurpose.ANALYTICS],
	role: EntityRole.OPERATOR,
}

const kimlSendFlow = { collected: [kimlChainSend, sentrySend] }

const kimlDataCollection: DataCollection = {
	[UserFlow.INSTALL]: { collected: [kimlBackendLaunch, sentryLaunch, oneSignalLaunch] },
	[UserFlow.ONBOARDING_NEW]: {
		collected: [kimlBackendRegister, kimlChainLookup, sentryLaunch],
		publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
	},
	[UserFlow.ONBOARDING_IMPORT]: {
		collected: [kimlBackendRegister, kimlChainLookup, sentryLaunch],
		publishedOnchain: 'NO_DATA_PUBLISHED_ONCHAIN',
	},
	[UserFlow.SEND_ETHER]: kimlSendFlow,
	[UserFlow.SEND_USDC]: kimlSendFlow,
	[UserFlow.NATIVE_SWAP]: { collected: [kimlSwapQuote, kimlChainSend, sentrySend] },
	[UserFlow.MAKE_TRANSACTION]: kimlSendFlow,
	[UserFlow.APP_CONNECTION]: { collected: [sentryConnect] },
}

export const kimlWallet: SoftwareWallet = {
	metadata: {
		id: 'kiml-wallet',
		displayName: 'KIML Wallet',
		tableName: 'KIML Wallet',
		coinspectId: null,
		contributors: [matanKelly],
		iconExtension: 'svg',
		lastUpdated: '2026-12-05',
		urls: {
			androidManifestXml:
				'https://raw.githubusercontent.com/KM-opensource-crypto-wallet/mobile_app/c9d2d09b757d0284737cb8895208d2aeb1b6e477/android/app/src/main/AndroidManifest.xml',
			appstore: 'https://apps.apple.com/app/kiml-wallet/id6746929530',
			iosInfoPlist:
				'https://raw.githubusercontent.com/KM-opensource-crypto-wallet/mobile_app/c9d2d09b757d0284737cb8895208d2aeb1b6e477/ios/kimlwallet/Info.plist',
			others: [
				{
					label: 'Android APK download',
					url: 'https://kimlwallet.com',
				},
			],
			repositories: [
				'https://github.com/KM-opensource-crypto-wallet/mobile_app',
				'https://github.com/KM-opensource-crypto-wallet/web_wallet',
				'https://github.com/KM-opensource-crypto-wallet/blockchains',
			],
			socials: {
				linkedin: 'https://www.linkedin.com/company/kimlwallet',
				telegram: 'https://t.me/kiml_wallet_community',
				x: 'https://x.com/KIMLWallet',
			},
			webapps: ['https://app.kimlwallet.com'],
			websites: ['https://kimlwallet.com'],
		},
	},
	features: {
		accountSupport: {
			[Variant.MOBILE]: {
				defaultAccountType: AccountType.eoa,
				eip7702: supported({
					ref: [
						{
							explanation:
								'Each chain lists the contract that batch transactions delegate the account to.',
							label: 'Batch contract configuration',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/config/config.js#L89-L92',
						},
						{
							explanation:
								'The wallet signs an authorization only for the configured contract or the zero address.',
							label: 'Authorization signer',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L302-L317',
						},
						{
							explanation:
								'In-app batches and `wallet_sendCalls` requests are sent as one type 4 transaction that carries the authorization.',
							label: 'Batch transaction',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L2170-L2225',
						},
					],
					contract: dokBatchExecutorContract,
				}),
				eoa: supported({
					ref: [
						{
							explanation:
								'The wallet derives accounts from a standard BIP39 seed phrase on the BIP44 path.',
							label: 'Mobile Ethereum derivation',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/ios/EthereumCoin.swift#L14-L41',
						},
						{
							explanation: 'The recovery phrase can be viewed in Settings after a password check.',
							label: 'Show seed phrase',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/auth/VerifyLoginScreen/index.js#L68-L77',
						},
						{
							explanation:
								'The private key of an address can be copied from the send screen after confirmation.',
							label: 'Copy private key',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/SendScreen/index.js#L164-L176',
						},
					],
					canExportPrivateKey: true,
					keyDerivation: {
						type: 'BIP32',
						canExportSeedPhrase: true,
						derivationPath: 'BIP44',
						seedPhrase: 'BIP39',
					},
				}),
				mpc: notSupported,
				rawErc4337: notSupported,
				safe: notSupported,
			},
		},
		addressResolution: {
			ref: [
				{
					explanation:
						'The send screen tries name resolution when the input is not a valid address.',
					label: 'Recipient resolution',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/recipientAddress.js#L18-L38',
				},
				{
					explanation: 'ENS names are resolved onchain through the wallet Ethereum RPC.',
					label: 'ENS lookup',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L936-L949',
				},
				{
					explanation: 'Name resolution is turned on for the Ethereum chain.',
					label: 'Ethereum name support',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/config/config.js#L78-L78',
				},
			],
			chainSpecificAddressing: {
				erc7828: notSupportedWithRef({
					ref: {
						explanation: 'Names with a chain suffix, such as `name@chain`, are not supported.',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/recipientAddress.js#L24-L33',
					},
				}),
				erc7831: notSupportedWithRef({
					ref: {
						explanation: 'Chain-specific addresses in the ERC-7831 format are not supported.',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/recipientAddress.js#L24-L33',
					},
				}),
			},
			nonChainSpecificEnsResolution: supported<AddressResolutionData>({ medium: 'CHAIN_CLIENT' }),
		},
		chainAbstraction: {
			bridging: {
				builtInBridging: supported({
					ref: [
						{
							explanation:
								'The Exchange screen requests quotes between assets on different chains.',
							label: 'Cross-chain exchange quotes',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/exchange/exchangeSlice.js#L107-L142',
						},
					],
					feesLargerThan1bps: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: true,
						},
						shownAfterSingleAction: 'NO_ACTION_POSSIBLE',
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
						},
					},
					risksExplained: 'NOT_IN_UI',
				}),
				suggestedBridging: notSupported,
			},
			crossChainBalances: {
				ref: [
					{
						explanation: 'The wallet list shows each wallet total value summed across all chains.',
						label: 'Wallet total balance',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/index.js#L1206-L1217',
					},
					{
						explanation: 'Each coin row shows one chain balance and tokens carry a chain label.',
						label: 'Per-chain coin rows',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/CoinItem/CoinItem.js#L110-L135',
					},
				],
				ether: {
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				},
				globalAccountValue: featureSupported,
				perChainAccountValue: notSupported,
				usdc: {
					crossChainSumView: notSupported,
					perChainBalanceViewAcrossMultipleChains: featureSupported,
				},
			},
		},
		chainConfigurability: supported<WithRef<ChainConfigurability>>({
			ref: [
				{
					explanation:
						'Settings › Custom RPC sets the endpoint for a supported chain, per wallet, once a wallet exists.',
					label: 'Custom RPC screen',
					url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Settings/AddCustomRPC/index.js#L35-L53',
				},
				{
					explanation:
						'Only chains the app supports can be configured. Custom chains cannot be added.',
					label: 'Fixed chain list',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/rpcService.js#L15-L43',
				},
				{
					explanation: 'A custom RPC becomes the only endpoint for that wallet and chain.',
					label: 'Custom RPC replaces every default',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L288-L293',
				},
				{
					explanation:
						'When the coin list cannot be fetched from the wallet backend, the app uses a built-in list of default coins to create, import, or restore a wallet.',
					label: 'Built-in coin list',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/67fc757fe90ec7feeb226f39cd28b1cd1842fa85/redux/currency/currencySelectors.js#L6-L12',
				},
				{
					explanation:
						'Creating or importing a wallet from a recovery phrase does not wait for the wallet backend. The address registration call runs in the background and its failure is ignored.',
					label: 'Backend registration does not block',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/67fc757fe90ec7feeb226f39cd28b1cd1842fa85/redux/wallets/walletsSlice.js#L426-L432',
				},
				{
					explanation:
						'Importing a single private key needs the wallet backend to look up the coin, so that import fails when only the RPC is reachable. Recovery phrase import does not.',
					label: 'Private key import needs the backend',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/67fc757fe90ec7feeb226f39cd28b1cd1842fa85/redux/wallets/walletsSlice.js#L329-L336',
				},
				{
					explanation:
						'The gas price comes from the block explorer when it is reachable, and from the RPC fee data otherwise.',
					label: 'Gas price falls back to the RPC',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/67fc757fe90ec7feeb226f39cd28b1cd1842fa85/cryptoChain/chains/EVMChain.js#L446-L456',
				},
			],
			customChainRpcEndpoint: notSupported,
			l1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
				withNoConnectivityExceptL1RPCEndpoint: {
					accountCreation: featureSupported,
					accountImport: featureSupported,
					erc20BalanceLookup: featureSupported,
					erc20TokenSend: featureSupported,
					etherBalanceLookup: featureSupported,
				},
			}),
			nonL1: supported({
				rpcEndpointConfiguration: RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS,
			}),
		}),
		ecosystem: {
			delegation: {
				[Variant.MOBILE]: {
					duringEOACreation: 'NO',
					duringEOAImport: 'NO',
					duringFirst7702Operation: supported({
						type: 'DELEGATION_BUNDLED_WITH_OTHER_OPERATIONS',
						nonDelegationTransactionDetailsIdenticalToNormalFlow: true,
					}),
					fee: { crossChainGas: notSupported, walletSponsored: notSupported },
				},
			},
		},
		integration: {
			browser: 'NOT_A_BROWSER_WALLET',
		},
		licensing: {
			type: LicensingType.SEPARATE_CORE_CODE_LICENSE_VS_WALLET_CODE_LICENSE,
			coreLicense: {
				ref: {
					explanation:
						'The shared chain, signing, and vault code that the app builds from is licensed under GPL-3.0.',
					url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/67fc757fe90ec7feeb226f39cd28b1cd1842fa85/LICENSE#not-line-specific',
				},
				license: FOSSLicense.GPL_3_0,
			},
			walletAppLicense: {
				[Variant.MOBILE]: {
					ref: {
						explanation: 'The mobile app repository is licensed under GPL-3.0.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/LICENSE#not-line-specific',
					},
					license: FOSSLicense.GPL_3_0,
				},
			},
		},
		monetization: {
			ref: [
				{
					explanation:
						'The swap confirmation lists the amounts, the network fee, and the provider. The referral share that the wallet gets from the provider is not listed.',
					label: 'Swap confirmation',
					url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/Transfer/index.js#L859-L929',
				},
				{
					explanation: 'The terms do not mention a swap fee or provider commission.',
					label: 'Terms and conditions',
					url: 'https://kimlwallet.com/terms',
				},
			],
			revenueBreakdownIsPublic: false,
			strategies: {
				donations: false,
				ecosystemGrants: false,
				governanceTokenLowFloat: false,
				governanceTokenMostlyDistributed: false,
				hiddenConvenienceFees: true,
				publicOffering: false,
				selfFunded: true,
				transparentConvenienceFees: false,
				ventureCapital: false,
			},
		},
		multiAddress: featureSupported,
		privacy: {
			analytics: {
				crashReports: supported<WalletAnalytics>({
					ref: sentryRefs,
					entity: sentry,
					policy: CollectionPolicy.ALWAYS,
				}),
				usage: supported<WalletAnalytics>({
					ref: [
						{
							explanation: 'Wallet creation and import are logged to Sentry.',
							label: 'Wallet creation log',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSlice.js#L386-L391',
						},
						{
							explanation: 'Each send is logged with its chain, token, and transaction hash.',
							label: 'Log of each send',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSlice.js#L2104-L2108',
						},
						{
							explanation: 'Each WalletConnect connection logs the app name and URL.',
							label: 'App connection log',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/walletconnect.js#L273-L280',
						},
					],
					entity: sentry,
					policy: CollectionPolicy.ALWAYS,
				}),
			},
			appIsolation: {
				createInAppConnectionFlow: notSupported,
				erc7846WalletConnect: notSupported,
				ethAccounts: supported({
					ref: [
						{
							explanation:
								'The connection request only offers the coins of the currently selected wallet.',
							label: 'Current wallet only',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSelector.js#L184-L186',
						},
						{
							explanation:
								'Each chain shares the wallet address. There is no account picker and no option to create a new account.',
							label: 'One account per chain',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/walletConnectSession.js#L129-L173',
						},
					],
					defaultBehavior: ExposedAccountsBehavior.ACTIVE_ACCOUNT_ONLY,
				}),
				useAppSpecificLastConnectedAddresses: notSupported,
			},
			dataCollection: kimlDataCollection,
			privacyPolicy: 'https://kimlwallet.com/privacy-policy',
			transactionPrivacy: {
				defaultFungibleTokenTransferMode: 'PUBLIC',
				[PrivateTransferTechnology.STEALTH_ADDRESSES]: notSupported,
				[PrivateTransferTechnology.TORNADO_CASH_NOVA]: notSupported,
				[PrivateTransferTechnology.PRIVACY_POOLS]: notSupported,
				[PrivateTransferTechnology.RAILGUN]: notSupported,
			},
		},
		profile: WalletProfile.GENERIC,
		security: {
			accountRecovery: {
				drills: notSupportedWithRef({
					ref: [
						{
							explanation:
								'The home screen asks once per wallet to back up the recovery phrase, only if it is not backed up yet.',
							label: 'Recovery phrase reminder',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/HomeScreen/index.js#L399-L403',
						},
						{
							explanation:
								'Closing the reminder records the wallet as asked, so it never asks again.',
							label: 'Reminder dismissal',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/HomeScreen/index.js#L619-L626',
						},
					],
				}),
				guardianRecovery: supported({
					ref: [
						{
							explanation: 'Settings opens the option to back up wallets to Google Drive.',
							label: 'Google Drive backup',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Settings/index.js#L468-L489',
						},
						{
							explanation:
								'The backup holds each selected wallet with its recovery phrase and private keys.',
							label: 'Contents of the backup',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Settings/BackupRestore/BackupWallets.js#L204-L228',
						},
						{
							explanation: 'The encrypted file is stored in the Google Drive app data folder.',
							label: 'Upload to Google Drive',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/utils/googleDriveBackup.js#L493-L508',
						},
						{
							explanation:
								'The backup is encrypted with AES-256-GCM under a key derived with PBKDF2-SHA256 (100,000 rounds) from the backup password.',
							label: 'Encryption of the backup',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/c9d2d09b757d0284737cb8895208d2aeb1b6e477/src/utils/googleDriveBackup.js#L272-L337',
						},
					],
					minimumGuardianPolicy: {
						type: GuardianPolicyType.SECRET_SPLIT_ACROSS_GUARDIANS,
						descriptionMarkdown:
							'The wallet encrypts the recovery phrase and private keys with AES-256-GCM, under a key derived with PBKDF2 from a backup password the user creates for the backup. This password is separate from the wallet password. The result is stored in the Google Drive app folder of the user. Restoring needs the Google account and the backup password.',
						optionalGuardians: [
							{
								type: GuardianType.USER_EXTERNAL_ACCOUNT,
								description: 'Google Drive account',
								entity: alphabet,
							},
						],
						optionalGuardiansMinimumConfigurable: 1,
						optionalGuardiansMinimumNeededForRecovery: 1,
						requiredGuardians: [{ type: GuardianType.WALLET_PASSWORD }],
						secretReconstitution: 'CLIENT_SIDE',
					},
				}),
			},
			bugBountyProgram: notSupported,
			duressResistance: {
				[Variant.MOBILE]: {
					basicUnlock: {
						ref: [
							{
								explanation: 'The app opens on a sign in screen that requires the wallet password.',
								label: 'Sign in screen',
								url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/65251f7cc18b19029bdb9ca4909868690691ab2c/src/components/LoginComponent/index.js#L278-L341',
							},
							{
								explanation: 'Fingerprint or face unlock is an optional setting.',
								label: 'Biometric login setting',
								url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/65251f7cc18b19029bdb9ca4909868690691ab2c/src/screens/main/Settings/index.js#L285-L300',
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
					duressMode: notSupportedWithRef({
						ref: [
							{
								explanation:
									'The app has one wallet password and no second duress PIN or password at the sign in screen. Hidden wallets are only left out of the wallet list after the normal password unlock.',
								label: 'Wallet list',
								url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Wallets/index.js#L85-L88',
							},
							{
								explanation:
									'A hidden wallet appears again when its secret code is typed into the wallet search after sign in.',
								label: 'Secret code reveal',
								url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Wallets/index.js#L210-L220',
							},
						],
					}),
				},
			},
			hardwareWalletSupport: {
				ref: [
					{
						explanation:
							'The app depends on no Ledger, Trezor, Keystone, or QR signing library. The Ledger option under custom derivation only derives accounts from the app recovery phrase.',
						label: 'App dependencies',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/package.json#L38-L222',
					},
					{
						explanation: 'The Android app requests no Bluetooth or USB permission.',
						label: 'Android permissions',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/android/app/src/main/AndroidManifest.xml#L3-L8',
					},
				],
				wallets: {},
			},
			keysHandling: {
				[Variant.MOBILE]: {
					ref: [
						{
							explanation: 'The iOS app generates the recovery phrase on the device.',
							label: 'iOS phrase generation',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/ios/CustomMethods.swift#L105-L115',
						},
						{
							explanation: 'The Android app generates the recovery phrase on the device.',
							label: 'Android phrase generation',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/android/app/src/main/java/com/coinswallet/NativeKeygenModule.java#L84-L95',
						},
					],
					keyGeneration: KeyGenerationLocation.FULLY_ON_USER_DEVICE,
					multipartyKeyReconstruction: MultiPartyKeyReconstruction.NON_MULTIPARTY,
				},
			},
			lightClient: {
				ethereumL1: notSupportedWithRef({
					ref: [
						{
							explanation:
								'Ethereum state is read through RPC providers with no light client verification.',
							label: 'RPC provider',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L602-L635',
						},
						{
							explanation:
								'Ethereum is read through the wallet RPC service and public RPC providers.',
							label: 'Ethereum endpoints',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/config/config.js#L5-L19',
						},
					],
				}),
			},
			passkeyVerification: notSupported,
			publicSecurityAudits: [],
			scamAlerts: {
				contractTransactionWarning: notSupportedWithRef({
					ref: {
						explanation:
							'Transaction review rates calldata, such as unknown selectors, contract creation, and unlimited approvals. It checks no contract registry, prior interaction, or deployment age.',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/evmTxReview.js#L266-L330',
					},
				}),
				scamUrlWarning: supported<ScamUrlWarning>({
					ref: [
						{
							explanation:
								'The WalletConnect Verify result is mapped to scam, domain mismatch, verified, or unknown.',
							label: 'Verify mapping',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/walletConnectVerify.js#L13-L31',
						},
						{
							explanation:
								'A flagged or mismatched domain needs an acknowledgment before a connection is approved.',
							label: 'Connection warning',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/WalletConnectRequestModal.js#L170-L174',
						},
						{
							explanation:
								'The WalletConnect SDK checks the signed attestation on the device. Only requests without one trigger a lookup by hash.',
							label: 'WalletConnect Verify',
							url: 'https://github.com/WalletConnect/walletconnect-monorepo/blob/a451d9fb3982b3ad0f1ad09d0bcfb3565cf99ab7/packages/core/src/controllers/verify.ts#L115-L138',
						},
					],
					leaksUserAddress: false,
					leaksUserIp: true,
					leaksVisitedUrl: 'NO',
				}),
				sendTransactionWarning: supported<SendTransactionWarning>({
					ref: [
						{
							explanation:
								'A recipient that looks like a past recipient or an address book entry, but is a different address, is flagged on the device.',
							label: 'Address poisoning check',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/addressPoisoning.js#L38-L92',
						},
						{
							explanation: 'The send flow holds the send until the user confirms the warning.',
							label: 'Send warning',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/hooks/useSendFundsForm.js#L79-L108',
						},
					],
					addressPoisoningDetection: true,
					leaksRecipient: false,
					leaksUserAddress: false,
					leaksUserIp: false,
					newRecipientWarning: false,
					userWhitelist: false,
				}),
				unlimitedApprovalWarning: supported<UnlimitedApprovalWarning>({
					ref: {
						explanation:
							'Unlimited token approvals are flagged as dangerous and need an acknowledgment, whatever the spender.',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/helper/evmTxReview.js#L237-L314',
					},
					leaksSpenderAddress: false,
					leaksUserAddress: false,
					leaksUserIp: false,
					warnsOnUnlimitedApproval: {
						[UnlimitedApprovalWarningBenchmarkSpenders.CONTRACT_NOT_INTERACTED_BEFORE]:
							featureSupported,
						[UnlimitedApprovalWarningBenchmarkSpenders.PINK_PHISHING_ADDRESS]: featureSupported,
						[UnlimitedApprovalWarningBenchmarkSpenders.PUBLIC_EOA]: featureSupported,
						[UnlimitedApprovalWarningBenchmarkSpenders.RECENTLY_DEPLOYED_CONTRACT]:
							featureSupported,
						[UnlimitedApprovalWarningBenchmarkSpenders.UNISWAP_V3_ROUTER]: featureSupported,
					},
				}),
			},
			securityBestPractices: {
				browser: 'NOT_A_BROWSER_EXTENSION',
				desktop: 'NOT_A_DESKTOP_APP',
				mobile: {
					ref: [
						{
							explanation:
								'The encrypted secrets are kept in the iOS Keychain and the Android Keystore.',
							label: 'Secure store',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/security/secureStore.js#L1-L37',
						},
						{
							explanation:
								'The recovery phrase is generated with the secure random number generator of the operating system.',
							label: 'Phrase generation',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/ios/CustomMethods.swift#L105-L115',
						},
						{
							explanation:
								'The secrets are encrypted with AES-256-GCM. The encryption key is wrapped with a key that PBKDF2-SHA256 derives from the wallet password in 600,000 iterations.',
							label: 'Vault encryption',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/security/vaultCore.js#L29-L33',
						},
					],
					keyStorageMechanism: KeyStorageMechanism.HARDWARE_SECURITY_MODULE,
					mobileAppHardening: parseMobileManifestJson(kimlWalletAndroidParsed, kimlWalletIosParsed),
					secureRng: SecureRngSource.OS_CSPRNG,
				},
			},
			transactionLegibility: {
				[Variant.MOBILE]: {
					ref: [
						{
							explanation:
								'The confirmation screen of a USDT transfer on Ethereum mainnet. It shows the amount and its dollar value, the chain, the token, the sender, the recipient, the estimated and maximum fee, the gas price and the nonce before the user confirms.',
							file: 'public/references/wallets/kiml-wallet/screenshots/2026-12-05-kiml-wallet-ios-erc20-transfer-confirmation.png',
							label: 'KIML Wallet confirmation screen for an ERC-20 transfer',
						},
					],
					erc4361: kimlErc4361,
					erc7730: kimlErc7730,
					erc8213: kimlMobileErc8213,
					transactionDetailsDisplay: mobileTransactionDetailsDisplay,
					transactionSimulations: notSupported,
				},
			},
		},
		selfSovereignty: {
			permissionsManagement: {
				ref: [
					{
						explanation:
							'The app checks the allowance only for the swap in progress. There is no list of existing approvals and no revoke option.',
						label: 'Only the current swap spender is read',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L3330-L3362',
					},
					{
						explanation:
							'The swap approval sheet always opens on the Manual option, which approves only the swap amount. Unlimited is an opt-in choice.',
						label: 'Approval sheet opens on Manual',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/AllowanceInfoSheet/index.js#L235-L244',
					},
					{
						explanation: 'Only the Unlimited choice approves the maximum amount.',
						label: 'Manual approves the swap amount',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/exchange/exchangeSlice.js#L646-L649',
					},
				],
				approvalsManagement: notSupported,
				builtInSwapApprovals: BuiltInSwapDefaultApprovalBehavior.MINIMAL_AMOUNT,
			},
			transactionSubmission: {
				l1: {
					ref: [
						{
							explanation: 'With a custom RPC set, transactions are sent only to that RPC.',
							label: 'Broadcast goes to the custom RPC',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L885-L901',
						},
						{
							explanation:
								'Transactions are broadcast through RPC endpoints, not directly to the peer-to-peer network.',
							label: 'RPC broadcast only',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L837-L848',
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
					ref: [
						{
							explanation: 'Arbitrum is a supported chain.',
							label: 'Arbitrum chain',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/config/config.js#L335-L359',
						},
						{
							explanation: 'Optimism, Base, and Ink are supported OP Stack chains.',
							label: 'OP Stack chains',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/config/config.js#L279-L303',
						},
						{
							explanation:
								'L2 transactions are sent to that L2 RPC endpoints. The wallet cannot submit them through Ethereum.',
							label: 'No force inclusion',
							url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L288-L293',
						},
					],
				},
			},
		},
		transparency: {
			operationFees: {
				builtInErc20Swap: supported<OperationFeeDisplay>({
					ref: {
						explanation:
							'The swap confirmation shows the network fee and the amount received. The provider fee and the referral share that the wallet gets are folded into the quote and not listed.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/Transfer/index.js#L859-L929',
					},
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: true,
						},
						shownAfterSingleAction: 'NO_ACTION_POSSIBLE',
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
						},
					},
				}),
				erc20L1Transfer: supported<OperationFeeDisplay>({
					ref: {
						explanation:
							'The send confirmation shows the estimated and maximum network fee in ETH, and the maximum total in fiat.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/Transfer/index.js#L301-L333',
					},
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: 'NO_ACTION_POSSIBLE',
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								WalletServiceFeeDisplayUnit.FIAT,
							),
						},
					},
				}),
				ethL1Transfer: supported<OperationFeeDisplay>({
					ref: {
						explanation:
							'The send confirmation shows the estimated and maximum network fee in ETH, and the maximum total in fiat.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/Transfer/index.js#L792-L831',
					},
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: false,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: 'NO_ACTION_POSSIBLE',
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.COMPREHENSIVE,
							units: nonEmptySet(
								WalletServiceFeeDisplayUnit.TOKEN_AMOUNT,
								WalletServiceFeeDisplayUnit.FIAT,
							),
						},
					},
				}),
				uniswapUSDCToEtherSwap: supported<OperationFeeDisplay>({
					ref: {
						explanation:
							'A swap requested by an app shows the network fee and the maximum total. Fees taken by the app itself are not listed.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/components/WalletConnectTransactionModal.js#L831-L847',
					},
					fees: {
						feesInvolved: {
							[FeeType.NETWORK_FEE]: true,
							[FeeType.ONCHAIN_APP_FEE]: true,
							[FeeType.WALLET_FEE]: false,
						},
						shownAfterSingleAction: 'NO_ACTION_POSSIBLE',
						shownByDefault: {
							comprehensiveness: FeeDisplayLevel.AGGREGATED,
							units: nonEmptySet(WalletServiceFeeDisplayUnit.TOKEN_AMOUNT),
						},
					},
				}),
			},
			orderflowPractices: {
				disclosure: {
					ref: {
						explanation:
							'The send confirmation shows fees and the total, with nothing about where the transaction is sent.',
						url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/src/screens/main/Home/Transfer/index.js#L301-L333',
					},
					afterSingleAction: OrderflowDisclosureLevel.NONE,
					byDefault: OrderflowDisclosureLevel.NONE,
				},
				practicesPage: notSupported,
				userCanRemoveAuctioning: supported({
					ref: {
						explanation:
							'A custom RPC replaces the default endpoints, so transactions go only to the endpoint the user chooses.',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/cryptoChain/chains/EVMChain.js#L288-L293',
					},
				}),
			},
			releaseTransparency: {
				artifactSigning: {
					[Variant.MOBILE]: notSupportedWithRef({
						ref: {
							explanation:
								'Release builds are signed with the store signing keys. No signatures, checksums, or build attestations are published.',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/codemagic.yaml#L10-L19',
						},
					}),
				},
				dependencyAgeGate: notSupported,
				dependencyLocking: {
					[Variant.MOBILE]: supported({
						ref: {
							explanation:
								'Release builds install dependencies with `yarn install --frozen-lockfile`, so they fail if `yarn.lock` does not match.',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/6e71a111df2feaf18a708c651ac4bd210244edd0/codemagic.yaml#L28-L34',
						},
					}),
				},
				dependencySandboxing: notSupported,
				dependencyVulnerabilityScanning: notSupported,
				hasPublicChangelog: {
					[Variant.MOBILE]: supported({
						ref: {
							explanation:
								'The repo has a `CHANGELOG.md` file that lists each merged change by month with its pull request.',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/blob/c9d2d09b757d0284737cb8895208d2aeb1b6e477/CHANGELOG.md#not-line-specific',
						},
					}),
				},
				hermeticBuilds: notSupported,
				repositoryChangeControls: {
					[Variant.MOBILE]: {
						ref: {
							explanation:
								'A ruleset on the default branch requires a pull request with one approving review and a code owner review. It also blocks force pushes and branch deletion.',
							label: 'Main branch',
							url: 'https://github.com/KM-opensource-crypto-wallet/mobile_app/rules/5132226',
						},
						branchDeletionBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
						forcePushBlocked: RepositoryChangeControlState.VERIFIABLY_PRESENT,
						requiredChecks: RepositoryChangeControlState.VERIFIABLY_ABSENT,
						requiredReview: RepositoryChangeControlState.VERIFIABLY_PRESENT,
						tagsImmutable: RepositoryChangeControlState.VERIFIABLY_ABSENT,
					},
				},
				reproducibleBuilds: notSupported,
			},
		},
		walletCall: {
			[Variant.MOBILE]: supported({
				ref: [
					{
						explanation:
							'The `wallet_getCapabilities` method reports atomic batching as supported on chains with a batch contract.',
						label: 'Capabilities request',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/walletconnect.js#L383-L400',
					},
					{
						explanation:
							'The `wallet_getCallsStatus` method reads the batch receipt from the chain it was sent on.',
						label: 'Calls status request',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/service/walletconnect.js#L206-L230',
					},
					{
						explanation:
							'The `wallet_sendCalls` method sends one atomic EIP-7702 batch transaction.',
						label: 'Send calls request',
						url: 'https://github.com/KM-opensource-crypto-wallet/blockchains/blob/d6d6b21ed7f499e824fc3a2cf36cbdee776b4939/redux/wallets/walletsSlice.js#L1425-L1460',
					},
				],
				atomicMultiTransactions: featureSupported,
			}),
		},
	},
	variants: {
		[Variant.MOBILE]: true,
	},
}
