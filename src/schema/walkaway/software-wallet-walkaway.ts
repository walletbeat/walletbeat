import type { SoftwareAttributeGroupId } from '@/data/software-wallets'
import { sentence } from '@/types/content'
import { type NonEmptyArray, setContains } from '@/types/utils/non-empty'
import { commaListFormat } from '@/types/utils/text'
import type { RatedWalletStageSlice } from '@/utils/stage'

import { accountPortability } from '../attributes/self-sovereignty/account-portability'
import { accountUnruggability } from '../attributes/self-sovereignty/account-unruggability'
import { l1ProviderIndependence } from '../attributes/self-sovereignty/l1-provider-independence'
import {
	TransactionSubmissionL2Support,
	transactionSubmissionL2TypeName,
	transactionSubmissionL2Types,
} from '../features/self-sovereignty/transaction-submission'
import { isSupported } from '../features/support'
import { isSourcePubliclyVisible } from '../features/transparency/license'
import {
	type StageCriterionEvaluation,
	stageCriterionEvaluationPerVariant,
	StageCriterionRating,
	variantsMustPassAttribute,
} from '../stages'
import { softwareWalletVariants } from '../stages/software-wallet-stages'
import {
	evaluateWalletOnWalkawayTest,
	type WalkawayTestResult,
	type WalletWalkawayEvaluation,
	type WalletWalkawayTest,
} from '../walkaway'
import { WalletType } from '../wallet-types'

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
			const requirements: NonEmptyArray<{ name: string; met: boolean | null }> = [
				{ name: 'publicly available source code', met: sourceVisible },
				{
					name: 'hermetic builds',
					met: hermeticBuilds === null ? null : isSupported(hermeticBuilds),
				},
				{
					name: 'reproducible builds',
					met: reproducibleBuilds === null ? null : isSupported(reproducibleBuilds),
				},
			]
			const knownMissing = requirements.filter(({ met }) => met === false)
			const unknown = requirements.filter(({ met }) => met === null)

			if (knownMissing.length > 0) {
				const missingText = `{{WALLET_NAME}} does not have ${commaListFormat(knownMissing.map(({ name }) => name))}`
				const unknownText =
					unknown.length > 0
						? `, and it is unknown whether it has ${commaListFormat(
								unknown.map(({ name }) => name),
								'or',
							)}`
						: ''

				return {
					rating: StageCriterionRating.FAIL,
					explanation: sentence(`${missingText}${unknownText}.`),
				}
			}

			if (unknown.length > 0) {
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

/**
 * Evaluates whether users of each of a software wallet's variants can get
 * their transactions included without relying on intermediaries.
 *
 * Every wallet must be able to broadcast L1 transactions on its own. A wallet
 * with built-in bridging must also support force-withdrawal for every L2 type
 * that it supports by default, so that users can bring bridged funds back to
 * L1 without relying on L2 operators.
 *
 * A known failure fails the criterion even when other data is unknown.
 */
const softwareWalletWalkawayTransactionInclusion =
	stageCriterionEvaluationPerVariant<SoftwareAttributeGroupId>(
		softwareWalletVariants,
		(variantWallet): StageCriterionEvaluation => {
			const submission = variantWallet.features.selfSovereignty.transactionSubmission

			if (submission === null) {
				return { rating: StageCriterionRating.UNRATED }
			}

			const l1Broadcast = [
				submission.l1.selfBroadcastViaDirectGossip,
				submission.l1.selfBroadcastViaSelfHostedNode,
			]
			const canBroadcastL1 = l1Broadcast.some(
				broadcast => broadcast !== null && isSupported(broadcast),
			)
				? true
				: l1Broadcast.includes(null)
					? null
					: false
			const { chainAbstraction } = variantWallet.features
			const hasBuiltInBridging =
				chainAbstraction === null ? null : isSupported(chainAbstraction.bridging.builtInBridging)
			const supportedL2Types = transactionSubmissionL2Types.filter(
				l2Type =>
					submission.l2[l2Type] !==
					TransactionSubmissionL2Support.NOT_SUPPORTED_BY_WALLET_BY_DEFAULT,
			)
			const unknownL2Types = supportedL2Types.filter(l2Type => submission.l2[l2Type] === null)
			const noForceWithdrawalL2Types = supportedL2Types.filter(
				l2Type =>
					submission.l2[l2Type] === TransactionSubmissionL2Support.SUPPORTED_BUT_NO_FORCE_INCLUSION,
			)
			const canWithdrawBridgedFunds = ((): boolean | null => {
				if (hasBuiltInBridging === false) {
					return true
				}

				if (noForceWithdrawalL2Types.length > 0) {
					return hasBuiltInBridging === null ? null : false
				}

				return unknownL2Types.length > 0 ? null : true
			})()
			const requirements: NonEmptyArray<{
				capability: string
				failure: string
				met: boolean | null
			}> = [
				{
					capability: 'can broadcast L1 transactions without relying on intermediaries',
					failure: 'cannot broadcast L1 transactions without relying on intermediaries',
					met: canBroadcastL1,
				},
				{
					capability: 'lets users withdraw all bridged funds without relying on intermediaries',
					failure: `lets users bridge funds to L2s but does not support force-withdrawal from ${commaListFormat(noForceWithdrawalL2Types.map(transactionSubmissionL2TypeName))} L2s`,
					met: canWithdrawBridgedFunds,
				},
			]
			const knownFailures = requirements.filter(({ met }) => met === false)
			const unknown = requirements.filter(({ met }) => met === null)

			if (knownFailures.length > 0) {
				const failureText = `{{WALLET_NAME}} ${commaListFormat(knownFailures.map(({ failure }) => failure))}`
				const unknownText =
					unknown.length > 0
						? `, and it is unknown whether it ${commaListFormat(
								unknown.map(({ capability }) => capability),
								'or',
							)}`
						: ''

				return {
					rating: StageCriterionRating.FAIL,
					explanation: sentence(`${failureText}${unknownText}.`),
				}
			}

			if (unknown.length > 0) {
				return { rating: StageCriterionRating.UNRATED }
			}

			if (hasBuiltInBridging === false) {
				return {
					rating: StageCriterionRating.PASS,
					explanation: sentence(
						'{{WALLET_NAME}} can broadcast L1 transactions without relying on intermediaries, and does not let users bridge funds to L2s.',
					),
				}
			}

			return {
				rating: StageCriterionRating.PASS,
				explanation: sentence(
					'{{WALLET_NAME}} can broadcast L1 transactions without relying on intermediaries, and supports force-withdrawal from every L2 type that it supports.',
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
			icon: 'l1_provider_independence',
		},
		{
			id: 'transaction_inclusion',
			description: sentence(`
				The wallet must be able to get its users' transactions included on Ethereum L1 without
				relying on intermediaries. If the wallet lets users bridge funds to L2s, it must also
				let them withdraw those funds to Ethereum L1 without relying on intermediaries.
			`),
			rationale: sentence(`
				If the wallet's servers or RPC providers stop relaying transactions, users must still
				be able to get them included on Ethereum L1. A wallet that helps users bridge funds to
				an L2 must also let them bridge those funds back on their own, by force-withdrawing
				through Ethereum L1 if L2 operators censor them.
			`),
			evaluate: softwareWalletWalkawayTransactionInclusion,
			displayName: 'Transaction Inclusion',
			icon: 'transaction_inclusion',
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
			icon: 'account_portability',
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
			icon: 'account_unruggability',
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
			icon: 'release_process_transparency',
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
