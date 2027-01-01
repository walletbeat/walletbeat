import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import {
	EcdsaAuthority,
	type PostQuantumAccount,
	PostQuantumSignatureScheme,
	postQuantumSignatureSchemeName,
} from '@/schema/features/security/post-quantum-account'
import {
	isSupported,
	notSupported,
	notSupportedWith,
	type Support,
	supported,
} from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { verifiabilityRequiresAtLeastOneReference } from '@/schema/verifiability'
import { WalletType } from '@/schema/wallet-types'
import { markdown, paragraph, sentence } from '@/types/content'
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

function evaluatePostQuantumAccount(
	ctx: EvaluationContext,
	account: Support<WithRef<PostQuantumAccount>>,
): Evaluation {
	ctx.addRef(account)

	if (!isSupported(account)) {
		return ctx.build({
			outcome: {
				id: 'no_post_quantum_account',
				rating: Rating.FAIL,
				displayName: 'No post-quantum accounts',
				shortExplanation: sentence('{{WALLET_NAME}} does not support post-quantum accounts.'),
			},
			details: paragraph(
				'{{WALLET_NAME}} does not support accounts controlled by a post-quantum signature scheme. A quantum computer could forge signatures for the accounts of its users.',
			),
			howToImprove: paragraph(
				'{{WALLET_NAME}} should create accounts controlled by a post-quantum signature scheme by default.',
			),
		})
	}

	ctx.addRef(account.formalVerification)

	const schemeName = postQuantumSignatureSchemeName(account.signatureScheme.scheme)

	if (account.ecdsaAuthority.authority === EcdsaAuthority.ACTIVE) {
		return ctx.build({
			outcome: {
				id: 'ecdsa_key_still_active',
				rating: Rating.FAIL,
				displayName: 'ECDSA key still active',
				shortExplanation: sentence(
					"{{WALLET_NAME}}'s post-quantum accounts can still be controlled by an ECDSA key.",
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} supports accounts that use ${schemeName} signatures. However, an ECDSA key can still act on behalf of these accounts, so a quantum computer could still take them over.`,
			),
			howToImprove: paragraph(
				"{{WALLET_NAME}} should permanently disable the ECDSA key of its users' post-quantum accounts.",
			),
		})
	}

	const isVerified = isSupported(account.formalVerification)

	if (account.defaultForNewAccounts && isVerified) {
		return ctx.build({
			outcome: {
				id: 'post_quantum_account_by_default',
				rating: Rating.PASS,
				displayName: 'Post-quantum accounts by default',
				shortExplanation: sentence(
					'{{WALLET_NAME}} creates formally verified post-quantum accounts by default.',
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} creates accounts that use ${schemeName} signatures by default. The code that verifies these signatures is formally verified, and no ECDSA key can act on behalf of these accounts.`,
			),
		})
	}

	const shortcomings = [
		...(account.defaultForNewAccounts ? [] : ['not the default for new accounts']),
		...(isVerified ? [] : ['not formally verified']),
	]
	const improvements = [
		...(account.defaultForNewAccounts ? [] : ['create post-quantum accounts by default']),
		...(isVerified ? [] : ['formally verify the code that checks their signatures']),
	]

	return ctx.build({
		outcome: {
			id: account.defaultForNewAccounts
				? 'post_quantum_account_unverified'
				: isVerified
					? 'post_quantum_account_not_default'
					: 'post_quantum_account_not_default_unverified',
			rating: Rating.PARTIAL,
			displayName: 'Limited post-quantum accounts',
			shortExplanation: sentence(
				`{{WALLET_NAME}} supports post-quantum accounts, but they are ${commaListFormat(shortcomings)}.`,
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} supports accounts that use ${schemeName} signatures, but they are ${commaListFormat(shortcomings)}.`,
		),
		howToImprove: paragraph(`{{WALLET_NAME}} should ${commaListFormat(improvements)}.`),
	})
}

const exampleAccount: PostQuantumAccount = {
	signatureScheme: {
		ref: 'https://example.com/signature-scheme',
		scheme: PostQuantumSignatureScheme.LEAN_SPHINCS,
	},
	defaultForNewAccounts: true,
	ecdsaAuthority: {
		ref: 'https://example.com/ecdsa-authority',
		authority: EcdsaAuthority.NEVER_EXISTED,
	},
	formalVerification: supported({ ref: 'https://example.com/formal-verification' }),
}

export const postQuantumAccount: Attribute = {
	id: 'postQuantumAccount',
	icon: 'account_type',
	displayName: 'PQ account',
	wording: {
		midSentenceName: 'post-quantum account support',
	},
	question: sentence('Are the accounts of this wallet safe from quantum computers?'),
	why: markdown(`
		Most Ethereum accounts are controlled by an ECDSA key. A powerful enough
		quantum computer could derive this key from any signature that the account
		has made, and take all its funds.

		Post-quantum signature schemes do not have this weakness. An account is
		only safe if it uses such a scheme **and** no ECDSA key can still act on
		its behalf.

		These schemes and the contracts that verify them are new. A bug in this
		code could let anyone take over the account, or lock its owner out.
		Formal verification proves that the code does what it is meant to do.
	`),
	// TODO: Remove the last line once EIP-7851 goes live.
	methodology: markdown(`
		To get a passing rating, the wallet must meet all of these criteria:

		- New accounts use a post-quantum signature scheme by default.
		- No ECDSA key can act on behalf of these accounts. The key either never
		  existed, or was permanently disabled, such as through
		  [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851).
		- The code that verifies the account's signatures is formally verified.

		Wallets where an ECDSA key can still control the account fail, because the
		post-quantum signature scheme does not protect the account in this case.

		Wallets are rated as if [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851)
		and [EIP-8141](https://eips.ethereum.org/EIPS/eip-8141) were live on
		Ethereum.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence(
				'The wallet creates formally verified post-quantum accounts by default, and no ECDSA key can control them.',
			),
			evaluatePostQuantumAccount(
				EvaluationContext.forTest(() => postQuantumAccount),
				supported({ ...exampleAccount, ref: refNotNecessary }),
			),
		),
		partial: [
			exampleRating(
				sentence('The wallet supports post-quantum accounts, but does not create them by default.'),
				evaluatePostQuantumAccount(
					EvaluationContext.forTest(() => postQuantumAccount),
					supported({ ...exampleAccount, defaultForNewAccounts: false, ref: refNotNecessary }),
				),
			),
			exampleRating(
				sentence(
					'The wallet creates post-quantum accounts by default, but their code is not formally verified.',
				),
				evaluatePostQuantumAccount(
					EvaluationContext.forTest(() => postQuantumAccount),
					supported({
						...exampleAccount,
						formalVerification: notSupportedWith({
							ref: 'https://example.com/formal-verification',
						}),
						ref: refNotNecessary,
					}),
				),
			),
		],
		fail: [
			exampleRating(
				sentence('The wallet does not support post-quantum accounts.'),
				evaluatePostQuantumAccount(
					EvaluationContext.forTest(() => postQuantumAccount),
					notSupported,
				),
			),
			exampleRating(
				sentence('An ECDSA key can still control the post-quantum accounts of the wallet.'),
				evaluatePostQuantumAccount(
					EvaluationContext.forTest(() => postQuantumAccount),
					supported({
						...exampleAccount,
						ecdsaAuthority: { ref: refNotNecessary, authority: EcdsaAuthority.ACTIVE },
						ref: refNotNecessary,
					}),
				),
			),
		],
	},
	evaluate: ctx => {
		ctx.setVerifiability(
			verifiabilityRequiresAtLeastOneReference({ referenceCountsAs: Verifiability.VERIFIABLE }),
		)

		// TODO: Rate hardware and embedded wallets once their post-quantum
		// requirements are defined (e.g. PQ signing in hardware wallet firmware).
		if (ctx.features.type !== WalletType.SOFTWARE) {
			return exempt(ctx, sentence('This attribute only covers software wallets.'))
		}

		if (ctx.features.security.postQuantumAccount === null) {
			return unrated(ctx)
		}

		return evaluatePostQuantumAccount(ctx, ctx.features.security.postQuantumAccount)
	},
	aggregate: pickWorstRating,
}
