import type { SoftwareAttributeGroupId } from '@/data/software-wallets'
import { sentence } from '@/types/content'
import { setContains } from '@/types/utils/non-empty'
import type { RatedWalletStageSlice } from '@/utils/stage'

import { frameTransactions } from '../attributes/ecosystem/frame-transactions'
import { postQuantumMigration } from '../attributes/ecosystem/post-quantum-migration'
import { postQuantumAccount } from '../attributes/security/post-quantum-account'
import { postQuantumRiskWarnings } from '../attributes/security/post-quantum-risk-warnings'
import {
	evaluateWalletOnFlatTest,
	type WalletFlatTest,
	type WalletFlatTestEvaluation,
} from '../flat-test'
import { StageCriterionRating, variantsMustPassAttribute } from '../stages'
import { softwareWalletVariants } from '../stages/software-wallet-stages'
import { WalletType } from '../wallet-types'

/** The PQAI test for software wallets. */
export const softwareWalletPqaiTest: WalletFlatTest<SoftwareAttributeGroupId> = {
	id: 'pqai:software',
	label: 'PQAI Test',
	badgeLabel: 'PQAI',
	resultLabels: {
		[StageCriterionRating.PASS]: {
			label: 'Pass',
			title: 'Passes the PQAI test',
		},
		[StageCriterionRating.FAIL]: {
			label: 'Fail',
			title: 'Fails the PQAI test',
		},
		[StageCriterionRating.UNRATED]: {
			label: 'Unrated',
			title: 'Not enough data to rate the PQAI test',
		},
	},
	description: sentence(
		"The wallet protects its users from quantum computers, and guides them through Ethereum's transition to post-quantum signatures.",
	),
	criteria: [
		{
			id: 'post_quantum_account',
			description: sentence(
				'The wallet must create formally verified post-quantum accounts by default, with no active ECDSA key.',
			),
			rationale: sentence(`
				An account is only safe from quantum computers if no ECDSA key can act on its behalf,
				and if the code that replaces this key is correct.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, postQuantumAccount),
			displayName: 'PQ Account',
			icon: 'account_type',
		},
		{
			id: 'post_quantum_migration',
			description: sentence(
				'The wallet must let users migrate an existing account by signing a single transaction that keeps its address and permanently disables its ECDSA key.',
			),
			rationale: sentence(`
				Every account that relies on ECDSA signatures needs to migrate. The easier it is,
				the fewer users are left behind. An account whose ECDSA key still works is not
				protected, because a quantum computer could recover this key and take the account over.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, postQuantumMigration),
			displayName: 'PQ Migration',
			icon: 'chain_abstraction',
		},
		{
			id: 'post_quantum_risk_warnings',
			description: sentence(
				'The wallet must warn users about accounts, contracts, and assets that the transition puts at risk.',
			),
			rationale: sentence(`
				Disabling an ECDSA key can lock users out of contracts that rely on it, and some
				assets can stay exposed after migration. Users need to know before they sign.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, postQuantumRiskWarnings, {
				allowPartial: false,
				ifUnverifiable: sentence(
					"{{WALLET_NAME}}'s post-quantum risk warnings cannot be publicly verified.",
				),
				ifNoVariantInScope: null,
			}),
			displayName: 'PQ Risk Warnings',
			icon: 'scam_prevention',
		},
		{
			id: 'frame_transactions',
			description: sentence('The wallet must be able to create and send frame transactions.'),
			rationale: sentence(`
				Frame transactions let a post-quantum account send transactions by itself, without an
				ECDSA key and without relying on an external provider.
			`),
			evaluate: variantsMustPassAttribute(softwareWalletVariants, frameTransactions),
			displayName: 'Frame Transactions',
			icon: 'transaction_batching',
		},
	],
	applicableTo: wallet => setContains<WalletType>(wallet.types, WalletType.SOFTWARE),
}

/**
 * Evaluate a wallet on the PQAI test.
 * Returns `'NOT_APPLICABLE'` if the test does not apply to the wallet.
 */
export function getWalletPqaiEvaluation(
	wallet: RatedWalletStageSlice,
): WalletFlatTestEvaluation<string> | 'NOT_APPLICABLE' {
	return evaluateWalletOnFlatTest(wallet, softwareWalletPqaiTest)
}
