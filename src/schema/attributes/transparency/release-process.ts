import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import { isSupported } from '@/schema/features/support'
import { isSourcePubliclyVisible } from '@/schema/features/transparency/license'
import { verifiabilityRequiresSourceCodeAccess } from '@/schema/verifiability'
import type { WalletMetadata } from '@/schema/wallet'
import { WalletType } from '@/schema/wallet-types'
import { mdParagraph, paragraph, sentence } from '@/types/content'
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

type AdvancedGroupLevel = 'fail' | 'partial' | 'pass'

type BasicSignals = {
	changelog: boolean
	locking: boolean
	pass: boolean
}

type AdvancedSignals = {
	signing: boolean
	builds: boolean
	level: AdvancedGroupLevel
}

type BasicSignalPresence = Pick<BasicSignals, 'changelog' | 'locking'>
type AdvancedSignalPresence = Pick<AdvancedSignals, 'signing' | 'builds'>

type ReleaseTransparencyFeatures =
	EvaluationContext['features']['transparency']['releaseTransparency']
type HasPublicChangelog = NonNullable<ReleaseTransparencyFeatures['hasPublicChangelog']>
type DependencyLocking = NonNullable<ReleaseTransparencyFeatures['dependencyLocking']>
type ArtifactSigning = NonNullable<ReleaseTransparencyFeatures['artifactSigning']>
type ReproducibleBuilds = ReleaseTransparencyFeatures['reproducibleBuilds']
type HermeticBuilds = ReleaseTransparencyFeatures['hermeticBuilds']

function computeBasicSignals(
	hasPublicChangelog: HasPublicChangelog | null,
	dependencyLocking: DependencyLocking | null,
): BasicSignals {
	// A null input is treated as not supported.
	const changelog = hasPublicChangelog !== null && isSupported(hasPublicChangelog)
	const locking = dependencyLocking !== null && isSupported(dependencyLocking)

	return {
		changelog,
		locking,
		pass: changelog && locking,
	}
}

function computeAdvancedSignals(
	artifactSigning: ArtifactSigning | null,
	reproducibleBuilds: ReproducibleBuilds,
	hermeticBuilds: HermeticBuilds,
): AdvancedSignals {
	// A null input is treated as not supported.
	const signing = artifactSigning !== null && isSupported(artifactSigning)
	const reproducible = reproducibleBuilds !== null && isSupported(reproducibleBuilds)
	const hermetic = hermeticBuilds !== null && isSupported(hermeticBuilds)
	const builds = reproducible || hermetic

	const level: AdvancedGroupLevel =
		signing && builds ? 'pass' : signing || builds ? 'partial' : 'fail'

	return {
		signing,
		builds,
		level,
	}
}

function getBuildSignalLabel(
	reproducibleBuilds: ReproducibleBuilds,
	hermeticBuilds: HermeticBuilds,
): string | null {
	const reproducible = reproducibleBuilds !== null && isSupported(reproducibleBuilds)
	const hermetic = hermeticBuilds !== null && isSupported(hermeticBuilds)

	if (reproducible && hermetic) {
		return 'reproducible and hermetic builds'
	}

	if (reproducible) {
		return 'reproducible builds'
	}

	if (hermetic) {
		return 'hermetic builds'
	}

	return null
}

function missingAdvancedSignal(advancedSignals: AdvancedSignalPresence): string {
	if (advancedSignals.signing && !advancedSignals.builds) {
		return 'reproducible or hermetic builds'
	}

	if (!advancedSignals.signing && advancedSignals.builds) {
		return 'artifact signing'
	}

	return 'artifact signing and reproducible or hermetic builds'
}

// True when the release process is FAIL whichever way the unknown inputs resolve:
// signing and builds are known to be missing, and a known basic signal is missing.
function failsRegardlessOfUnknowns(rt: ReleaseTransparencyFeatures): boolean {
	const signingMissing = rt.artifactSigning !== null && !isSupported(rt.artifactSigning)
	// Builds are unknown only when both build inputs are null.
	const buildsKnown = rt.reproducibleBuilds !== null || rt.hermeticBuilds !== null
	const buildsMissing =
		buildsKnown &&
		!(rt.reproducibleBuilds !== null && isSupported(rt.reproducibleBuilds)) &&
		!(rt.hermeticBuilds !== null && isSupported(rt.hermeticBuilds))
	const basicMissing =
		(rt.hasPublicChangelog !== null && !isSupported(rt.hasPublicChangelog)) ||
		(rt.dependencyLocking !== null && !isSupported(rt.dependencyLocking))

	return signingMissing && buildsMissing && basicMissing
}

function missingBasicSignals(basicSignals: BasicSignalPresence): string {
	if (!basicSignals.changelog && !basicSignals.locking) {
		return 'public changelog and dependency locking'
	}

	if (!basicSignals.changelog && basicSignals.locking) {
		return 'public changelog'
	}

	if (basicSignals.changelog && !basicSignals.locking) {
		return 'dependency locking'
	}

	throw new Error('No missing basic signals')
}

function pass(ctx: EvaluationContext, supportedSignals: string[]): Evaluation {
	return ctx.build({
		outcome: {
			id: 'pass',
			rating: Rating.PASS,
			displayName: 'Transparent release process',
			shortExplanation: sentence(
				'{{WALLET_NAME}} meets release process transparency requirements.',
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} satisfies all release process signals across the basic and advanced groups: ${commaListFormat(supportedSignals)}.`,
		),
	})
}

function partialBasicPassAdvancedFail(
	ctx: EvaluationContext,
	supportedSignals: string[],
): Evaluation {
	return ctx.build({
		outcome: {
			id: 'partial_basic_pass_advanced_fail',
			rating: Rating.PARTIAL,
			score: 0.4,
			displayName: 'Partial release process (basic pass)',
			shortExplanation: sentence(
				'{{WALLET_NAME}} meets basic release-process signals but lacks advanced-group coverage.',
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} supports ${commaListFormat(supportedSignals)}, but is missing artifact signing and reproducible or hermetic builds.`,
		),
		howToImprove: mdParagraph(`
			To fully pass, **{{WALLET_NAME}}** should add both advanced signals:

			- **Artifact signing**: sign release artifacts so users can verify they have not
			  been tampered with.
			- **Reproducible or hermetic builds**: ensure independent parties can rebuild
			  the same source to obtain a byte-for-byte identical artifact, or that the
			  build can run fully offline from a pre-fetched, integrity-verified input set.
		`),
	})
}

function partialBasicFailAdvancedPartial(
	ctx: EvaluationContext,
	supportedSignals: string[],
	basicSignals: BasicSignalPresence,
	advancedSignals: AdvancedSignalPresence,
): Evaluation {
	const missingSignal = missingAdvancedSignal(advancedSignals)
	const missingBasic = missingBasicSignals(basicSignals)

	return ctx.build({
		outcome: {
			id: 'partial_basic_fail_advanced_partial',
			rating: Rating.PARTIAL,
			score: 0.6,
			displayName: 'Partial release process (advanced partial)',
			shortExplanation: sentence(
				`{{WALLET_NAME}} shows advanced-group coverage but misses ${missingBasic}.`,
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} supports ${commaListFormat(supportedSignals)}, but is missing ${missingBasic} and ${missingSignal}.`,
		),
		howToImprove: mdParagraph(`
			To fully pass, **{{WALLET_NAME}}** should implement the missing signals:

			- **Missing advanced signal**: ${missingSignal}.
			- **Missing basic signal(s)**: ${missingBasic}.
		`),
	})
}

function partialBasicFailAdvancedPass(
	ctx: EvaluationContext,
	supportedSignals: string[],
	basicSignals: BasicSignalPresence,
): Evaluation {
	const missingBasic = missingBasicSignals(basicSignals)

	return ctx.build({
		outcome: {
			id: 'partial_basic_fail_advanced_pass',
			rating: Rating.PARTIAL,
			// Slightly above partial_basic_fail_advanced_partial because both advanced signals are present.
			score: 0.65,
			displayName: 'Partial release process (advanced pass)',
			shortExplanation: sentence(
				`{{WALLET_NAME}} has strong advanced-group coverage but misses ${missingBasic}.`,
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} supports ${commaListFormat(supportedSignals)}, but is missing ${missingBasic}.`,
		),
		howToImprove: mdParagraph(`
			To fully pass, **{{WALLET_NAME}}** should add the basic signals:

			- **Missing basic signal(s)**: ${missingBasic}.
		`),
	})
}

function partialBasicPassAdvancedPartial(
	ctx: EvaluationContext,
	supportedSignals: string[],
	advancedSignals: AdvancedSignalPresence,
): Evaluation {
	const missingSignal = missingAdvancedSignal(advancedSignals)

	return ctx.build({
		outcome: {
			id: 'partial_basic_pass_advanced_partial',
			rating: Rating.PARTIAL,
			score: 0.75,
			displayName: 'Partial release process (basic pass, advanced partial)',
			shortExplanation: sentence(
				'{{WALLET_NAME}} meets basic signals and partial advanced-group coverage.',
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} supports ${commaListFormat(supportedSignals)}, but is missing ${missingSignal}.`,
		),
		howToImprove: mdParagraph(`
			To fully pass, **{{WALLET_NAME}}** should add the remaining advanced signal:

			- **Missing advanced signal**: ${missingSignal}.
		`),
	})
}

// unknownBasicSignals marks basic signals whose input is unknown (true = unknown).
function fail(
	ctx: EvaluationContext,
	basicSignals: BasicSignalPresence,
	unknownBasicSignals: BasicSignalPresence = { changelog: false, locking: false },
): Evaluation {
	// When advancedSignals.level is 'fail', only basic signals can appear in the
	// "supported" list; advanced slots are always empty at the evaluate() call site.
	const supportedBasicSignals = [
		basicSignals.changelog ? 'public changelog' : null,
		basicSignals.locking ? 'dependency locking' : null,
	].filter((signal): signal is string => signal !== null)

	const unknownNames = [
		unknownBasicSignals.changelog ? 'public changelog' : null,
		unknownBasicSignals.locking ? 'dependency locking' : null,
	].filter((signal): signal is string => signal !== null)

	let detailsText: string
	if (unknownNames.length === 0) {
		detailsText =
			supportedBasicSignals.length === 0
				? '{{WALLET_NAME}} is missing basic signals and advanced signals.'
				: `{{WALLET_NAME}} supports ${commaListFormat(supportedBasicSignals)}, but is missing ${missingBasicSignals(basicSignals)} and advanced signals.`
	} else {
		// An unknown basic signal counts as present here: it is never listed as missing.
		const missingText = missingBasicSignals({
			changelog: basicSignals.changelog || unknownBasicSignals.changelog,
			locking: basicSignals.locking || unknownBasicSignals.locking,
		})
		const supportedPrefix =
			supportedBasicSignals.length === 0
				? ''
				: `supports ${commaListFormat(supportedBasicSignals)}, but `
		detailsText = `{{WALLET_NAME}} ${supportedPrefix}is missing ${missingText} and advanced signals. It is not yet known whether it has ${commaListFormat(unknownNames)}, but the result is the same either way.`
	}

	const bullets: string[] = []

	if (!basicSignals.changelog && !unknownBasicSignals.changelog) {
		bullets.push('- **Public changelog**: publish release notes or a changelog for each release.')
	}

	if (!basicSignals.locking && !unknownBasicSignals.locking) {
		bullets.push(
			'- **Dependency locking**: use a lockfile (or equivalent) to pin all dependencies to known versions.',
		)
	}

	bullets.push(
		'- **Reproducible or hermetic builds**: ensure independent parties can rebuild the same source to obtain a byte-for-byte identical artifact, or that the build can run fully offline from a pre-fetched, integrity-verified input set.',
		'- **Artifact signing**: sign release artifacts so users can verify they have not been tampered with.',
	)

	// Subsequent bullets are prefixed with the same leading tabs as the template
	// literal's content so trimWhitespacePrefix can strip them uniformly.
	const bulletsBlock = bullets.join('\n\t\t\t')

	return ctx.build({
		outcome: {
			id: 'fail',
			rating: Rating.FAIL,
			displayName: 'Insufficient release process coverage',
			shortExplanation: sentence(
				'{{WALLET_NAME}} does not meet release process transparency requirements.',
			),
		},
		details: paragraph(detailsText),
		howToImprove: mdParagraph(`
			**{{WALLET_NAME}}** should implement the missing release process signals:

			${bulletsBlock}
		`),
	})
}

export const releaseProcess: Attribute = {
	id: 'releaseProcess',
	icon: 'release_process_transparency',
	displayName: 'Release process',
	wording: {
		midSentenceName: 'release process',
	},
	question: sentence(
		"Can users trust that {{WALLET_NAME}}'s releases are built and distributed safely?",
	),
	why: mdParagraph(`
		Users entrust wallets with their funds and rely on them to ship safe updates.
		A trustworthy release process means users can verify that what they downloaded
		is what the developers built, that dependencies are controlled, and that changes
		between versions are documented.
		Without these signals, a compromised or tampered release may go undetected.
	`),
	methodology: mdParagraph(`
		Four binary signals are assessed, grouped into two categories:

		**Basic**:

		1. **Public changelog**: the wallet publishes release notes or a changelog.
		2. **Dependency locking**: a lockfile or equivalent pins all dependency versions.

		**Advanced**:

		3. **Artifact signing**: release artifacts are cryptographically signed and these signatures are published.
		4. **Reproducible or hermetic builds**: independent parties can verify that build output matches
		   source, or the build can run fully offline. Verifying this independently requires access to
		   public source code.

		A wallet **passes** when both basic signals and both advanced signals are present.
		Partial coverage earns a **partial** rating, based on which groups are satisfied.
		Basic signals alone score lower than advanced signals alone, reflecting stronger trust from
		advanced-group evidence. No signals at all earns a **fail**.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			paragraph(
				'The wallet has a public changelog, reproducible or hermetic builds, signed artifacts, and locked dependencies.',
			),
			pass(
				EvaluationContext.forTest(() => releaseProcess),
				['public changelog', 'reproducible builds', 'artifact signing', 'dependency locking'],
			),
		),
		partial: [
			exampleRating(
				paragraph(
					'The wallet has a public changelog and dependency locking, but lacks both artifact signing and reproducible or hermetic builds.',
				),
				partialBasicPassAdvancedFail(
					EvaluationContext.forTest(() => releaseProcess),
					['public changelog', 'dependency locking'],
				),
			),
			exampleRating(
				paragraph(
					'The wallet has artifact signing, but no reproducible or hermetic builds, changelog, or dependency locking.',
				),
				partialBasicFailAdvancedPartial(
					EvaluationContext.forTest(() => releaseProcess),
					['artifact signing'],
					{ changelog: false, locking: false },
					{ signing: true, builds: false },
				),
			),
			exampleRating(
				paragraph(
					'The wallet has reproducible builds and artifact signing, but lacks changelog and dependency locking.',
				),
				partialBasicFailAdvancedPass(
					EvaluationContext.forTest(() => releaseProcess),
					['reproducible builds', 'artifact signing'],
					{ changelog: false, locking: false },
				),
			),
			exampleRating(
				paragraph(
					'The wallet has a changelog, dependency locking, and artifact signing, but no reproducible or hermetic builds.',
				),
				partialBasicPassAdvancedPartial(
					EvaluationContext.forTest(() => releaseProcess),
					['public changelog', 'dependency locking', 'artifact signing'],
					{ signing: true, builds: false },
				),
			),
		],
		fail: [
			exampleRating(
				paragraph(
					'The wallet has a public changelog, but lacks dependency locking, artifact signing, and reproducible or hermetic builds.',
				),
				fail(
					EvaluationContext.forTest(() => releaseProcess),
					{ changelog: true, locking: false },
				),
			),
			exampleRating(
				paragraph('The wallet lacks both basic signals and advanced signals.'),
				fail(
					EvaluationContext.forTest(() => releaseProcess),
					{ changelog: false, locking: false },
				),
			),
		],
	},
	exempted: (ctx: EvaluationContext, _metadata: WalletMetadata) => {
		if (ctx.features.type === WalletType.HARDWARE) {
			return exempt(ctx, sentence('Release process is tracked separately for hardware wallets.'))
		}

		return null
	},
	evaluate: (ctx: EvaluationContext): Evaluation => {
		// Strict unknown handling: if any required input is unknown, keep the result UNRATED
		// unless the rating is FAIL whichever way the unknown inputs resolve.

		const rt = ctx.features.transparency.releaseTransparency

		const hasPublicChangelog = rt.hasPublicChangelog
		const artifactSigning = rt.artifactSigning
		const dependencyLocking = rt.dependencyLocking

		const hasUnknownInput =
			hasPublicChangelog === null ||
			dependencyLocking === null ||
			artifactSigning === null ||
			(rt.reproducibleBuilds === null && rt.hermeticBuilds === null)

		if (hasUnknownInput && !failsRegardlessOfUnknowns(rt)) {
			return unrated(ctx)
		}

		const unknownBasicSignals: BasicSignalPresence = {
			changelog: hasPublicChangelog === null,
			locking: dependencyLocking === null,
		}

		const basicSignals = computeBasicSignals(hasPublicChangelog, dependencyLocking)
		const advancedSignals = computeAdvancedSignals(
			artifactSigning,
			rt.reproducibleBuilds,
			rt.hermeticBuilds,
		)

		let verifiabilityNeedsSourceCodeVisibility = false

		if (advancedSignals.builds) {
			// Build-integrity claims require public source code to verify independently.
			verifiabilityNeedsSourceCodeVisibility = true
		}

		if (basicSignals.locking) {
			// Dependency locking can only be checked against the wallet's source tree.
			verifiabilityNeedsSourceCodeVisibility = true
		}

		const buildSignal = getBuildSignalLabel(rt.reproducibleBuilds, rt.hermeticBuilds)

		const supportedSignals = [
			basicSignals.changelog ? 'public changelog' : null,
			buildSignal,
			advancedSignals.signing ? 'artifact signing' : null,
			basicSignals.locking ? 'dependency locking' : null,
		].filter((signal): signal is string => signal !== null)

		ctx.setVerifiability(
			verifiabilityNeedsSourceCodeVisibility
				? verifiabilityRequiresSourceCodeAccess({ coreOnlyIsSufficient: false })
				: Verifiability.VERIFIABLE,
		)

		const sourceVisible = isSourcePubliclyVisible(ctx.features.licensing)

		if (verifiabilityNeedsSourceCodeVisibility && sourceVisible === null) {
			return unrated(ctx)
		}

		ctx.addRef(hasPublicChangelog, artifactSigning, dependencyLocking)

		if (advancedSignals.builds) {
			ctx.addRef(
				rt.reproducibleBuilds !== null && isSupported(rt.reproducibleBuilds)
					? rt.reproducibleBuilds
					: null,
				rt.hermeticBuilds !== null && isSupported(rt.hermeticBuilds) ? rt.hermeticBuilds : null,
			)
		} else {
			ctx.addRef(rt.reproducibleBuilds, rt.hermeticBuilds)
		}

		// Classification is group-based (basic pass + advanced level), not raw signal count.
		// Strong advanced-group coverage without basic signals remains PARTIAL.
		if (basicSignals.pass) {
			switch (advancedSignals.level) {
				case 'fail':
					return partialBasicPassAdvancedFail(ctx, supportedSignals)
				case 'partial':
					return partialBasicPassAdvancedPartial(ctx, supportedSignals, advancedSignals)
				case 'pass':
					return pass(ctx, supportedSignals)
			}
		} else {
			switch (advancedSignals.level) {
				case 'fail':
					return fail(ctx, basicSignals, unknownBasicSignals)
				case 'partial':
					return partialBasicFailAdvancedPartial(
						ctx,
						supportedSignals,
						basicSignals,
						advancedSignals,
					)
				case 'pass':
					return partialBasicFailAdvancedPass(ctx, supportedSignals, basicSignals)
			}
		}
	},
	aggregate: pickWorstRating,
}
