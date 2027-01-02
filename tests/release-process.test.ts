import { describe, expect, it } from 'vitest'

import { EvaluationContext, Rating } from '@/schema/attributes'
import { releaseProcess } from '@/schema/attributes/transparency/release-process'
import type { ResolvedFeatures } from '@/schema/features'
import { featureSupportedNoRef, notSupported } from '@/schema/features/support'

type ReleaseOverrides = Partial<{
	hasPublicChangelog: unknown
	artifactSigning: unknown
	dependencyLocking: unknown
	reproducibleBuilds: unknown
	hermeticBuilds: unknown
}>

function evaluateWith(overrides: ReleaseOverrides) {
	const features = {
		licensing: null,
		transparency: {
			releaseTransparency: {
				hasPublicChangelog: notSupported,
				artifactSigning: notSupported,
				dependencyLocking: notSupported,
				reproducibleBuilds: notSupported,
				hermeticBuilds: notSupported,
				...overrides,
			},
		},
		// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Test stub: only the release transparency fields are read by this attribute.
	} as unknown as ResolvedFeatures

	return releaseProcess.evaluate(EvaluationContext.create(releaseProcess, features))
}

describe('releaseProcess unknown inputs', () => {
	it('rates FAIL when an unknown locking input cannot change a known FAIL', () => {
		const outcome = evaluateWith({ dependencyLocking: null })

		expect(outcome.outcome.rating).toBe(Rating.FAIL)
		expect(outcome.outcome.id).toBe('fail')
		const details = JSON.stringify(outcome.details)
		expect(details).toContain('dependency locking')
		expect(details).toContain('not yet known')
		expect(JSON.stringify(outcome.howToImprove)).not.toContain('Dependency locking')
	})

	it('rates FAIL when an unknown changelog input cannot change a known FAIL', () => {
		const outcome = evaluateWith({ hasPublicChangelog: null, dependencyLocking: notSupported })

		expect(outcome.outcome.rating).toBe(Rating.FAIL)
		const details = JSON.stringify(outcome.details)
		expect(details).toContain('public changelog')
		expect(details).toContain('not yet known')
		expect(JSON.stringify(outcome.howToImprove)).not.toContain('Public changelog')
	})

	it('stays UNRATED when an unknown changelog could lift the result to PARTIAL', () => {
		const outcome = evaluateWith({
			hasPublicChangelog: null,
			dependencyLocking: featureSupportedNoRef,
		})

		expect(outcome.outcome.rating).toBe(Rating.UNRATED)
	})

	it('stays UNRATED when artifact signing is unknown', () => {
		const outcome = evaluateWith({ artifactSigning: null })

		expect(outcome.outcome.rating).toBe(Rating.UNRATED)
	})

	it('stays UNRATED when both build inputs are unknown', () => {
		const outcome = evaluateWith({ reproducibleBuilds: null, hermeticBuilds: null })

		expect(outcome.outcome.rating).toBe(Rating.UNRATED)
	})

	it('stays UNRATED when an unknown locking input could make the result PARTIAL', () => {
		const outcome = evaluateWith({
			dependencyLocking: null,
			hasPublicChangelog: featureSupportedNoRef,
		})

		expect(outcome.outcome.rating).toBe(Rating.UNRATED)
	})

	it('keeps the known FAIL text when nothing is unknown', () => {
		const outcome = evaluateWith({})

		expect(outcome.outcome.rating).toBe(Rating.FAIL)
		expect(JSON.stringify(outcome.details)).not.toContain('not yet known')
	})
})
