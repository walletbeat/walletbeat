import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import { AccountType, supportsAccountType } from '@/schema/features/account-support'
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
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

/** Account types that are controlled by an ECDSA key at the protocol level. */
const eoaBasedAccountTypes = [AccountType.eoa, AccountType.mpc, AccountType.eip7702]

function evaluateMigration(
	ctx: EvaluationContext,
	migration: Support<WithRef<PostQuantumMigration>>,
): Evaluation {
	ctx.addRef(migration)

	if (!isSupported(migration)) {
		return ctx.build({
			outcome: {
				id: 'no_migration',
				rating: Rating.FAIL,
				displayName: 'No post-quantum migration',
				shortExplanation: sentence(
					'{{WALLET_NAME}} does not help users migrate to a post-quantum account.',
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} does not let users migrate their existing accounts to post-quantum accounts.',
			),
			howToImprove: paragraph(
				'{{WALLET_NAME}} should let users migrate their existing accounts to post-quantum accounts by signing a single transaction.',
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
					"{{WALLET_NAME}}'s post-quantum migration leaves the old ECDSA key active.",
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} lets users migrate to a post-quantum account, but the ECDSA key keeps its authority over the account. A quantum computer could still take it over.',
			),
			howToImprove: paragraph(
				"{{WALLET_NAME}}'s migration should permanently disable the ECDSA key of the account.",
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
				'{{WALLET_NAME}} lets users migrate their existing accounts to post-quantum accounts by signing a single transaction. The account keeps its address, and its ECDSA key is permanently disabled.',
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
				`{{WALLET_NAME}} lets users migrate to a post-quantum account, but they need to ${commaListFormat(shortcomings)}.`,
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} lets users migrate their existing accounts to post-quantum accounts. To do so, users need to ${commaListFormat(shortcomings)}.`,
		),
		howToImprove: paragraph(
			'{{WALLET_NAME}} should let users migrate by signing a single transaction, without changing the address of their account.',
		),
	})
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
		- The migration permanently disables the account's ECDSA key, such as
		  through [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851).

		Wallets that need more than one transaction, or that move users to a new
		address, get a partial rating. A migration to a new address does not need
		to disable the old ECDSA key, because this key has no authority over the
		new account. Wallets that keep the address but leave the ECDSA key active
		fail, because the account stays exposed. Wallets without any account
		controlled by an ECDSA key at the protocol level are exempt, and so are
		wallets whose accounts have always been post-quantum accounts.

		Wallets are rated as if [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851)
		and [EIP-8141](https://eips.ethereum.org/EIPS/eip-8141) were live on
		Ethereum.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence(
				'Users sign a single transaction to migrate, keep their address, and their ECDSA key is permanently disabled.',
			),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
				supported({ ...exampleMigration, ref: refNotNecessary }),
			),
		),
		partial: exampleRating(
			sentence('Users need to sign more than one transaction or move to a new address to migrate.'),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
				supported({ ...exampleMigration, singleTransaction: notSupported, ref: refNotNecessary }),
			),
			evaluateMigration(
				EvaluationContext.forTest(() => postQuantumMigration),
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
					notSupported,
				),
			),
			exampleRating(
				sentence('The account keeps its address, but the migration leaves its ECDSA key active.'),
				evaluateMigration(
					EvaluationContext.forTest(() => postQuantumMigration),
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

		if (!eoaBasedAccountTypes.some(type => supportsAccountType(accountSupport, type))) {
			return exempt(
				ctx,
				sentence(
					'{{WALLET_NAME}} does not support accounts that are controlled by an ECDSA key at the protocol level.',
				),
			)
		}

		if (ctx.features.ecosystem.postQuantumMigration === null) {
			return unrated(ctx)
		}

		if (ctx.features.ecosystem.postQuantumMigration === 'ALWAYS_POST_QUANTUM') {
			return exempt(
				ctx,
				sentence(
					'All {{WALLET_NAME}} accounts have always been post-quantum accounts, so there is nothing to migrate.',
				),
			)
		}

		return evaluateMigration(ctx, ctx.features.ecosystem.postQuantumMigration)
	},
	aggregate: pickWorstRating,
}
