import {
	type CoinspectCheckRow,
	coinspectChecks,
	type CoinspectCheckUID,
	type CoinspectField,
	isMappedCoinspectCheck,
} from '@/schema/coinspect-checks'
import { coinspectRef, type CoinspectReport } from '@/schema/data-sources'
import { type NotSupported, notSupported } from '@/schema/features/support'
import type { FullyQualifiedReference, WithRef } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import { isNonEmptyArray, type NonEmptyArray } from '@/types/utils/non-empty'

const platformVariants: ReadonlyMap<string, Variant> = new Map([
	['Browser', Variant.BROWSER],
	['Android', Variant.MOBILE],
	['Ios', Variant.MOBILE],
])

const platformLabels: ReadonlyMap<string, string> = new Map([
	['Browser', 'browser extension'],
	['Android', 'Android'],
	['Ios', 'iOS'],
])

/** The Walletbeat variant that a Coinspect report's platform belongs to. */
export function coinspectPlatformVariant(platform: string): Variant {
	const variant = platformVariants.get(platform)

	if (variant === undefined) {
		throw new Error(`Unknown Coinspect platform "${platform}"`)
	}

	return variant
}

/** The score a report gives for one check, or null if the report does not include it. */
export function coinspectReportScore(report: CoinspectReport, checkUID: string): number | null {
	for (const category of report.scores.categories) {
		for (const result of category.checkResults) {
			if (result.checkUID === checkUID) {
				return result.result
			}
		}
	}

	return null
}

/** What Coinspect asserts about one check for one Walletbeat variant. */
export interface CoinspectFinding {
	checkUID: CoinspectCheckUID
	field: CoinspectField
	/** The fact the check asserts, or null when the score asserts nothing. */
	value: false | null
	/** The lowest score across the variant's reports. */
	score: number
	/** One reference per report that includes the check. */
	refs: NonEmptyArray<FullyQualifiedReference>
}

/**
 * Walletbeat's own wording, so that Coinspect text changes cannot fail the
 * site's grammar checks.
 */
function findingRef(
	report: CoinspectReport,
	checkUID: CoinspectCheckUID,
	score: number,
): FullyQualifiedReference {
	const date = report.date.slice(0, 'YYYY-MM-DD'.length)
	const platform = platformLabels.get(report.platform) ?? report.platform

	return coinspectRef({
		report,
		check: `${platform} report`,
		note: `Coinspect tested the ${platform} version ${report.version} on ${date} and scored it ${score} out of 100 on check \`${checkUID}\`.`,
	})
}

/**
 * Combine one check across the reports of one variant. When platforms
 * disagree (Android and iOS for mobile), the lowest score wins and the
 * references cite every report.
 */
function coinspectFinding(
	checkUID: CoinspectCheckUID,
	reports: NonEmptyArray<CoinspectReport>,
): CoinspectFinding | null {
	const row: CoinspectCheckRow = coinspectChecks[checkUID]

	if (!isMappedCoinspectCheck(row)) {
		return null
	}

	const scored = reports.flatMap(report => {
		const score = coinspectReportScore(report, checkUID)

		return score === null ? [] : [{ report, score }]
	})

	if (!isNonEmptyArray(scored)) {
		return null
	}

	const score = Math.min(...scored.map(s => s.score))

	if (!Object.hasOwn(row.scores, score)) {
		throw new Error(`${checkUID} has no mapping for score ${score}`)
	}

	const value = row.scores[score]
	const [first, ...rest] = scored

	return {
		checkUID,
		field: row.field,
		value,
		score,
		refs: [
			findingRef(first.report, checkUID, first.score),
			...rest.map(s => findingRef(s.report, checkUID, s.score)),
		],
	}
}

/** Reasons for overriding Coinspect, keyed by the check they override. */
export type CoinspectOverrideReasons = Partial<Record<CoinspectCheckUID, string>>

const overrides = new Map<object, CoinspectOverrideReasons>()

/**
 * Mark a feature value as Walletbeat's own research, chosen over the listed
 * Coinspect checks that disagree with it. Each reason stays in the data and
 * is not shown on the site.
 */
export function overrideCoinspect<T extends object>(
	value: T,
	reasons: CoinspectOverrideReasons,
): T {
	const given: Array<string | undefined> = Object.values(reasons)

	if (given.length === 0 || given.some(reason => reason === undefined || reason.trim() === '')) {
		throw new Error('overrideCoinspect needs a reason for each overridden check')
	}

	// Copy so that shared constants such as `notSupported` are not marked everywhere.
	const marked = { ...value }

	overrides.set(marked, reasons)

	return marked
}

/** The `overrideCoinspect` reason for one check on a feature value, or null if not overridden. */
export function coinspectOverrideReason(value: object, checkUID: CoinspectCheckUID): string | null {
	return overrides.get(value)?.[checkUID] ?? null
}

/**
 * Every value marked with `overrideCoinspect`. Values are tracked by identity,
 * so a copy of a marked value is not marked.
 */
export function coinspectOverrides(): ReadonlyMap<object, CoinspectOverrideReasons> {
	return overrides
}

/** Coinspect reports for one wallet, grouped by Walletbeat variant. */
export type CoinspectVariantReports = Partial<Record<Variant, NonEmptyArray<CoinspectReport>>>

/** Coinspect evidence for one wallet, built by its autogenerated file. */
export interface CoinspectWallet {
	reports: CoinspectVariantReports
	/** Every mapped check that the variant's reports include. */
	findings: (variant: Variant) => CoinspectFinding[]
	/**
	 * References for some checks, to cite in a researched feature value. Empty
	 * when Coinspect has no report for the variant or the reports skip the checks.
	 */
	refs: (variant: Variant, ...checkUIDs: CoinspectCheckUID[]) => FullyQualifiedReference[]
	/**
	 * `security.scamAlerts.scamUrlWarning` from Coinspect, or null when
	 * Coinspect asserts nothing.
	 */
	scamUrlWarning: (variant: Variant) => WithRef<NotSupported> | null
}

/** Group reports by the Walletbeat variant their platform belongs to. */
export function coinspectVariantReports(reports: CoinspectReport[]): CoinspectVariantReports {
	const grouped: CoinspectVariantReports = {}

	for (const variant of Object.values(Variant)) {
		const variantReports = reports.filter(
			report => coinspectPlatformVariant(report.platform) === variant,
		)

		if (isNonEmptyArray(variantReports)) {
			grouped[variant] = variantReports
		}
	}

	return grouped
}

export function coinspectWallet(reports: CoinspectVariantReports): CoinspectWallet {
	for (const variant of Object.values(Variant)) {
		for (const report of reports[variant] ?? []) {
			if (coinspectPlatformVariant(report.platform) !== variant) {
				throw new Error(`${report.walletUID} is not a ${variant} report`)
			}
		}
	}

	const finding = (checkUID: CoinspectCheckUID, variant: Variant): CoinspectFinding | null => {
		const variantReports = reports[variant]

		return variantReports === undefined ? null : coinspectFinding(checkUID, variantReports)
	}

	return {
		reports,
		findings: variant =>
			Object.keys(coinspectChecks)
				.filter(isCoinspectCheckUID)
				.flatMap(checkUID => {
					const found = finding(checkUID, variant)

					return found === null ? [] : [found]
				}),
		refs: (variant, ...checkUIDs) =>
			checkUIDs.flatMap(checkUID => finding(checkUID, variant)?.refs ?? []),
		scamUrlWarning: variant => {
			const found = finding('WSR-THRE-003.v1', variant)

			return found?.value === false ? { ...notSupported, ref: found.refs } : null
		},
	}
}

export function isCoinspectCheckUID(checkUID: string): checkUID is CoinspectCheckUID {
	return Object.hasOwn(coinspectChecks, checkUID)
}
