import { prefixError } from '@/types/errors'
import { isNonNull, type Nullable, type NullableObject } from '@/types/utils/nullable'

import type { Entity } from './entity'
import type { AccountSupport } from './features/account-support'
import type { ChainAbstraction } from './features/ecosystem/chain-abstraction'
import type { DelegationHandling } from './features/ecosystem/delegation-handling'
import type { FrameTransactionSupport } from './features/ecosystem/frame-transactions'
import type { AppConnectionSupport } from './features/ecosystem/hw-app-connection-support'
import {
	notApplicableWalletIntegration,
	type WalletCallIntegration,
	type WalletIntegration,
} from './features/ecosystem/integration'
import type { PostQuantumMigration } from './features/ecosystem/post-quantum-migration'
import type { AddressResolution } from './features/privacy/address-resolution'
import type { AppIsolation as AppIsolation } from './features/privacy/app-isolation'
import type { CollectionPolicy, DataCollection } from './features/privacy/data-collection'
import type { DefaultL1RpcConfiguration } from './features/privacy/default-l1-rpc'
import type { HardwarePrivacySupport } from './features/privacy/hardware-privacy'
import type { TransactionPrivacy } from './features/privacy/transaction-privacy'
import type { WalletProfile } from './features/profile'
import type { AccountRecovery } from './features/security/account-recovery'
import type { BugBountyProgramImplementation } from './features/security/bug-bounty-program'
import type { DuressResistance } from './features/security/duress-resistance'
import type { FirmwareSupport } from './features/security/firmware'
import type { HardwareWalletSupport } from './features/security/hardware-wallet-support'
import type { KeysHandlingSupport } from './features/security/keys-handling'
import type { EthereumL1LightClientSupport } from './features/security/light-client'
import type { PasskeyVerificationImplementation } from './features/security/passkey-verification'
import type { PostQuantumAccount } from './features/security/post-quantum-account'
import type { PostQuantumRiskWarnings } from './features/security/post-quantum-risk-warnings'
import type { ScamAlerts } from './features/security/scam-alerts'
import type { SecureElementSupport } from './features/security/secure-element'
import type { SecurityAudit } from './features/security/security-audits'
import type { SecurityBestPracticesData } from './features/security/security-best-practices'
import type { SupplyChainDIYSupport } from './features/security/supply-chain-diy'
import type { SupplyChainFactorySupport } from './features/security/supply-chain-factory'
import type {
	HardwareTransactionLegibilityImplementation,
	SoftwareTransactionLegibilityImplementation,
} from './features/security/transaction-legibility'
import type { UserSafetySupport } from './features/security/user-safety'
import type { ChainConfigurability } from './features/self-sovereignty/chain-configurability'
import type { InteroperabilitySupport } from './features/self-sovereignty/interoperability'
import type { PermissionsManagementSupport } from './features/self-sovereignty/permissions-management'
import type { TransactionSubmission } from './features/self-sovereignty/transaction-submission'
import type { Support } from './features/support'
import type { BasicOperationFees } from './features/transparency/fee-display'
import {
	type ResolvedWalletLicensing,
	resolveWalletLicense,
	type WalletLicensing,
} from './features/transparency/license'
import type { MaintenanceSupport } from './features/transparency/maintenance'
import type { Monetization } from './features/transparency/monetization'
import type { OrderflowPractices } from './features/transparency/orderflow'
import type {
	ArtifactSigning,
	ArtifactSigningDetails,
	ArtifactSigningPayload,
	DependencyAgeGate,
	DependencyLocking,
	DependencySandboxing,
	DependencyVulnerabilityScanning,
	HasPublicChangelog,
	HermeticBuilds,
	RepositoryChangeControls,
	ReproducibleBuilds,
} from './features/transparency/release-transparency'
import type { ReputationSupport } from './features/transparency/reputation'
import type { WithRef } from './reference'
import {
	type AtLeastOneTrueVariant,
	type ResolvedFeature,
	resolveFeature,
	type Variant,
	type VariantFeature,
} from './variants'
import { variantToWalletType, type WalletType } from './wallet-types'

export type WalletAnalytics = WithRef<{
	/** Where analytics data goes. */
	entity: Entity

	/** Analytics data collection policy. */
	policy: Exclude<CollectionPolicy, CollectionPolicy.NEVER>
}>

/**
 * A set of features about any type of wallet.
 *
 * None of the fields in this type should be marked as possibly `undefined`.
 * If you want to add a new field, you need to add it to all existing wallets,
 * even if unrated (i.e. `null`).
 */
export interface WalletBaseFeatures {
	/**
	 * The profile of the wallet, determining the use-cases and audience
	 * that it is meant for. This has impact on which attributes are relevant
	 * to it, and which attributes it is exempt from.
	 * This is *not* per-variant, because users would not expect that a single
	 * wallet would fulfill different use-cases depending on which variant of
	 * the wallet they install.
	 */
	profile: WalletProfile

	/** Security features. */
	security: {
		/**
		 * Public security audits the wallet has gone through.
		 * If never audited, this should be an empty array, as 'null' represents
		 * the fact that we haven't checked whether there have been any audit.
		 */
		publicSecurityAudits: SecurityAudit[] | null

		/** Bug bounty program implementation */
		bugBountyProgram: VariantFeature<Support<BugBountyProgramImplementation>>

		/** Transaction legibility features. */
		transactionLegibility: VariantFeature<
			HardwareTransactionLegibilityImplementation | SoftwareTransactionLegibilityImplementation
		>

		/** Light clients. */
		lightClient: {
			/** Light client used for Ethereum L1. */
			ethereumL1: VariantFeature<Support<WithRef<EthereumL1LightClientSupport>>>
		}

		/** How can users of the wallet recover their account? */
		accountRecovery: VariantFeature<AccountRecovery>

		/**
		 * Duress resistance features, covering both basic lock-screen
		 * protection and dedicated duress-PIN mechanisms (decoy wallet or
		 * self-destruct-and-forward).
		 *
		 */
		duressResistance: VariantFeature<DuressResistance>

		/** How are secret keys handled? */
		keysHandling: VariantFeature<WithRef<KeysHandlingSupport>>

		/** Security best practices. */
		securityBestPractices: SecurityBestPracticesData | null
	}

	/** Privacy features. */
	privacy: {
		/**
		 * Data collection information.
		 * See `resources/docs/wallet-testing/data-collection/data-collection.md` for how to collect this.
		 */
		dataCollection: VariantFeature<DataCollection>

		/** Privacy policy URL of the wallet. */
		privacyPolicy: VariantFeature<string>

		/** Transaction privacy features. */
		transactionPrivacy: VariantFeature<TransactionPrivacy>

		/**
		 * Wallet analytics collectors and consent policy.
		 * Use `NOT_SUPPORTED` when a type of analytics is not used by the wallet.
		 */
		analytics: {
			/** Product analytics / UI usage tracking telemetry. */
			usage: VariantFeature<Support<WalletAnalytics>>

			/** Crash and error reporting telemetry. */
			crashReports: VariantFeature<Support<WalletAnalytics>>
		}
	}

	/** Self-sovereignty features. */
	selfSovereignty: object // Expanded in subtypes.

	/** Transparency features. */
	transparency: {
		/** Information on how fees are displayed for basic operations. */
		operationFees: VariantFeature<Nullable<BasicOperationFees>>

		/** Release transparency features. */
		releaseTransparency: {
			artifactSigning: VariantFeature<Support<WithRef<Nullable<ArtifactSigningPayload>>>>
			dependencyLocking: VariantFeature<DependencyLocking>
			dependencySandboxing: VariantFeature<DependencySandboxing>
			dependencyVulnerabilityScanning: VariantFeature<DependencyVulnerabilityScanning>
			hasPublicChangelog: VariantFeature<HasPublicChangelog>
			hermeticBuilds: VariantFeature<HermeticBuilds>
			repositoryChangeControls: VariantFeature<Nullable<RepositoryChangeControls>>
			reproducibleBuilds: VariantFeature<ReproducibleBuilds>
		}
	}

	/** Which types of accounts the wallet supports. */
	accountSupport: VariantFeature<AccountSupport>

	/** Does the wallet support more than one Ethereum address? */
	multiAddress: VariantFeature<Support>

	/**
	 * License of the wallet.
	 * Variant specificity handled internally to `WalletLicense` type.
	 */
	licensing: WalletLicensing

	/** The monetization model of the wallet. */
	monetization: VariantFeature<Monetization>
}

/**
 * A set of features for any software wallet.
 *
 * None of the fields in this type should be marked as possibly `undefined`.
 * If you want to add a new field, you need to add it to all existing wallets,
 * even if unrated (i.e. `null`). Use a `NO_*` sentinel or empty array when the
 * answer is known to be "none". See the `/data` encoding rule in
 * `resources/docs/contribute/wallet-data/wallet-data.md`.
 */
export type WalletSoftwareFeatures = WalletBaseFeatures & {
	security: WalletBaseFeatures['security'] & {
		/** Support for alerting the user about potential scams. */
		scamAlerts: VariantFeature<Nullable<ScamAlerts>>

		/** Hardware wallet support */
		hardwareWalletSupport: VariantFeature<HardwareWalletSupport>

		/** Passkey verification implementation */
		passkeyVerification: VariantFeature<Support<PasskeyVerificationImplementation>>

		/** Support for accounts controlled by a post-quantum signature scheme. */
		postQuantumAccount: VariantFeature<Support<WithRef<PostQuantumAccount>>>

		/** Warnings about the risks of moving away from ECDSA signatures. */
		postQuantumRiskWarnings: VariantFeature<Support<WithRef<PostQuantumRiskWarnings>>>

		transactionLegibility: WalletBaseFeatures['security']['transactionLegibility'] &
			VariantFeature<SoftwareTransactionLegibilityImplementation>
	}

	/** Privacy features. */
	privacy: WalletBaseFeatures['privacy'] & {
		/** Does the wallet isolate data between apps? */
		appIsolation: VariantFeature<Nullable<AppIsolation>>

		/** The RPC endpoints that the wallet uses for Ethereum L1 by default. */
		defaultL1Rpc: VariantFeature<DefaultL1RpcConfiguration>
	}

	/** Self-sovereignty features. */
	selfSovereignty: WalletBaseFeatures['selfSovereignty'] & {
		/** Describes the set of options for submitting transactions. */
		transactionSubmission: VariantFeature<Nullable<TransactionSubmission>>
		permissionsManagement: VariantFeature<PermissionsManagementSupport>
	}

	/** Ecosystem features. */
	ecosystem: {
		/** EIP-7702 delegation handling. */
		delegation: VariantFeature<DelegationHandling>

		/** Support for EIP-8141 frame transactions. */
		frameTransactions: VariantFeature<FrameTransactionSupport>

		/** Migration of existing EOAs to post-quantum accounts. */
		postQuantumMigration: VariantFeature<
			Support<WithRef<PostQuantumMigration>> | 'ALWAYS_POST_QUANTUM'
		>
	}

	/** Level of configurability for chains. */
	chainConfigurability: VariantFeature<Support<WithRef<Nullable<ChainConfigurability>>>>

	/** Integration inside browsers, mobile phones, etc. */
	integration: WalletIntegration

	/** How the wallet resolves Ethereum addresses. */
	addressResolution: VariantFeature<Nullable<WithRef<AddressResolution>>>

	/** How well does the wallet abstract over chains? */
	chainAbstraction: VariantFeature<Nullable<ChainAbstraction>>

	transparency: WalletBaseFeatures['transparency'] & {
		/** Orderflow auctioning disclosure and practices page. */
		orderflowPractices: VariantFeature<Nullable<OrderflowPractices>>

		releaseTransparency: WalletBaseFeatures['transparency']['releaseTransparency'] & {
			/** Minimum age of dependency releases that routine updates adopt. */
			dependencyAgeGate: VariantFeature<DependencyAgeGate>
		}
	}

	/**
	 * EIP-5792: Wallet Call API support.
	 * The wallet must support all of the following calls:
	 * - wallet_sendCalls
	 * - wallet_getCallsStatus
	 * - wallet_showCallsStatus
	 * - wallet_getCapabilities
	 *
	 * Wallets may implement EIP-5792 via WalletConnect, injected provider in
	 * an in-app browser, deep links, or custom SDKs.
	 */
	walletCall: VariantFeature<Support<WithRef<WalletCallIntegration>>>
}

/**
 * Type predicate for WalletSoftwareFeatures.
 */
export function isWalletSoftwareFeatures(
	baseFeatures: WalletBaseFeatures,
): baseFeatures is WalletSoftwareFeatures {
	return Object.hasOwn(baseFeatures, 'chainConfigurability')
}

/**
 * A set of features for any hardware wallet.
 *
 * None of the fields in this type should be marked as possibly `undefined`.
 * If you want to add a new field, you need to add it to all existing wallets,
 * even if unrated (i.e. `null`). Use a `NO_*` sentinel or empty array when the
 * answer is known to be "none". See the `/data` encoding rule in
 * `resources/docs/contribute/wallet-data/wallet-data.md`.
 */
export type WalletHardwareFeatures = WalletBaseFeatures & {
	security: WalletBaseFeatures['security'] & {
		firmware: VariantFeature<FirmwareSupport>
		supplyChainDIY: VariantFeature<SupplyChainDIYSupport>
		supplyChainFactory: VariantFeature<SupplyChainFactorySupport>
		userSafety: VariantFeature<UserSafetySupport>
		/** Secure element support */
		secureElement: VariantFeature<Support<SecureElementSupport>>
		transactionLegibility: WalletBaseFeatures['security']['transactionLegibility'] &
			VariantFeature<HardwareTransactionLegibilityImplementation>
	}
	privacy: WalletBaseFeatures['privacy'] & {
		hardwarePrivacy: VariantFeature<HardwarePrivacySupport>
	}
	selfSovereignty: WalletBaseFeatures['selfSovereignty'] & {
		interoperability: VariantFeature<InteroperabilitySupport>
	}
	transparency: WalletBaseFeatures['transparency'] & {
		reputation: VariantFeature<ReputationSupport>
		maintenance: VariantFeature<MaintenanceSupport>
	}
	appConnectionSupport: VariantFeature<AppConnectionSupport>
}

/**
 * Type predicate for WalletHardwareFeatures.
 */
export function isWalletHardwareFeatures(
	baseFeatures: WalletBaseFeatures,
): baseFeatures is WalletHardwareFeatures {
	return Object.hasOwn(baseFeatures.security, 'firmware')
}

/**
 * Type predicate for WalletEmbeddedFeatures.
 */
export function isWalletEmbeddedFeatures(
	baseFeatures: WalletBaseFeatures,
): baseFeatures is WalletEmbeddedFeatures {
	return (
		!isWalletSoftwareFeatures(baseFeatures) &&
		!isWalletHardwareFeatures(baseFeatures) &&
		Object.hasOwn(baseFeatures.security, 'passkeyVerification')
	)
}
/**
 * A set of features for any embedded wallet.
 *
 * None of the fields in this type should be marked as possibly `undefined`.
 * If you want to add a new field, you need to add it to all existing wallets,
 * even if unrated (i.e. `null`). Use a `NO_*` sentinel or empty array when the
 * answer is known to be "none". See the `/data` encoding rule in
 * `resources/docs/contribute/wallet-data/wallet-data.md`.
 */
export type WalletEmbeddedFeatures = WalletBaseFeatures & {
	security: WalletBaseFeatures['security'] & {
		passkeyVerification: VariantFeature<Support<PasskeyVerificationImplementation>>
	}
	transparency: WalletBaseFeatures['transparency'] & {
		/** Orderflow auctioning disclosure and practices page. */
		orderflowPractices: VariantFeature<Nullable<OrderflowPractices>>

		releaseTransparency: WalletBaseFeatures['transparency']['releaseTransparency'] & {
			/** Minimum age of dependency releases that routine updates adopt. */
			dependencyAgeGate: VariantFeature<DependencyAgeGate>
		}
	}
}

/**
 * A set of features about a specific wallet variant.
 * All features are resolved to a single variant here.
 */
export interface ResolvedFeatures {
	/**
	 * The wallet variant which was used to resolve the feature tree.
	 */
	variant: Variant

	/**
	 * The type of the wallet.
	 * This is a shorthand for `variantToWalletType(variant)`, meant to be used
	 * for easy filtering in attribute evaluation code.
	 */
	type: WalletType

	/** The profile of the wallet. */
	profile: WalletProfile

	security: {
		scamAlerts: ResolvedFeature<ScamAlerts>
		publicSecurityAudits: SecurityAudit[] | null
		lightClient: {
			ethereumL1: ResolvedFeature<Support<WithRef<EthereumL1LightClientSupport>>>
		}
		hardwareWalletSupport: ResolvedFeature<HardwareWalletSupport>
		transactionLegibility: ResolvedFeature<
			HardwareTransactionLegibilityImplementation | SoftwareTransactionLegibilityImplementation
		>
		passkeyVerification: ResolvedFeature<Support<PasskeyVerificationImplementation>>
		postQuantumAccount: ResolvedFeature<Support<WithRef<PostQuantumAccount>>>
		postQuantumRiskWarnings: ResolvedFeature<Support<WithRef<PostQuantumRiskWarnings>>>
		bugBountyProgram: ResolvedFeature<Support<BugBountyProgramImplementation>>
		firmware: ResolvedFeature<FirmwareSupport>
		keysHandling: ResolvedFeature<WithRef<KeysHandlingSupport>>
		securityBestPractices: ResolvedFeature<SecurityBestPracticesData>
		supplyChainDIY: ResolvedFeature<SupplyChainDIYSupport>
		supplyChainFactory: ResolvedFeature<SupplyChainFactorySupport>
		userSafety: ResolvedFeature<UserSafetySupport>
		accountRecovery: ResolvedFeature<AccountRecovery>
		duressResistance: ResolvedFeature<DuressResistance>
	}
	privacy: {
		analytics: {
			usage: ResolvedFeature<Support<WalletAnalytics>>
			crashReports: ResolvedFeature<Support<WalletAnalytics>>
		}
		dataCollection: ResolvedFeature<DataCollection>
		privacyPolicy: ResolvedFeature<string>
		hardwarePrivacy: ResolvedFeature<HardwarePrivacySupport>
		transactionPrivacy: ResolvedFeature<TransactionPrivacy>
		appIsolation: ResolvedFeature<AppIsolation>
		defaultL1Rpc: ResolvedFeature<DefaultL1RpcConfiguration>
	}
	selfSovereignty: {
		transactionSubmission: ResolvedFeature<TransactionSubmission>
		interoperability: ResolvedFeature<InteroperabilitySupport>
		permissionsManagement: ResolvedFeature<PermissionsManagementSupport>
	}
	transparency: {
		operationFees: ResolvedFeature<BasicOperationFees>
		orderflowPractices: ResolvedFeature<OrderflowPractices>
		reputation: ResolvedFeature<ReputationSupport>
		maintenance: ResolvedFeature<MaintenanceSupport>
		releaseTransparency: {
			artifactSigning: ResolvedFeature<ArtifactSigning>
			dependencyAgeGate: ResolvedFeature<DependencyAgeGate>
			dependencyLocking: ResolvedFeature<DependencyLocking>
			dependencySandboxing: ResolvedFeature<DependencySandboxing>
			dependencyVulnerabilityScanning: ResolvedFeature<DependencyVulnerabilityScanning>
			hasPublicChangelog: ResolvedFeature<HasPublicChangelog>
			hermeticBuilds: ResolvedFeature<HermeticBuilds>
			repositoryChangeControls: ResolvedFeature<RepositoryChangeControls>
			reproducibleBuilds: ResolvedFeature<ReproducibleBuilds>
		}
	}
	ecosystem: {
		frameTransactions: ResolvedFeature<FrameTransactionSupport>
		postQuantumMigration: ResolvedFeature<
			Support<WithRef<PostQuantumMigration>> | 'ALWAYS_POST_QUANTUM'
		>
	}
	chainAbstraction: ResolvedFeature<ChainAbstraction>
	chainConfigurability: ResolvedFeature<Support<WithRef<ChainConfigurability>>>
	accountSupport: ResolvedFeature<AccountSupport>
	multiAddress: ResolvedFeature<Support>
	integration: WalletIntegration
	walletCall: ResolvedFeature<Support<WithRef<WalletCallIntegration>>>
	addressResolution: ResolvedFeature<WithRef<AddressResolution>>
	licensing: ResolvedWalletLicensing
	monetization: ResolvedFeature<Monetization>
	appConnectionSupport: ResolvedFeature<AppConnectionSupport>
}

/** Resolve a set of features according to the given variant. */
export function resolveFeatures(
	features: WalletBaseFeatures,
	expectedVariants: AtLeastOneTrueVariant,
	variant: Variant,
): ResolvedFeatures {
	const resolveFeat = <F>(
		featureName: string,
		feature: VariantFeature<F>,
		expectedVariants: AtLeastOneTrueVariant,
		variant: Variant,
	): ResolvedFeature<F> => {
		try {
			return resolveFeature<F>(feature, expectedVariants, variant)
		} catch (e) {
			throw prefixError(`Feature ${featureName}`, e)
		}
	}
	const nullable = <F extends NullableObject>(
		obj: ResolvedFeature<Nullable<F>>,
	): ResolvedFeature<F> => {
		return isNonNull<F>(obj) ? obj : null
	}
	const baseFeat = <F>(
		featureName: string,
		featureFn: (baseFeatures: WalletBaseFeatures) => VariantFeature<F>,
	): ResolvedFeature<F> =>
		resolveFeat<F>(featureName, featureFn(features), expectedVariants, variant)

	const softwareFeat = <F>(
		featureName: string,
		featureFn: (softwareFeatures: WalletSoftwareFeatures) => VariantFeature<F>,
	): ResolvedFeature<F> => {
		if (!isWalletSoftwareFeatures(features)) {
			return null
		}

		return resolveFeat<F>(featureName, featureFn(features), expectedVariants, variant)
	}
	const hardwareFeat = <F>(
		featureName: string,
		featureFn: (hardwareFeatures: WalletHardwareFeatures) => VariantFeature<F>,
	): ResolvedFeature<F> => {
		if (!isWalletHardwareFeatures(features)) {
			return null
		}

		return resolveFeat<F>(featureName, featureFn(features), expectedVariants, variant)
	}

	const embeddedFeat = <F>(
		featureName: string,
		featureFn: (embeddedFeatures: WalletEmbeddedFeatures) => VariantFeature<F>,
	): ResolvedFeature<F> => {
		if (!isWalletEmbeddedFeatures(features)) {
			return null
		}

		return resolveFeat<F>(featureName, featureFn(features), expectedVariants, variant)
	}

	return {
		variant,
		type: variantToWalletType(variant),
		profile: features.profile,
		security: {
			scamAlerts: nullable(
				softwareFeat('security.scamAlerts', features => features.security.scamAlerts),
			),
			publicSecurityAudits:
				features.security.publicSecurityAudits === null
					? null
					: features.security.publicSecurityAudits.filter(
							audit =>
								audit.variantsScope === 'ALL_VARIANTS' || audit.variantsScope[variant] === true,
						),
			lightClient: {
				ethereumL1: softwareFeat(
					'security.lightClient.ethereumL1',
					features => features.security.lightClient.ethereumL1,
				),
			},
			hardwareWalletSupport: softwareFeat(
				'security.hardwareWalletSupport',
				features => features.security.hardwareWalletSupport,
			),
			transactionLegibility: baseFeat(
				'security.transactionLegibility',
				features => features.security.transactionLegibility,
			),
			passkeyVerification:
				embeddedFeat(
					'security.passkeyVerification',
					features => features.security.passkeyVerification,
				) ??
				softwareFeat(
					'security.passkeyVerification',
					features => features.security.passkeyVerification,
				),
			postQuantumAccount: softwareFeat(
				'security.postQuantumAccount',
				features => features.security.postQuantumAccount,
			),
			postQuantumRiskWarnings: softwareFeat(
				'security.postQuantumRiskWarnings',
				features => features.security.postQuantumRiskWarnings,
			),
			bugBountyProgram: baseFeat(
				'security.bugBountyProgram',
				features => features.security.bugBountyProgram,
			),
			firmware: hardwareFeat('security.firmware', features => features.security.firmware),
			keysHandling: baseFeat('security.keysHandling', features => features.security.keysHandling),
			supplyChainDIY: hardwareFeat(
				'security.supplyChainDIY',
				features => features.security.supplyChainDIY,
			),
			securityBestPractices: features.security.securityBestPractices,
			supplyChainFactory: hardwareFeat(
				'security.supplyChainFactory',
				features => features.security.supplyChainFactory,
			),
			userSafety: hardwareFeat('security.userSafety', features => features.security.userSafety),
			accountRecovery: baseFeat(
				'security.accountRecovery',
				features => features.security.accountRecovery,
			),
			duressResistance: baseFeat(
				'security.duressResistance',
				features => features.security.duressResistance,
			),
		},
		privacy: {
			analytics: {
				usage: baseFeat('privacy.analytics.usage', features => features.privacy.analytics.usage),
				crashReports: baseFeat(
					'privacy.analytics.crashReports',
					features => features.privacy.analytics.crashReports,
				),
			},
			dataCollection: baseFeat(
				'privacy.dataCollection',
				features => features.privacy.dataCollection,
			),
			privacyPolicy: baseFeat('privacy.privacyPolicy', features => features.privacy.privacyPolicy),
			hardwarePrivacy: hardwareFeat(
				'privacy.hardwarePrivacy',
				features => features.privacy.hardwarePrivacy,
			),
			transactionPrivacy: baseFeat(
				'privacy.transactionPrivacy',
				features => features.privacy.transactionPrivacy,
			),
			appIsolation: nullable(
				softwareFeat('privacy.appIsolation', features => features.privacy.appIsolation),
			),
			defaultL1Rpc: softwareFeat('privacy.defaultL1Rpc', features => features.privacy.defaultL1Rpc),
		},
		selfSovereignty: {
			transactionSubmission: nullable(
				softwareFeat(
					'selfSovereignty.transactionSubmission',
					features => features.selfSovereignty.transactionSubmission,
				),
			),
			permissionsManagement: softwareFeat(
				'selfSovereignty.permissionsManagement',
				features => features.selfSovereignty.permissionsManagement,
			),
			interoperability: hardwareFeat(
				'selfSovereignty.interoperability',
				features => features.selfSovereignty.interoperability,
			),
		},
		transparency: {
			operationFees: nullable(
				baseFeat('transparency.operationFees', features => features.transparency.operationFees),
			),
			orderflowPractices: nullable(
				embeddedFeat(
					'transparency.orderflowPractices',
					features => features.transparency.orderflowPractices,
				) ??
					softwareFeat(
						'transparency.orderflowPractices',
						features => features.transparency.orderflowPractices,
					),
			),
			reputation: hardwareFeat(
				'transparency.reputation',
				features => features.transparency.reputation,
			),
			maintenance: hardwareFeat(
				'transparency.maintenance',
				features => features.transparency.maintenance,
			),
			releaseTransparency: {
				artifactSigning: nullable<Support<ArtifactSigningDetails>>(
					baseFeat(
						'transparency.releaseTransparency.artifactSigning',
						features => features.transparency.releaseTransparency.artifactSigning,
					),
				),
				dependencyAgeGate:
					embeddedFeat(
						'transparency.releaseTransparency.dependencyAgeGate',
						features => features.transparency.releaseTransparency.dependencyAgeGate,
					) ??
					softwareFeat(
						'transparency.releaseTransparency.dependencyAgeGate',
						features => features.transparency.releaseTransparency.dependencyAgeGate,
					),
				dependencyLocking: baseFeat(
					'transparency.releaseTransparency.dependencyLocking',
					features => features.transparency.releaseTransparency.dependencyLocking,
				),
				dependencySandboxing: baseFeat(
					'transparency.releaseTransparency.dependencySandboxing',
					features => features.transparency.releaseTransparency.dependencySandboxing,
				),
				dependencyVulnerabilityScanning: baseFeat(
					'transparency.releaseTransparency.dependencyVulnerabilityScanning',
					features => features.transparency.releaseTransparency.dependencyVulnerabilityScanning,
				),
				hasPublicChangelog: baseFeat(
					'transparency.releaseTransparency.hasPublicChangelog',
					features => features.transparency.releaseTransparency.hasPublicChangelog,
				),
				hermeticBuilds: baseFeat(
					'transparency.releaseTransparency.hermeticBuilds',
					features => features.transparency.releaseTransparency.hermeticBuilds,
				),
				repositoryChangeControls: nullable(
					baseFeat(
						'transparency.releaseTransparency.repositoryChangeControls',
						features => features.transparency.releaseTransparency.repositoryChangeControls,
					),
				),
				reproducibleBuilds: baseFeat(
					'transparency.releaseTransparency.reproducibleBuilds',
					features => features.transparency.releaseTransparency.reproducibleBuilds,
				),
			},
		},
		ecosystem: {
			frameTransactions: softwareFeat(
				'ecosystem.frameTransactions',
				features => features.ecosystem.frameTransactions,
			),
			postQuantumMigration: softwareFeat(
				'ecosystem.postQuantumMigration',
				features => features.ecosystem.postQuantumMigration,
			),
		},
		chainAbstraction: nullable(
			softwareFeat('chainAbstraction', features => features.chainAbstraction),
		),
		chainConfigurability: nullable<Support<WithRef<ChainConfigurability>>>(
			softwareFeat('chainConfigurability', features => features.chainConfigurability),
		),
		accountSupport: baseFeat('accountSupport', features => features.accountSupport),
		multiAddress: baseFeat('multiAddress', features => features.multiAddress),
		integration: isWalletSoftwareFeatures(features)
			? features.integration
			: notApplicableWalletIntegration,
		walletCall: softwareFeat('walletCall', features => features.walletCall),
		addressResolution: nullable(
			softwareFeat('addressResolution', features => features.addressResolution),
		),
		licensing: resolveWalletLicense(features.licensing, expectedVariants, variant),
		monetization: baseFeat('monetization', features => features.monetization),
		appConnectionSupport: hardwareFeat(
			'appConnectionSupport',
			features => features.appConnectionSupport,
		),
	}
}
