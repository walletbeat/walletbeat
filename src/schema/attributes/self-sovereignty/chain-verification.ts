import { withBasePath } from '@/base-url'
import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
} from '@/schema/attributes'
import { isSupported, type Support } from '@/schema/features/support'
import {
	verifiabilityRequiresAnyOf,
	verifiabilityRequiresCustomChainRpc,
	verifiabilityRequiresSourceCodeAccess,
} from '@/schema/verifiability'
import { WalletType } from '@/schema/wallet-types'
import { markdown, mdParagraph, paragraph, sentence } from '@/types/content'
import { chainVerificationDetailsContent } from '@/types/content/chain-verification-details'
import { isNonEmptyArray, type NonEmptyArray, nonEmptyEntries } from '@/types/utils/non-empty'
import { commaListFormat } from '@/types/utils/text'

import {
	ChainDataVerification,
	combinedEthereumL1LightClientCoverage,
	EthereumL1ChainData,
	ethereumL1ChainData,
	ethereumL1ChainDataName,
	ethereumL1ChainDataWith,
	EthereumL1LightClient,
	type EthereumL1LightClientCoverage,
	type EthereumL1LightClientSupport,
} from '../../features/security/light-client'
import {
	type ChainConfigurability,
	RpcEndpointConfiguration,
} from '../../features/self-sovereignty/chain-configurability'
import { exempt, pickWorstRating, unrated } from '../common'

function chainDataNames(chainData: EthereumL1ChainData[], and?: string): string {
	return commaListFormat(chainData.map(ethereumL1ChainDataName), and)
}

/** Chain data the wallet uses, but does not verify by default. */
function chainDataNotVerifiedByDefault(
	coverage: EthereumL1LightClientCoverage,
): EthereumL1ChainData[] {
	return ethereumL1ChainData.items.filter(
		chainData =>
			coverage[chainData] !== ChainDataVerification.VERIFIED_BY_DEFAULT &&
			coverage[chainData] !== ChainDataVerification.FEATURE_NOT_IMPLEMENTED,
	)
}

function fullChainVerification(
	ctx: EvaluationContext,
	lightClients: NonEmptyArray<EthereumL1LightClient>,
	coverage: EthereumL1LightClientCoverage,
): Evaluation {
	return ctx.build({
		outcome: {
			id: `chain_verification_l1_${lightClients.join('_')}`,
			rating: Rating.PASS,
			displayName: 'L1 chain state verification',
			shortExplanation: sentence(
				'{{WALLET_NAME}} verifies all the Ethereum L1 chain data it uses by default.',
			),
		},
		details: chainVerificationDetailsContent({ lightClients, coverage }),
	})
}

function partialChainVerification(
	ctx: EvaluationContext,
	lightClients: NonEmptyArray<EthereumL1LightClient>,
	coverage: EthereumL1LightClientCoverage,
): Evaluation {
	const verifiedByDefault = ethereumL1ChainDataWith(
		coverage,
		ChainDataVerification.VERIFIED_BY_DEFAULT,
	)
	const notVerifiedByDefault = chainDataNotVerifiedByDefault(coverage)
	const notReadFromChain = ethereumL1ChainDataWith(
		coverage,
		ChainDataVerification.NOT_READ_FROM_CHAIN,
	)

	return ctx.build({
		outcome: {
			id: `chain_verification_l1_partial_${lightClients.join('_')}_missing_${notVerifiedByDefault.join('_')}`,
			rating: Rating.PARTIAL,
			displayName: 'Partial L1 chain state verification',
			shortExplanation: sentence(
				`{{WALLET_NAME}} verifies Ethereum L1 ${chainDataNames(verifiedByDefault)} by default, but not ${chainDataNames(notVerifiedByDefault, 'or')}.`,
			),
		},
		details: chainVerificationDetailsContent({ lightClients, coverage }),
		howToImprove: mdParagraph(
			`{{WALLET_NAME}} should also verify ${chainDataNames(notVerifiedByDefault)} with its light client by default.${
				notReadFromChain.length === 0
					? ''
					: ` This requires reading ${chainDataNames(notReadFromChain)} from the chain instead of from an offchain provider.`
			}`,
		),
	})
}

function noDefaultChainVerification(
	ctx: EvaluationContext,
	lightClients: NonEmptyArray<EthereumL1LightClient>,
	coverage: EthereumL1LightClientCoverage,
): Evaluation {
	return ctx.build({
		outcome: {
			id: `chain_verification_l1_not_by_default_${lightClients.join('_')}`,
			rating: Rating.FAIL,
			displayName: 'No default L1 chain state verification',
			shortExplanation: sentence(
				'{{WALLET_NAME}} integrates an Ethereum L1 light client, but does not use it to verify chain data by default.',
			),
		},
		details: chainVerificationDetailsContent({ lightClients, coverage }),
		howToImprove: mdParagraph(
			'{{WALLET_NAME}} should verify the chain data it uses with its light client by default, without the user having to turn it on.',
		),
	})
}

function noChainVerification(
	ctx: EvaluationContext,
	chainConfigurability: Support<ChainConfigurability> | null,
): Evaluation {
	const canConfigureL1 = (() => {
		const l1Configurability =
			chainConfigurability === null ||
			!isSupported(chainConfigurability) ||
			!isSupported(chainConfigurability.l1)
				? RpcEndpointConfiguration.NO
				: chainConfigurability.l1.rpcEndpointConfiguration

		return (
			l1Configurability === RpcEndpointConfiguration.YES_BEFORE_ANY_REQUEST ||
			l1Configurability === RpcEndpointConfiguration.YES_AFTER_OTHER_REQUESTS
		)
	})()

	return ctx.build({
		outcome: {
			id: canConfigureL1 ? 'no_chain_verification_l1_rpc_configurable' : 'no_chain_verification',
			rating: Rating.FAIL,
			icon: '\u{1f648}', // See-no-evil monkey
			displayName: 'No L1 chain state verification',
			shortExplanation: sentence(
				'{{WALLET_NAME}} does not verify chain integrity of the Ethereum L1.',
			),
		},
		details: markdown(`
			{{WALLET_NAME}} does not verify the integrity of the Ethereum L1 blockchain when retrieving chain state or simulating transactions.

			${canConfigureL1 ? 'Users may work around this by setting a custom RPC endpoint for the L1 chain and running their own node or external light client.' : ''}
		`),
		howToImprove: mdParagraph(
			'{{WALLET_NAME}} should integrate [light client functionality](https://ethereum.org/en/developers/docs/nodes-and-clients/light-clients/) to verify the integrity of Ethereum chain data.',
		),
		references: [],
	})
}

export const chainVerification: Attribute = {
	id: 'chainVerification',
	icon: 'chain_verification',
	displayName: 'Chain verification',
	wording: {
		midSentenceName: 'chain verification',
	},
	question: sentence('Does the wallet verify the integrity of the chain(s) it interacts with?'),
	why: markdown(`
		"Trust but verify" is one of the foundational principles of blockchains.
		It refers to the ability for participants to verify that the chain data
		is valid when they interact with it.

		Without such verification, users rely on trusted external providers to tell
		them what the state of the blockchain is, similar to the web2 trust model.
		This allows such external providers to trick wallet users into signing
		transactions that do not end up having the user's intended effect.

		To avoid this, Ethereum was designed to be verifiable on commodity
		hardware. Using a
		[light client](https://ethereum.org/en/developers/docs/nodes-and-clients/light-clients/),
		this verification is possible without having to download the entire
		blockchain.
	`),
	methodology: markdown(`
		Wallets are evaluated based on whether they integrate a light client
		for verification of Ethereum L1 state, which chain data it verifies,
		and whether it does so by default.

		The chain data considered is: balances, name resolution,
		transaction receipts and history, the chain state used to simulate
		transactions before signing, token and NFT metadata, and price, swap,
		and bridge quotes. Data that the wallet gets from an offchain source
		(e.g. quotes from an offchain API) counts as not verified, because
		users must trust that source. Data is only left out if the wallet does
		not have the feature that needs it. For example, a wallet that cannot
		resolve names does not need to verify name resolution.

		A wallet passes if its light client verifies all the chain data it
		uses by default. A wallet receives a partial rating if its light
		client verifies some, but not all, of that data by default.
		Verification that only works after the user turns it on does not
		count, because few users change default settings.

		See the [chain verification testing guide](${withBasePath('/docs/wallet-testing/chain-verification/')})
		for how Walletbeat tests whether a wallet verifies the chain data it receives.

		*Note*: Walletbeat currently only considers L1 chain state verification
		for this criterion, not L2s. This is because L2 state verification is
		still in its infancy. As L2 technology matures, Walletbeat will also
		start requiring wallets to verify L2 chain state.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			mdParagraph(
				'The wallet verifies all the Ethereum L1 chain data it uses by default, using a [light client](https://ethereum.org/en/developers/docs/nodes-and-clients/light-clients/).',
			),
			fullChainVerification(
				EvaluationContext.forTest(() => chainVerification),
				[EthereumL1LightClient.helios],
				ethereumL1ChainData.fullRecord({}, ChainDataVerification.VERIFIED_BY_DEFAULT),
			),
		),
		partial: exampleRating(
			paragraph(
				'The wallet verifies some of the Ethereum L1 chain data it uses by default, but not all of it.',
			),
			partialChainVerification(
				EvaluationContext.forTest(() => chainVerification),
				[EthereumL1LightClient.colibri],
				ethereumL1ChainData.fullRecord(
					{
						[EthereumL1ChainData.transactionSimulation]: ChainDataVerification.NEVER_VERIFIED,
						[EthereumL1ChainData.tokenMetadata]: ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
						[EthereumL1ChainData.quotes]: ChainDataVerification.NOT_READ_FROM_CHAIN,
					},
					ChainDataVerification.VERIFIED_BY_DEFAULT,
				),
			),
		),
		fail: [
			exampleRating(
				paragraph(
					'The wallet does not verify the integrity of the Ethereum L1 chain, relying on the honesty of external RPC providers instead.',
				),
				noChainVerification(
					EvaluationContext.forTest(() => chainVerification),
					null,
				),
			),
			exampleRating(
				paragraph(
					'The wallet integrates a light client, but only verifies chain data after the user turns it on.',
				),
				noDefaultChainVerification(
					EvaluationContext.forTest(() => chainVerification),
					[EthereumL1LightClient.helios],
					ethereumL1ChainData.fullRecord(
						{
							[EthereumL1ChainData.balances]: ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
							[EthereumL1ChainData.nameResolution]: ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
						},
						ChainDataVerification.NEVER_VERIFIED,
					),
				),
			),
		],
	},
	evaluate: ctx => {
		ctx.setVerifiability(
			verifiabilityRequiresAnyOf(
				verifiabilityRequiresCustomChainRpc({
					mustBeAbleToConfigureL1: true,
					mustBeAbleToConfigureSpecificL2s: false,
				}),
				verifiabilityRequiresSourceCodeAccess({
					coreOnlyIsSufficient: true,
				}),
			),
		)

		if (ctx.features.type === WalletType.HARDWARE) {
			return exempt(ctx, sentence('This attribute is not applicable for hardware wallets.'))
		}

		const l1Client = ctx.features.security.lightClient.ethereumL1

		if (l1Client === null) {
			return unrated(ctx)
		}

		if (!isSupported(l1Client)) {
			ctx.addRef(l1Client)

			return noChainVerification(ctx, ctx.features.chainConfigurability)
		}

		const l1ClientNoRefs = ctx.popRefs<EthereumL1LightClientSupport>(l1Client)
		const supportedLightClients: EthereumL1LightClient[] = []
		const coverages: EthereumL1LightClientCoverage[] = []

		for (const [lightClient, support] of nonEmptyEntries<
			EthereumL1LightClient,
			Support<EthereumL1LightClientCoverage>
		>(l1ClientNoRefs)) {
			if (isSupported(support)) {
				supportedLightClients.push(lightClient)
				coverages.push(support)
			}
		}

		if (!isNonEmptyArray(supportedLightClients) || !isNonEmptyArray(coverages)) {
			throw new Error('No supported light clients found; this should be impossible per type system')
		}

		const coverage = combinedEthereumL1LightClientCoverage(coverages)

		if (ethereumL1ChainDataWith(coverage, ChainDataVerification.VERIFIED_BY_DEFAULT).length === 0) {
			return noDefaultChainVerification(ctx, supportedLightClients, coverage)
		}

		if (chainDataNotVerifiedByDefault(coverage).length > 0) {
			return partialChainVerification(ctx, supportedLightClients, coverage)
		}

		return fullChainVerification(ctx, supportedLightClients, coverage)
	},
	aggregate: pickWorstRating,
}
