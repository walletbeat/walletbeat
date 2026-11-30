import type { SoftwareAttributeGroupId } from '@/data/software-wallets'
import { sentence } from '@/types/content'
import { setContains } from '@/types/utils/non-empty'
import { commaListFormat } from '@/types/utils/text'

import { accountPortability } from '../attributes/self-sovereignty/account-portability'
import { accountUnruggability } from '../attributes/self-sovereignty/account-unruggability'
import { l1ProviderIndependence } from '../attributes/self-sovereignty/l1-provider-independence'
import { transactionInclusion } from '../attributes/self-sovereignty/transaction-inclusion'
import { isSupported } from '../features/support'
import { isSourcePubliclyVisible } from '../features/transparency/license'
import {
	type StageCriterionEvaluation,
	stageCriterionEvaluationPerVariant,
	StageCriterionRating,
	variantsMustPassAttribute,
} from '../stages'
import { softwareWalletVariants } from '../stages/software-wallet-stages'
import { evaluateWalletOnWalkawayTest, type WalkawayTestResult, type WalletWalkawayEvaluation, type WalletWalkawayTest } from '../walkaway'
import { WalletType } from '../wallet-types'
import type { RatedWalletStageSlice } from '@/utils/stage'

/**
 * Evaluates whether anyone can rebuild each of a software wallet's variants
 * from its constituent parts and verify that the result matches the released
 * wallet. This requires publicly available source code, hermetic builds, and
 * reproducible builds.
 */
const softwareWalletIndependentReassembly =
	stageCriterionEvaluationPerVariant<SoftwareAttributeGroupId>(
		softwareWalletVariants,
		(variantWallet): StageCriterionEvaluation => {
			const sourceVisible = isSourcePubliclyVisible(variantWallet.features.licensing)
			const { reproducibleBuilds, hermeticBuilds } =
				variantWallet.features.transparency.releaseTransparency
			const missing = commaListFormat([
				sourceVisible === false && 'publicly available source code',
				hermeticBuilds !== null && !isSupported(hermeticBuilds) && 'hermetic builds',
				reproducibleBuilds !== null && !isSupported(reproducibleBuilds) && 'reproducible builds',
			])

			if (missing !== '') {
				return {
					rating: StageCriterionRating.FAIL,
					explanation: sentence(`{{WALLET_NAME}} does not have ${missing}.`),
				}
			}

			if (sourceVisible === null || reproducibleBuilds === null || hermeticBuilds === null) {
				return { rating: StageCriterionRating.UNRATED }
			}

			return {
				rating: StageCriterionRating.PASS,
				explanation: sentence(
					'{{WALLET_NAME}} has publicly available source code, hermetic builds, and reproducible builds.',
				),
			}
		},
	)

/** The walkaway test for software wallets. */
export const softwareWalletWalkawayTest: WalletWalkawayTest<SoftwareAttributeGroupId> = {
	id: 'walkaway:software',
	label: 'Walkaway Test',
	description: sentence(
		'The wallet keeps working, and its users stay in control of their funds, even if its development team and servers disappear.',
	),
	criteria: [
		{
			id: 'l1_provider_independence',
			description: sentence(
				'The wallet must perform basic operations on Ethereum L1 using only a self-hosted node.',
			),
			rationale: sentence(`
				If the wallet team's default infrastructure goes away, users must still be able to
				see their balances and send transactions through a node they control.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, l1ProviderIndependence),
			displayName: 'L1 Provider Independence',
		},
		{
			id: 'transaction_inclusion',
			description: sentence(
				'The wallet must allow users to withdraw L2 funds to Ethereum L1 without relying on intermediaries.',
			),
			rationale: sentence(`
				If L2 operators stop including the user's transactions, users must still be able to
				get their funds out by force-withdrawing through Ethereum L1.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, transactionInclusion),
			displayName: 'Transaction Inclusion',
		},
		{
			id: 'account_portability',
			description: sentence(
				'The wallet must allow users to freely export their account to another wallet.',
			),
			rationale: sentence(`
				If the wallet stops working, users must be able to take their account to a
				different wallet and keep using it there.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, accountPortability),
			displayName: 'Account Portability',
		},
		{
			id: 'account_unruggability',
			description: sentence(
				"No external party must be able to take over the account without the user's consent.",
			),
			rationale: sentence(`
				If the wallet team or its infrastructure is compromised, the attacker must not be
				able to take over existing user accounts after the fact.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, accountUnruggability, {
				allowPartial: false,
				ifUnverifiable: sentence(
					"{{WALLET_NAME}}'s account unruggability cannot be publicly verified.",
				),
				ifNoVariantInScope: null,
			}),
			displayName: 'Account Unruggability',
		},
		{
			id: 'independent_reassembly',
			description: sentence(
				'Anyone must be able to build the wallet from its source code and verify that the result matches the released wallet.',
			),
			rationale: sentence(`
				If the wallet team stops publishing releases, anyone must be able to rebuild the
				wallet and confirm that it is the same as the released one. This takes public source
				code to build from, hermetic builds so that the build does not depend on servers that
				may go away, and reproducible builds so that the result matches the released wallet
				exactly.
			`),
			evaluate: softwareWalletIndependentReassembly,
			displayName: 'Independent Reassembly',
		},
	],
	applicableTo: wallet => setContains<WalletType>(wallet.types, WalletType.SOFTWARE),
}

/** All walkaway tests, in display priority order. */

/**
 * Evaluate a wallet on the first walkaway test that applies to it.
 * Returns `'NOT_APPLICABLE'` if no walkaway test applies.
 */
export function getWalletWalkawayEvaluation(
	wallet: RatedWalletStageSlice,
): WalletWalkawayEvaluation<string> | 'NOT_APPLICABLE' {
	for (const test of allWalkawayTests) {
		const evaluation = evaluateWalletOnWalkawayTest(wallet, test)

		if (evaluation !== 'NOT_APPLICABLE') {
			return evaluation
		}
	}

	return 'NOT_APPLICABLE'
}

/**
 * Walkaway-specific wording for each result.
 * Icons and colors come from `stageCriterionRatings`.
 */
export const walkawayTestResultLabels = {
	[StageCriterionRating.PASS]: {
		label: 'Pass',
		title: 'Passes the walkaway test',
	},
	[StageCriterionRating.FAIL]: {
		label: 'Fail',
		title: 'Fails the walkaway test',
	},
	[StageCriterionRating.UNRATED]: {
		label: 'Unrated',
		title: 'Not enough data to rate the walkaway test',
	},
} as const satisfies Record<WalkawayTestResult, { label: string; title: string }>

export const allWalkawayTests = [softwareWalletWalkawayTest] as const