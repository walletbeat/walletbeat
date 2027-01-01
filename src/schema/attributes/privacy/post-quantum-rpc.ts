import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import {
	type DefaultL1Rpc,
	type DefaultL1RpcEndpoint,
	isPostQuantumTlsKeyExchange,
	TlsCertificateKeyType,
	TlsKeyExchange,
} from '@/schema/features/privacy/default-l1-rpc'
import { featureSupported, isSupported, notSupported } from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { verifiabilityRequiresAtLeastOneReference } from '@/schema/verifiability'
import { WalletType } from '@/schema/wallet-types'
import { markdown, paragraph, sentence } from '@/types/content'
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

function hasPostQuantumKeyExchange({ tls }: DefaultL1RpcEndpoint): boolean {
	return tls !== 'NO_TLS' && isPostQuantumTlsKeyExchange(tls.keyExchange)
}

function formatHosts(endpoints: DefaultL1RpcEndpoint[]): string {
	return commaListFormat(endpoints.map(({ host }) => `\`${host}\``))
}

function evaluateDefaultL1Rpc(ctx: EvaluationContext, rpc: WithRef<DefaultL1Rpc>): Evaluation {
	ctx.addRef(rpc)

	const unencrypted = rpc.endpoints.filter(({ tls }) => tls === 'NO_TLS')

	if (unencrypted.length > 0) {
		return ctx.build({
			outcome: {
				id: 'unencrypted_rpc',
				rating: Rating.FAIL,
				displayName: 'Unencrypted RPC connection',
				shortExplanation: sentence(
					'{{WALLET_NAME}} connects to a default Ethereum RPC endpoint without encryption.',
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} does not encrypt its connection to ${formatHosts(unencrypted)}. Anyone on the network path can read this traffic today, without a quantum computer.`,
			),
			howToImprove: paragraph(
				'{{WALLET_NAME}} should connect to all of its default RPC endpoints over TLS with a post-quantum key exchange.',
			),
		})
	}

	if (!isSupported(rpc.offersPostQuantumTls)) {
		return ctx.build({
			outcome: {
				id: 'wallet_lacks_post_quantum_tls',
				rating: Rating.FAIL,
				displayName: 'No post-quantum RPC encryption',
				shortExplanation: sentence(
					'{{WALLET_NAME}} does not support post-quantum encryption for its RPC traffic.',
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} does not offer a post-quantum key exchange when it connects to an RPC endpoint. A quantum computer could decrypt recorded traffic, whichever endpoint the wallet uses.',
			),
			howToImprove: paragraph(
				'{{WALLET_NAME}} should use a TLS library that supports a post-quantum key exchange, such as X25519MLKEM768.',
			),
		})
	}

	const classical = rpc.endpoints.filter(endpoint => !hasPostQuantumKeyExchange(endpoint))

	if (classical.length === 0) {
		return ctx.build({
			outcome: {
				id: 'post_quantum_rpc',
				rating: Rating.PASS,
				displayName: 'Post-quantum RPC encryption',
				shortExplanation: sentence(
					'{{WALLET_NAME}} uses post-quantum encryption for its default Ethereum RPC traffic.',
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} and all of its default Ethereum RPC endpoints support a post-quantum key exchange. A quantum computer could not decrypt recorded traffic between them.',
			),
		})
	}

	const howToImprove = paragraph(
		'{{WALLET_NAME}} should only use default RPC endpoints that support a post-quantum key exchange, or ask its RPC providers to support one.',
	)

	if (classical.length === rpc.endpoints.length) {
		return ctx.build({
			outcome: {
				id: 'endpoints_lack_post_quantum_tls',
				rating: Rating.FAIL,
				displayName: 'No post-quantum RPC endpoint',
				shortExplanation: sentence(
					"None of {{WALLET_NAME}}'s default Ethereum RPC endpoints support post-quantum encryption.",
				),
			},
			details: paragraph(
				`{{WALLET_NAME}} supports a post-quantum key exchange, but its default Ethereum RPC traffic goes to ${formatHosts(classical)} without one. A quantum computer could decrypt recorded traffic.`,
			),
			howToImprove,
		})
	}

	return ctx.build({
		outcome: {
			id: 'some_endpoints_lack_post_quantum_tls',
			rating: Rating.PARTIAL,
			displayName: 'Some post-quantum RPC endpoints',
			shortExplanation: sentence(
				"Only some of {{WALLET_NAME}}'s default Ethereum RPC endpoints support post-quantum encryption.",
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} uses a post-quantum key exchange with some of its default Ethereum RPC endpoints, but not with ${formatHosts(classical)}. A quantum computer could decrypt recorded traffic to the latter.`,
		),
		howToImprove,
	})
}

const postQuantumEndpoint: DefaultL1RpcEndpoint = {
	host: 'rpc.example.com',
	tls: {
		certificateKeyType: TlsCertificateKeyType.ECDSA,
		keyExchange: TlsKeyExchange.X25519_ML_KEM_768,
	},
}

const classicalEndpoint: DefaultL1RpcEndpoint = {
	host: 'fallback.example.com',
	tls: {
		certificateKeyType: TlsCertificateKeyType.ECDSA,
		keyExchange: TlsKeyExchange.CLASSICAL,
	},
}

const exampleRpc: WithRef<DefaultL1Rpc> = {
	endpoints: [postQuantumEndpoint],
	offersPostQuantumTls: featureSupported,
	ref: refNotNecessary,
}

export const postQuantumRpc: Attribute = {
	id: 'postQuantumRpc',
	icon: 'privacy',
	displayName: 'PQ RPC',
	wording: {
		midSentenceName: 'post-quantum RPC encryption',
	},
	question: sentence("Is the wallet's default RPC traffic safe from quantum computers?"),
	why: markdown(`
		Wallets send your addresses to an RPC endpoint to look up your balances
		and to submit your transactions. TLS encrypts this traffic, but most TLS
		key exchanges can be broken by a powerful enough quantum computer.

		An attacker can record encrypted traffic today, and decrypt it once such a
		computer exists. This would link your addresses to each other and to your
		IP address. A post-quantum key exchange prevents this, but only for
		traffic sent after the wallet starts to use it.
	`),
	methodology: markdown(`
		Wallets are rated on the RPC endpoints that they use for Ethereum L1 when
		the user has not changed any setting, including fallback endpoints.

		To get a passing rating, the wallet must meet all of these criteria:

		- The wallet itself supports a post-quantum TLS key exchange, such as
		  X25519MLKEM768.
		- All of its default endpoints support one too.

		Wallets get a partial rating if only some of their default endpoints
		support a post-quantum key exchange. Wallets fail if the wallet itself or
		all of its default endpoints lack support, or if any default endpoint is
		used without TLS.

		Wallets that make no RPC request until the user chooses an endpoint are
		exempt.

		The type of the endpoint's TLS certificate does not affect the rating. A
		quantum computer could use a classical certificate to impersonate the
		endpoint, but not to decrypt traffic that was recorded earlier.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence(
				'The wallet and all of its default RPC endpoints support a post-quantum key exchange.',
			),
			evaluateDefaultL1Rpc(
				EvaluationContext.forTest(() => postQuantumRpc),
				exampleRpc,
			),
		),
		partial: exampleRating(
			sentence('Only some of the default RPC endpoints support a post-quantum key exchange.'),
			evaluateDefaultL1Rpc(
				EvaluationContext.forTest(() => postQuantumRpc),
				{ ...exampleRpc, endpoints: [postQuantumEndpoint, classicalEndpoint] },
			),
		),
		fail: [
			exampleRating(
				sentence('The wallet does not support a post-quantum key exchange.'),
				evaluateDefaultL1Rpc(
					EvaluationContext.forTest(() => postQuantumRpc),
					{ ...exampleRpc, offersPostQuantumTls: notSupported },
				),
			),
			exampleRating(
				sentence('None of the default RPC endpoints support a post-quantum key exchange.'),
				evaluateDefaultL1Rpc(
					EvaluationContext.forTest(() => postQuantumRpc),
					{ ...exampleRpc, endpoints: [classicalEndpoint] },
				),
			),
			exampleRating(
				sentence('The wallet connects to a default RPC endpoint without encryption.'),
				evaluateDefaultL1Rpc(
					EvaluationContext.forTest(() => postQuantumRpc),
					{ ...exampleRpc, endpoints: [{ ...postQuantumEndpoint, tls: 'NO_TLS' }] },
				),
			),
		],
	},
	evaluate: ctx => {
		ctx.setVerifiability(
			verifiabilityRequiresAtLeastOneReference({ referenceCountsAs: Verifiability.VERIFIABLE }),
		)

		if (ctx.features.type !== WalletType.SOFTWARE) {
			return exempt(ctx, sentence('This attribute only covers software wallets.'))
		}

		const { defaultL1Rpc } = ctx.features.privacy

		if (defaultL1Rpc === null) {
			return unrated(ctx)
		}

		if (defaultL1Rpc === 'NO_DEFAULT_L1_RPC') {
			return exempt(
				ctx,
				sentence(
					'{{WALLET_NAME}} makes no Ethereum RPC request until the user chooses an endpoint.',
				),
			)
		}

		return evaluateDefaultL1Rpc(ctx, defaultL1Rpc)
	},
	aggregate: pickWorstRating,
}
