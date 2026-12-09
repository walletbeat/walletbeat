import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import coinspectCheckDefinitions from '@/data/coinspect/checks.json'
import { coinspectUpstreamCommit } from '@/data/coinspect/upstream-commit'
import { softwareWallets } from '@/data/software-wallets'
import { allWallets } from '@/data/wallets'
import {
	coinspectOverrideReason,
	coinspectReportScore,
	type CoinspectWallet,
	isCoinspectCheckUID,
} from '@/schema/coinspect'
import { coinspectChecks, isMappedCoinspectCheck } from '@/schema/coinspect-checks'
import {
	type CoinspectCheck,
	coinspectCheckResult,
	type CoinspectReport,
} from '@/schema/data-sources'
import { hasRefs, refs } from '@/schema/reference'
import { Variant } from '@/schema/variants'
import {
	coinspectWalletFilePath,
	coinspectWalletFiles,
	existingCoinspectWalletFiles,
} from '@/tools/coinspect/coinspect-wallet-files'
import { getRepositoryRoot } from '@/utils/codebase'

/**
 * Coinspect `walletMakerUID`s that Walletbeat does not track.
 * When Coinspect adds a wallet, either set `coinspectId` on the matching
 * Walletbeat wallet, or add the ID here after confirming it has no match.
 */
const knownUnmappedCoinspect: ReadonlySet<string> = new Set([
	'1inch',
	'alpha-wallet',
	'binance',
	'brave',
	'coin-98',
	'coin-wallet',
	'ctrl-wallet',
	'enkrypt',
	'exodus',
	'fox',
	'mew-wallet',
	'okto',
	// Walletbeat tracks OneKey Pro (hardware), not the OneKey software wallet Coinspect rates.
	'one-key',
	'token-pocket',
	'tomo',
	'unstoppable-wallet',
	'zengo',
])

const CURRENT_REPORTS_DIR = 'data/coinspect/current-reports'
const UPSTREAM_COMMIT_FILE = 'data/coinspect/upstream-commit.ts'
const FULL_SHA1 = /^[0-9a-f]{40}$/

function walletMakerUIDFromReport(parsed: unknown, reportPath: string): string {
	if (typeof parsed !== 'object' || parsed === null) {
		throw new Error(`${reportPath} is not a JSON object`)
	}

	if (!('walletMakerUID' in parsed)) {
		throw new Error(`${reportPath} is missing walletMakerUID`)
	}

	const { walletMakerUID } = parsed

	if (typeof walletMakerUID !== 'string' || walletMakerUID === '') {
		throw new Error(`${reportPath} walletMakerUID must be a non-empty string`)
	}

	return walletMakerUID
}

function coinspectIdsFromReports(): Set<string> {
	const reportsDir = path.join(getRepositoryRoot(), CURRENT_REPORTS_DIR)
	const ids = new Set<string>()

	for (const entry of fs.readdirSync(reportsDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) {
			continue
		}

		const reportDir = path.join(reportsDir, entry.name)

		for (const file of fs.readdirSync(reportDir, { withFileTypes: true })) {
			if (!file.isFile() || !file.name.endsWith('.json')) {
				continue
			}

			const reportPath = path.join(reportDir, file.name)
			const relativePath = path.join(CURRENT_REPORTS_DIR, entry.name, file.name)
			const parsed: unknown = JSON.parse(fs.readFileSync(reportPath, { encoding: 'utf-8' }))

			ids.add(walletMakerUIDFromReport(parsed, relativePath))
		}
	}

	if (ids.size === 0) {
		throw new Error(`No Coinspect reports found in ${CURRENT_REPORTS_DIR}/`)
	}

	return ids
}

const coinspectIds = coinspectIdsFromReports()

const walletsByCoinspectId = new Map<string, string[]>()

for (const wallet of Object.values(allWallets)) {
	const coinspectId = wallet.metadata.coinspectId

	if (typeof coinspectId !== 'string') {
		continue
	}

	const existing = walletsByCoinspectId.get(coinspectId)

	if (existing === undefined) {
		walletsByCoinspectId.set(coinspectId, [wallet.metadata.id])
	} else {
		existing.push(wallet.metadata.id)
	}
}

describe('coinspect mapping', () => {
	// Coinspect added a wallet we have not tracked yet: it is neither mapped
	// on a Walletbeat wallet nor listed in knownUnmappedCoinspect.
	it('has a Walletbeat mapping or known-unmapped entry for every Coinspect wallet', () => {
		const unmapped: string[] = []

		for (const walletMakerUID of coinspectIds) {
			if (knownUnmappedCoinspect.has(walletMakerUID) || walletsByCoinspectId.has(walletMakerUID)) {
				continue
			}

			unmapped.push(walletMakerUID)
		}

		unmapped.sort()
		expect(
			unmapped,
			`add coinspectId to a Walletbeat wallet, or add these IDs to knownUnmappedCoinspect: ${unmapped.join(', ')}`,
		).toEqual([])
	})

	// A Walletbeat wallet's coinspectId is also in knownUnmappedCoinspect;
	// mapped and known-unmapped must be mutually exclusive.
	it('does not map a wallet to a known-unmapped Coinspect ID', () => {
		const overlapping: string[] = []

		for (const coinspectId of walletsByCoinspectId.keys()) {
			if (knownUnmappedCoinspect.has(coinspectId)) {
				overlapping.push(coinspectId)
			}
		}

		overlapping.sort()
		expect(
			overlapping,
			`remove these IDs from knownUnmappedCoinspect, or set coinspectId to { type: 'NO_COINSPECT_ID' }: ${overlapping.join(', ')}`,
		).toEqual([])
	})

	// Coinspect removed (or renamed) a wallet we listed as unmapped; that ID
	// should be dropped from knownUnmappedCoinspect.
	it('has no known-unmapped IDs absent from current-reports', () => {
		const removed: string[] = []

		for (const walletMakerUID of knownUnmappedCoinspect) {
			if (!coinspectIds.has(walletMakerUID)) {
				removed.push(walletMakerUID)
			}
		}

		removed.sort()
		expect(
			removed,
			`remove these IDs from knownUnmappedCoinspect; they are no longer in ${CURRENT_REPORTS_DIR}/: ${removed.join(', ')}`,
		).toEqual([])
	})

	// Coinspect removed (or renamed) a wallet we still map via coinspectId;
	// that field should be set to { type: 'NO_COINSPECT_ID' } or updated.
	it('maps only to Coinspect IDs present in current-reports', () => {
		const missing: string[] = []

		for (const coinspectId of walletsByCoinspectId.keys()) {
			if (!coinspectIds.has(coinspectId)) {
				missing.push(coinspectId)
			}
		}

		missing.sort()
		expect(
			missing,
			`set coinspectId to { type: 'NO_COINSPECT_ID' } or update it; these IDs are not in ${CURRENT_REPORTS_DIR}/: ${missing.join(', ')}`,
		).toEqual([])
	})

	// Two Walletbeat wallets claim the same Coinspect wallet-maker ID.
	it('does not map two wallets to the same coinspectId', () => {
		const duplicates: string[] = []

		for (const [coinspectId, walletIds] of walletsByCoinspectId) {
			if (walletIds.length > 1) {
				duplicates.push(`${coinspectId} (${walletIds.join(', ')})`)
			}
		}

		duplicates.sort()
		expect(duplicates, `duplicate coinspectId mappings: ${duplicates.join('; ')}`).toEqual([])
	})
})

describe('coinspect upstream pin', () => {
	it('has a well-formed upstream-commit pin', () => {
		expect(
			coinspectUpstreamCommit,
			`${UPSTREAM_COMMIT_FILE} must export a full 40-character SHA-1`,
		).toMatch(FULL_SHA1)
	})
})

/**
 * Check UIDs that vendored reports use but that `data/coinspect/checks.json`,
 * taken from the same upstream commit, does not define (upstream renamed or
 * versioned the check after these reports were made). Remove entries once a
 * refresh brings reports and definitions back in line.
 */
const knownUndefinedChecks: ReadonlySet<string> = new Set(['WSR-PHYS-002.v1', 'WSR-THRE-002.v1'])

const coinspectReports = Object.entries(
	import.meta.glob<CoinspectReport>('/data/coinspect/current-reports/*/*.json', {
		eager: true,
		import: 'default',
	}),
)

describe('coinspect check definitions', () => {
	it('loads the vendored reports', () => {
		expect(coinspectReports.length).toBeGreaterThan(0)
	})

	// Every check result in every report resolves to a check definition and to
	// the criterion its score stands for, so `coinspectCheckRef` can cite it.
	it('defines every check that reports use, with a criterion for each score', () => {
		const failures = new Set<string>()
		const undefinedChecksSeen = new Set<string>()

		for (const [reportPath, report] of coinspectReports) {
			for (const { checkResults } of report.scores.categories) {
				for (const { checkUID } of checkResults) {
					if (knownUndefinedChecks.has(checkUID)) {
						undefinedChecksSeen.add(checkUID)
						continue
					}

					try {
						coinspectCheckResult(report, checkUID)
					} catch (error) {
						failures.add(`${reportPath}: ${error instanceof Error ? error.message : String(error)}`)
					}
				}
			}
		}

		expect([...failures].sort()).toEqual([])
		expect(
			[...knownUndefinedChecks].filter(checkUID => !undefinedChecksSeen.has(checkUID)).sort(),
			'remove these IDs from knownUndefinedChecks; no vendored report uses them',
		).toEqual([])
	})
})

describe('coinspect check mapping', () => {
	const definedChecks: Record<string, CoinspectCheck> = coinspectCheckDefinitions
	const usedChecks = new Set(
		coinspectReports.flatMap(([, report]) =>
			report.scores.categories.flatMap(category =>
				category.checkResults.map(checkResult => checkResult.checkUID),
			),
		),
	)
	const knownChecks = new Set([...Object.keys(definedChecks), ...usedChecks])

	it('has a row for every check that reports or definitions use', () => {
		expect([...knownChecks].filter(checkUID => !isCoinspectCheckUID(checkUID)).sort()).toEqual([])
	})

	it('has no row for a check that neither reports nor definitions use', () => {
		expect(Object.keys(coinspectChecks).filter(checkUID => !knownChecks.has(checkUID))).toEqual([])
	})

	it('maps every score a mapped check can give', () => {
		const failures: string[] = []

		for (const [checkUID, row] of Object.entries(coinspectChecks)) {
			const scores = new Set(definedChecks[checkUID]?.criteria.map(criterion => criterion.score))

			for (const [, report] of coinspectReports) {
				const score = coinspectReportScore(report, checkUID)

				if (score !== null) {
					scores.add(score)
				}
			}

			if (!isMappedCoinspectCheck(row)) {
				expect(row.reason.trim(), checkUID).not.toBe('')
				continue
			}

			for (const score of scores) {
				if (!Object.hasOwn(row.scores, score)) {
					failures.push(`${checkUID}: no mapping for score ${score}`)
				}
			}
		}

		expect(failures).toEqual([])
	})
})

const coinspectWalletModules = new Map(
	Object.entries(
		import.meta.glob<CoinspectWallet>(
			'/data/software-wallets/coinspect/*/*.coinspect.autogenerated.ts',
			{ eager: true, import: 'default' },
		),
	).map(([modulePath, coinspectWallet]) => [modulePath.replace(/^\//, ''), coinspectWallet]),
)

describe('coinspect autogenerated wallet files', () => {
	it('match what `pnpm coinspect:generate` writes', async () => {
		const wanted = await coinspectWalletFiles()
		const root = getRepositoryRoot()
		const stale = [...wanted]
			.filter(([file, content]) => {
				const absolute = path.join(root, file)

				return !fs.existsSync(absolute) || fs.readFileSync(absolute, 'utf8') !== content
			})
			.map(([file]) => file)
		const extra = existingCoinspectWalletFiles().filter(file => !wanted.has(file))

		expect(stale, 'run `pnpm coinspect:generate`').toEqual([])
		expect(extra, 'run `pnpm coinspect:generate`').toEqual([])
	})
})

function withoutFragment(url: string): string {
	return url.split('#')[0] ?? url
}

describe('coinspect evidence in wallet data', () => {
	// For every Coinspect-covered wallet, every mapped check that asserts a
	// fact must agree with the feature data and be cited there, unless the
	// researched value is marked with `overrideCoinspect`.
	it('agrees with feature data, is cited, or is overridden', () => {
		const failures: string[] = []

		for (const wallet of Object.values(softwareWallets)) {
			if (typeof wallet.metadata.coinspectId !== 'string') {
				continue
			}

			const filePath = coinspectWalletFilePath(wallet.metadata.id)
			const coinspectWallet = coinspectWalletModules.get(filePath)

			if (coinspectWallet === undefined) {
				failures.push(`${wallet.metadata.id}: missing ${filePath}`)
				continue
			}

			for (const variant of Object.values(Variant)) {
				for (const finding of coinspectWallet.findings(variant)) {
					if (finding.value === null) {
						continue
					}

					const where = `${wallet.metadata.id} ${variant} ${finding.field.path} (${finding.checkUID} scored ${finding.score})`
					const reading = finding.field.read(wallet.features, wallet.variants, variant)

					if (reading === null) {
						if (finding.field.fillable) {
							failures.push(`${where}: field is null; use the Coinspect value`)
						}

						continue
					}

					const reason = coinspectOverrideReason(reading.holder)

					if (reason !== null) {
						continue
					}

					if (reading.observed !== finding.value) {
						failures.push(
							`${where}: feature data says ${String(reading.observed)}; fix it or use overrideCoinspect`,
						)
						continue
					}

					const cited = new Set(
						(hasRefs(reading.holder) ? refs(reading.holder) : []).flatMap(ref =>
							ref.urls.map(url => withoutFragment(url.url)),
						),
					)

					if (
						!finding.refs.every(ref => ref.urls.every(url => cited.has(withoutFragment(url.url))))
					) {
						failures.push(`${where}: cite the Coinspect refs for ${finding.checkUID}`)
					}
				}
			}
		}

		expect(failures).toEqual([])
	})
})
