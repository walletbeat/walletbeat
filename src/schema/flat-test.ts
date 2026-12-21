import type { WBIconID } from '@/styles/wbicons'
import type { Content } from '@/types/content'
import { getErrorMessage } from '@/types/errors'
import { type NonEmptyArray, nonEmptyMap } from '@/types/utils/non-empty'
import { Enum } from '@/utils/enum'

import {
	type StageCriterionEvaluation,
	StageCriterionRating,
	type StageEvaluatableWallet,
	type WalletStageCriterion,
} from './stages'

/** A criterion of a flat test. */
export interface FlatTestCriterion<
	_AttributeGroupId extends string,
> extends WalletStageCriterion<_AttributeGroupId> {
	/**
	 * Icon shown next to this criterion when it is listed.
	 * Usually the icon of the attribute that the criterion evaluates.
	 */
	icon: WBIconID
}

/**
 * A flat test: a pass/fail test that a wallet passes only if it passes every
 * criterion. Unlike a stage, a flat test is a single flat list of criteria.
 */
export interface WalletFlatTest<_AttributeGroupId extends string> {
	/** An ID for this test, prefixed by the test family (e.g. `walkaway:`). */
	id: `${string}:${string}`

	/** A human-readable label for this test. */
	label: string

	/** Short name shown on wallet badges, e.g. "Walkaway". */
	badgeLabel: string

	/**
	 * Test-specific wording for each result.
	 * Icons and colors come from `stageCriterionRatings`.
	 */
	resultLabels: Record<FlatTestResult, { label: string; title: string }>

	/** A description of what this test represents. */
	description: Content

	/**
	 * The criteria for this test.
	 * Wallets must `PASS` all of these criteria in order to pass the test.
	 * Exempt criteria count as passing.
	 */
	criteria: NonEmptyArray<FlatTestCriterion<_AttributeGroupId>>

	/** Returns whether this test applies to the given wallet. */
	applicableTo: (wallet: StageEvaluatableWallet<_AttributeGroupId>) => boolean
}

/**
 * The overall result of a wallet on a flat test.
 * Uses the stage criterion ratings, except `EXEMPT`: a wallet that the test
 * does not apply to is not evaluated at all.
 */
export type FlatTestResult = Exclude<StageCriterionRating, StageCriterionRating.EXEMPT>

/** All flat test results, in display order. */
export const flatTestResults = new Enum<FlatTestResult>({
	[StageCriterionRating.PASS]: true,
	[StageCriterionRating.FAIL]: true,
	[StageCriterionRating.UNRATED]: true,
})

/** The evaluation of one flat test criterion for one wallet. */
export interface FlatTestCriterionEvaluation<_AttributeGroupId extends string> {
	criterion: FlatTestCriterion<_AttributeGroupId>
	evaluation: StageCriterionEvaluation
}

/** The result of evaluating a wallet on a flat test. */
export interface WalletFlatTestEvaluation<_AttributeGroupId extends string> {
	/** The test the wallet was evaluated on. */
	test: WalletFlatTest<_AttributeGroupId>

	/** The overall result. */
	result: FlatTestResult

	/** Per-criterion evaluations, in the order of `test.criteria`. */
	criteria: NonEmptyArray<FlatTestCriterionEvaluation<_AttributeGroupId>>
}

/**
 * Evaluate a wallet on a flat test.
 * A failed criterion makes the whole test fail, even if other criteria are
 * unrated. Returns `'NOT_APPLICABLE'` if the test does not apply to the wallet.
 */
export function evaluateWalletOnFlatTest<_AttributeGroupId extends string>(
	wallet: StageEvaluatableWallet<_AttributeGroupId>,
	test: WalletFlatTest<_AttributeGroupId>,
): WalletFlatTestEvaluation<_AttributeGroupId> | 'NOT_APPLICABLE' {
	if (!test.applicableTo(wallet)) {
		return 'NOT_APPLICABLE'
	}

	const criteria = nonEmptyMap(test.criteria, criterion => {
		try {
			return { criterion, evaluation: criterion.evaluate(wallet) }
		} catch (e) {
			throw new Error(`Test ${test.id}: criterion ${criterion.id}: ${getErrorMessage(e)}`, {
				cause: e,
			})
		}
	})

	const hasRating = (rating: StageCriterionRating): boolean =>
		criteria.some(({ evaluation }) => evaluation.rating === rating)

	if (hasRating(StageCriterionRating.FAIL)) {
		return { test, result: StageCriterionRating.FAIL, criteria }
	}

	if (hasRating(StageCriterionRating.UNRATED)) {
		return { test, result: StageCriterionRating.UNRATED, criteria }
	}

	return { test, result: StageCriterionRating.PASS, criteria }
}
