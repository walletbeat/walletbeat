import type { WalletSoftwareFeatures } from '@/schema/features'
import type { ScamAlerts } from '@/schema/features/security/scam-alerts'
import { isSupported } from '@/schema/features/support'
import { type AtLeastOneTrueVariant, resolveFeature, type Variant } from '@/schema/variants'
import type { Nullable } from '@/types/utils/nullable'

/** A score that Walletbeat lists but that asserts nothing about the wallet. */
export const coinspectNoValue = { noValue: true } as const

export type CoinspectNoValue = typeof coinspectNoValue

/** True when a mapped score deliberately asserts nothing. */
export function isCoinspectNoValue(value: unknown): value is CoinspectNoValue {
	return value === coinspectNoValue
}

/** What one variant's feature data says about the fact a Coinspect check tests. */
export interface CoinspectFieldReading {
	/**
	 * The feature value that carries the references and any `overrideCoinspect`
	 * marker for this fact.
	 */
	holder: object
	/** True when the feature data says the wallet does what the check tests. */
	observed: boolean
}

/** A Walletbeat feature fact that a Coinspect check gives evidence for. */
export interface CoinspectField {
	/** Feature path, used in messages. */
	path: string
	/**
	 * True when Coinspect evidence alone can set a complete feature value, so
	 * that a wallet with no researched value must use the Coinspect value.
	 */
	fillable: boolean
	/** Read the fact for one variant; null when the feature data does not say. */
	read: (
		features: WalletSoftwareFeatures,
		variants: AtLeastOneTrueVariant,
		variant: Variant,
	) => CoinspectFieldReading | null
}

function scamAlertsFor(
	features: WalletSoftwareFeatures,
	variants: AtLeastOneTrueVariant,
	variant: Variant,
): Nullable<ScamAlerts> {
	return resolveFeature(features.security.scamAlerts, variants, variant)
}

export const scamUrlWarningField: CoinspectField = {
	path: 'security.scamAlerts.scamUrlWarning',
	fillable: true,
	read: (features, variants, variant) => {
		const holder = scamAlertsFor(features, variants, variant)?.scamUrlWarning ?? null

		return holder === null ? null : { holder, observed: isSupported(holder) }
	},
}

/*
 * A supported `sendTransactionWarning` also needs leak facts and the other
 * detection booleans, which Coinspect does not observe. These two fields can
 * only be checked against researched data, never filled.
 */

export const newRecipientWarningField: CoinspectField = {
	path: 'security.scamAlerts.sendTransactionWarning.newRecipientWarning',
	fillable: false,
	read: (features, variants, variant) => {
		const holder = scamAlertsFor(features, variants, variant)?.sendTransactionWarning ?? null

		return holder === null
			? null
			: { holder, observed: isSupported(holder) && holder.newRecipientWarning }
	},
}

export const addressPoisoningDetectionField: CoinspectField = {
	path: 'security.scamAlerts.sendTransactionWarning.addressPoisoningDetection',
	fillable: false,
	read: (features, variants, variant) => {
		const holder = scamAlertsFor(features, variants, variant)?.sendTransactionWarning ?? null

		return holder === null
			? null
			: { holder, observed: isSupported(holder) && holder.addressPoisoningDetection }
	},
}

/**
 * A check whose scores state whether the wallet does what `field` describes.
 * Only `false` scores assert anything; a pass cannot prove a Walletbeat fact,
 * because Walletbeat facts also record what the feature leaks.
 */
export interface CoinspectMappedCheck {
	field: CoinspectField
	scores: Readonly<Record<number, false | CoinspectNoValue>>
}

/** A check that Walletbeat does not import, with the reason. */
export interface CoinspectSkippedCheck {
	skip: true
	reason: string
}

export type CoinspectCheckRow = CoinspectMappedCheck | CoinspectSkippedCheck

function skip(reason: string): CoinspectSkippedCheck {
	return { skip: true, reason }
}

/**
 * Every Coinspect check ID Walletbeat knows about, keyed by the full ID
 * (platform suffix and version included). Each version has its own row.
 */
export const coinspectChecks = {
	'WSR-PERM-001.v1': skip(
		'Warns on a Sign-In with Ethereum domain mismatch. transactionLegibility.erc4361 is WithRef<Support> and records whether the request is presented, not whether a mismatched domain is warned about.',
	),
	'WSR-PERM-002~Browser.v1': skip(
		'Requires unlock before browser dApp requests and no leak while locked. duressResistance records unlock mechanisms and duress actions, not whether a locked wallet refuses RPC.',
	),
	'WSR-PERM-002~Mobile.v1': skip(
		'Requires unlock before mobile dApp requests and no leak while locked. duressResistance records unlock mechanisms and duress actions, not whether a locked wallet refuses RPC.',
	),
	'WSR-PERM-003.v1': skip(
		'Warns on an EIP-712 chainId mismatch. messageSigningLegibility records which EIP-712 parts are displayed (struct, hashes, digest), not whether a mismatched chainId is rejected.',
	),
	'WSR-PERM-004.v1': skip(
		'Lists and revokes connected dApps. privacy.appIsolation records which accounts are exposed, not a list-and-revoke control for connections.',
	),
	'WSR-PERM-005.v1': skip(
		'Lists and revokes token approvals. permissionsManagement.approvalsManagement splits that into erc20Approvals, erc721Approvals, and erc1155Approvals, and the check does not say which standard.',
	),
	'WSR-PERM-006.v1': skip(
		'Rejects eth_sign by default. No feature records which signing RPC methods are disabled. Message signing legibility records how signing data is displayed.',
	),
	'WSR-PERM-007~Mobile.v1': skip(
		'Requires confirmation for WalletConnect requests. appIsolation.erc7846WalletConnect records which accounts are exposed, not per-request confirmation.',
	),
	'WSR-PERM-008~Browser.v1': skip(
		'Requires connection approval before privileged RPC and leaks nothing. That is consent plus a leak fact. appIsolation records account exposure, not per-method consent.',
	),
	'WSR-PERM-009.v1': skip(
		'Requires confirmation before switching chains. chainConfigurability records custom RPC and chain settings, not a switch-confirmation prompt.',
	),
	'WSR-PERM-010~Browser.v1': skip(
		'Requires confirmation before each privileged browser RPC. No feature records per-method confirmation. appIsolation records which accounts a connection exposes.',
	),
	'WSR-PERM-010~Mobile.v1': skip(
		'Requires confirmation for embedded-browser RPC. No feature records embedded-browser request confirmation.',
	),
	'WSR-PHYS-001.v1': skip(
		'Limits seed-phrase clipboard exposure and, on mobile, screenshot risk. Those are two facts. securityBestPractices clipboard entries are extension host permissions, not seed-phrase copy warnings.',
	),
	'WSR-PHYS-002~Browser.v1': skip(
		'Requires a non-trivial password of at least 8 characters. duressResistance BasicUnlock.mechanisms records that a password exists, not its minimum length.',
	),
	'WSR-PHYS-002~Mobile.v1': skip(
		'Requires biometrics, and rate limiting when weak PINs are allowed. BasicUnlock.mechanisms records which unlock methods exist, not attempt rate limits.',
	),
	'WSR-PHYS-002.v1': skip(
		'Older id, without a platform suffix, still used by reports; checks.json replaced it with WSR-PHYS-002~Browser.v1 and WSR-PHYS-002~Mobile.v1. Same gap: no field for authentication strength.',
	),
	'WSR-PHYS-003.v1': skip(
		'Warns before revealing a seed phrase or private key. keysHandling records where the key is generated and how multiparty reconstruction works, not the reveal warning.',
	),
	'WSR-PHYS-004.v1': skip(
		'Offers a manual lock control. duressResistance covers unlock mechanisms and duress actions, not a lock button.',
	),
	'WSR-PHYS-005.v1': skip(
		'Requires authentication before showing a seed phrase or private key. keysHandling does not record the reveal flow.',
	),
	'WSR-PHYS-006~Browser.v1': skip(
		'Auto-locks after at most 20 minutes of inactivity. No feature records an auto-lock timeout.',
	),
	'WSR-PHYS-006~Mobile.v1': skip(
		'Auto-locks on inactivity, when the device locks, or when the app is in the background. One score covers three triggers, and no feature records auto-lock.',
	),
	'WSR-THRE-001.v1': skip(
		'Shows a trusted-dApp badge. scamAlerts.scamUrlWarning is a blob (leaksUserAddress, leaksUserIp, leaksVisitedUrl) about scam-site lookups, not a trust badge.',
	),
	// Superseded by WSR-THRE-002.v2 in checks.json, but every vendored report still uses it.
	'WSR-THRE-002.v1': {
		field: addressPoisoningDetectionField,
		scores: { 0: false, 100: coinspectNoValue },
	},
	'WSR-THRE-002.v2': {
		field: addressPoisoningDetectionField,
		scores: { 0: false, 50: coinspectNoValue, 100: coinspectNoValue },
	},
	'WSR-THRE-003.v1': {
		field: scamUrlWarningField,
		scores: { 0: false, 100: coinspectNoValue },
	},
	'WSR-THRE-004.v1': skip(
		'The connection dialog discloses balance, history, and signing access. That is three facts. appIsolation does not record connection-dialog copy.',
	),
	// A 0 means no warning in at least one of manual entry or dApp-supplied addresses.
	'WSR-THRE-005.v1': {
		field: newRecipientWarningField,
		scores: { 0: false, 100: coinspectNoValue },
	},
	'WSR-THRE-006.v1': skip(
		'Shows the full dApp URL in the connection prompt. No feature records URL truncation there.',
	),
	'WSR-THRE-007.v1': skip(
		'Hides spam tokens and NFTs by default. scamAlerts covers URLs, contracts, sends, and unlimited approvals, not token-list filtering.',
	),
	'WSR-VERI-001.v1': skip(
		'Warns on an invalid EIP-55 checksum for typed and dApp-provided addresses. transactionDetailsDisplay records gas, nonce, from, to, chain, and value display, not checksum checks.',
	),
	'WSR-VERI-002.v1': skip(
		'Links addresses and transaction hashes to a block explorer in the preview and in history, with a partial score when only one context does. No feature records explorer links.',
	),
	'WSR-VERI-003.v1': skip(
		'Shows simulated inputs and outputs before signing. transactionLegibility.transactionSimulations is a per-benchmark record (outcomes, failure, nondeterminism), and this check does not fill those benchmarks.',
	),
	'WSR-VERI-004.v1': skip(
		'Renders EIP-712 signing data as a readable struct rather than raw JSON, and also passes when EIP-712 signing is not supported. For software wallets, messageSigningLegibility sits under erc8213 (an ERC-8213 support claim) and requires the domain hash, message hash, and digest keys too.',
	),
	'WSR-VERI-005.v1': skip(
		'Shows token, spender, and amount on an ERC-20 approval, however the wallet decodes it. erc7730 records decoding with ERC-7730 descriptors specifically, so a pass would claim ERC-7730 support the check does not test.',
	),
	'WSR-VERI-006.v1': skip(
		'Shows the full signing payload, including verifyingContract, without truncation, for every signing method. messageSigningLegibility does not record truncation or scrolling.',
	),
	'WSR-VERI-007.v1': skip(
		'Keeps the sign button disabled until the user scrolls the whole message. No feature records mandatory scroll-to-sign.',
	),
} satisfies Record<string, CoinspectCheckRow>

export type CoinspectCheckUID = keyof typeof coinspectChecks

export function isMappedCoinspectCheck(row: CoinspectCheckRow): row is CoinspectMappedCheck {
	return 'field' in row
}
