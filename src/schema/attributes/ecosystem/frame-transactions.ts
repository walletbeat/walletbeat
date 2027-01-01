import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import type { FrameTransactionSupport } from '@/schema/features/ecosystem/frame-transactions'
import { isSupported, notSupported, supported } from '@/schema/features/support'
import { refNotNecessary } from '@/schema/reference'
import { WalletType } from '@/schema/wallet-types'
import { markdown, mdParagraph, sentence } from '@/types/content'

import { exempt, pickWorstRating, unrated } from '../common'

const frameTransactionEipLink = '[EIP-8141](https://eips.ethereum.org/EIPS/eip-8141)'

function evaluateFrameTransactions(
	ctx: EvaluationContext,
	support: FrameTransactionSupport,
): Evaluation {
	ctx.addRef(support)

	if (!isSupported(support)) {
		return ctx.build({
			outcome: {
				id: 'no_frame_transactions',
				rating: Rating.FAIL,
				displayName: 'No frame transaction support',
				shortExplanation: sentence('{{WALLET_NAME}} does not support frame transactions.'),
			},
			details: mdParagraph(
				`{{WALLET_NAME}} cannot create and send ${frameTransactionEipLink} frame transactions.`,
			),
			howToImprove: mdParagraph(
				`{{WALLET_NAME}} should support creating and sending ${frameTransactionEipLink} frame transactions.`,
			),
		})
	}

	return ctx.build({
		outcome: {
			id: 'frame_transactions',
			rating: Rating.PASS,
			displayName: 'Frame transaction support',
			shortExplanation: sentence('{{WALLET_NAME}} supports frame transactions.'),
		},
		details: mdParagraph(
			`{{WALLET_NAME}} can create and send ${frameTransactionEipLink} frame transactions.`,
		),
	})
}

export const frameTransactions: Attribute = {
	id: 'frameTransactions',
	icon: 'transaction_batching',
	displayName: 'Frame transactions',
	wording: {
		midSentenceName: 'frame transaction support',
	},
	question: sentence('Does the wallet support frame transactions?'),
	// TODO: Remove last line once frame transactions are live.
	why: markdown(`
		Regular Ethereum transactions must be signed with an ECDSA key, which a
		quantum computer could forge. An account that uses post-quantum signatures
		cannot send them by itself.

		${frameTransactionEipLink} adds frame transactions, which its authors
		describe as a native way off elliptic-curve cryptography and onto
		post-quantum signatures. Frame transactions matter for post-quantum
		security in three ways:

		- **Post-quantum signatures**: The code of the account decides how to
		  validate a transaction. Transactions can carry proofs that the protocol
		  checks, including signatures from leanSPHINCS, a hash-based
		  post-quantum scheme.
		- **Single-transaction migration**: An existing account can sign one
		  frame transaction that hands its control to new code and permanently
		  disables its ECDSA key, through
		  [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851). The account keeps
		  its address and its assets.
		- **No external provider**: A post-quantum account can send transactions
		  and pay for its own gas through the public mempool. It does not need an
		  external provider, such as a relayer, that still holds an ECDSA key.

		Frame transactions also let accounts batch operations, rotate their keys,
		and pay for gas in other tokens.
	`),
	methodology: markdown(`
		Wallets get a passing rating if they can create and send
		${frameTransactionEipLink} frame transactions, and fail otherwise.

		Wallets are rated as if ${frameTransactionEipLink} were live on Ethereum.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence('The wallet can create and send frame transactions.'),
			evaluateFrameTransactions(
				EvaluationContext.forTest(() => frameTransactions),
				supported({ ref: refNotNecessary }),
			),
		),
		fail: exampleRating(
			sentence('The wallet cannot create and send frame transactions.'),
			evaluateFrameTransactions(
				EvaluationContext.forTest(() => frameTransactions),
				{ ...notSupported, ref: refNotNecessary },
			),
		),
	},
	evaluate: ctx => {
		ctx.setVerifiability(Verifiability.VERIFIABLE)

		// TODO: Rate hardware and embedded wallets once their post-quantum
		// requirements are defined (e.g. PQ signing in hardware wallet firmware).
		if (ctx.features.type !== WalletType.SOFTWARE) {
			return exempt(ctx, sentence('This attribute only covers software wallets.'))
		}

		if (ctx.features.ecosystem.frameTransactions === null) {
			return unrated(ctx)
		}

		return evaluateFrameTransactions(ctx, ctx.features.ecosystem.frameTransactions)
	},
	aggregate: pickWorstRating,
}
