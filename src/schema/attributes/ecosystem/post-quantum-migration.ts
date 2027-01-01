import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import {
	AccountType,
	accountTypeName,
	type MaybeAlwaysPostQuantum,
	type PostQuantumMigratable,
} from '@/schema/features/account-support'
import type { PostQuantumMigration } from '@/schema/features/ecosystem/post-quantum-migration'
import {
	featureSupported,
	isSupported,
	notSupported,
	type Support,
	supported,
} from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { WalletType } from '@/schema/wallet-types'
import { markdown, paragraph, sentence } from '@/types/content'
import { isNonEmptyArray } from '@/types/utils/non-empty'
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

function evaluateMigration(
	ctx: EvaluationContext,
	accountType: AccountType,
	migration: Support<WithRef<PostQuantumMigration>>,
): Evaluation {
	ctx.addRef(migration)

	const typeName = accountTypeName(accountType)

	if (!isSupported(migration)) {
		return ctx.build({
			outcome: {
				id: 'no_migration',
				rating: Rating.FAIL,
				displayName: 'No post-quantum migration',
				shortExplanation: sentence(
					`{{WALLET_NAME}} does not help users migrate their ${typeName} accounts to post-quantum accounts.`,
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} does not let users migrate their existing ${typeName} accounts to post-quantum accounts.`,
			),
			howToImprove: paragraph(
				`{{WALLET_NAME}} should let users migrate their existing ${typeName} accounts to post-quantum accounts by signing a single transaction.`,
			),
		})
	}

	const singleTransaction = isSupported(migration.singleTransaction)
	const keepsAddress = isSupported(migration.keepsAddress)

	if (keepsAddress && !isSupported(migration.disablesEcdsaKey)) {
		return ctx.build({
			outcome: {
				id: 'migration_keeps_ecdsa_key',
				rating: Rating.FAIL,
				displayName: 'Migration keeps ECDSA key active',
				shortExplanation: sentence(
					`{{WALLET_NAME}}'s post-quantum migration leaves an ECDSA key active on ${typeName} accounts.`,
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} lets users migrate their ${typeName} accounts to post-quantum accounts, but an ECDSA key keeps its authority over the account. A quantum computer could still take it over.`,
			),
			howToImprove: paragraph(
				`{{WALLET_NAME}}'s migration should permanently disable every ECDSA key that has authority over ${typeName} accounts.`,
			),
		})
	}

	if (singleTransaction && keepsAddress) {
		return ctx.build({
			outcome: {
				id: 'single_transaction_migration',
				rating: Rating.PASS,
				displayName: 'Single-transaction post-quantum migration',
				shortExplanation: sentence(
					'{{WALLET_NAME}} lets users migrate to a post-quantum account by signing a single transaction.',
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} lets users migrate their existing accounts to post-quantum accounts by signing a single transaction. The account keeps its address, and no ECDSA key has authority over it anymore.',
			),
		})
	}

	const shortcomings = [
		...(singleTransaction ? [] : ['sign more than one transaction']),
		...(keepsAddress ? [] : ['move to a new address']),
	]

	return ctx.build({
		outcome: {
			id: 'complicated_migration',
			rating: Rating.PARTIAL,
			displayName: 'Complicated post-quantum migration',
			shortExplanation: sentence(
				`{{WALLET_NAME}} lets users migrate their ${typeName} accounts to post-quantum accounts, but they need to ${commaListFormat(shortcomings)}.`,
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} lets users migrate their existing ${typeName} accounts to post-quantum accounts. To do so, users need to ${commaListFormat(shortcomings)}.`,
		),
		howToImprove: paragraph(
			'{{WALLET_NAME}} should let users migrate by signing a single transaction, without changing the address of their account.',
		),
	})
}

function evaluateAccountType(
	ctx: EvaluationContext,
	accountType: AccountType,
	{ postQuantumMigration: migration }: PostQuantumMigratable | MaybeAlwaysPostQuantum,
): Evaluation {
	if (migration === null) {
		return unrated(ctx)
	}

	if (migration === 'ALWAYS_POST_QUANTUM') {
		return exempt(
			ctx,
			sentence(
				`{{WALLET_NAME}}'s ${accountTypeName(accountType)} accounts have always been post-quantum accounts, so there is nothing to migrate.`,
			),
		)
	}

	return evaluateMigration(ctx, accountType, migration)
}

const exampleMigration: PostQuantumMigration = {
	singleTransaction: featureSupported,
	keepsAddress: featureSupported,
	disablesEcdsaKey: featureSupported,
}

export const postQuantumMigration: Attribute = {
	id: 'postQuantumMigration',
	icon: 'chain_abstraction',
	displayName: 'PQ migration',
	wording: {
		midSentenceName: 'post-quantum migration',
	},
	question: sentence('Can users easily migrate their account to post-quantum signatures?'),
	why: markdown(`
		Every account controlled by an ECDSA key needs to migrate before a quantum
		computer can forge its signatures. Most users already have such an account,
		with assets, approvals, and a history tied to its address.

		If migrating takes many steps, or means moving every asset to a new
		address, many users will put it off until it is too late. Migrating an
		account should be as easy as signing a single transaction.
	`),
	methodology: markdown(`
		To get a passing rating, the wallet must let users migrate an existing
		account to a post-quantum account such that:

		- The user signs a single transaction.
		- The account keeps its address.
		- The migration permanently disables every ECDSA key that has authority
		  over the account. For EOAs, this is possible through
		  [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851). For smart accounts,
		  this covers all owners, validators, and modules.

		Each account type that the wallet supports is rated separately, and the
		worst rating applies. Smart accounts such as Safe and ERC-4337 accounts
		are included, because their owners are often ECDSA keys.

		Wallets that need more than one transaction, or that move users to a new
		address, get a partial rating. A migration to a new address does not need
		to disable the old ECDSA keys, because these keys have no authority over the
		new account. Wallets that keep the address but leave an ECDSA key active
		fail, because the account stays exposed. ERC-4337 accounts that have always
		been post-quantum accounts are exempt. MPC accounts are not covered.

		Wallets are rated as if [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851)
		and [EIP-8141](https://eips.ethereum.org/EIPS/eip-8141) were live on
		Ethereum.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence(
				'Users sign a single transaction to migrate, keep their address, and their ECDSA keys are permanently disabled.',
			),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
				AccountType.eoa,
				supported({ ...exampleMigration, ref: refNotNecessary }),
			),
		),
		partial: exampleRating(
			sentence('Users need to sign more than one transaction or move to a new address to migrate.'),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
				AccountType.eoa,
				supported({ ...exampleMigration, singleTransaction: notSupported, ref: refNotNecessary }),
			),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
				AccountType.eoa,
				supported({
					...exampleMigration,
					keepsAddress: notSupported,
					disablesEcdsaKey: notSupported,
					ref: refNotNecessary,
				}),
			),
		),
		fail: [
			exampleRating(
				sentence('The wallet does not let users migrate to a post-quantum account.'),
				evaluateMigration(
					EvaluationContext.forTest(() => postQuantumMigration),
					AccountType.eoa,
					notSupported,
				),
				evaluateMigration(
					EvaluationContext.forTest(() => postQuantumMigration),
					AccountType.safe,
					notSupported,
				),
			),
			exampleRating(
				sentence('The account keeps its address, but the migration leaves an ECDSA key active.'),
				evaluateMigration(
					EvaluationContext.forTest(() => postQuantumMigration),
					AccountType.eoa,
					supported({ ...exampleMigration, disablesEcdsaKey: notSupported, ref: refNotNecessary }),
				),
			),
		],
	},
	evaluate: ctx => {
		ctx.setVerifiability(Verifiability.VERIFIABLE)

		// TODO: Rate hardware and embedded wallets once their post-quantum
		// requirements are defined (e.g. PQ signing in hardware wallet firmware).
		if (ctx.features.type !== WalletType.SOFTWARE) {
			return exempt(ctx, sentence('This attribute only covers software wallets.'))
		}

		const { accountSupport } = ctx.features

		if (accountSupport === null) {
			return unrated(ctx)
		}

		const { eoa, eip7702, rawErc4337, safe } = accountSupport
		const evaluations: Array<Evaluation> = []

		if (isSupported(eoa)) {
			evaluations.push(evaluateAccountType(ctx, AccountType.eoa, eoa))
		}

		if (isSupported(eip7702)) {
			evaluations.push(evaluateAccountType(ctx, AccountType.eip7702, eip7702))
		}

		if (isSupported(rawErc4337)) {
			evaluations.push(evaluateAccountType(ctx, AccountType.rawErc4337, rawErc4337))
		}

		if (isSupported(safe)) {
			evaluations.push(evaluateAccountType(ctx, AccountType.safe, safe))
		}

		if (!isNonEmptyArray(evaluations)) {
			return exempt(
				ctx,
				sentence(
					'{{WALLET_NAME}} only supports MPC accounts, which this attribute does not cover.',
				),
			)
		}

		return pickWorstRating(evaluations)
	},
	aggregate: pickWorstRating,
}
