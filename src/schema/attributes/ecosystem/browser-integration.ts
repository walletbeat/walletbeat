import { getEip } from '@/data/eips'
import { eip1193 } from '@/data/eips/eip-1193'
import { eip2700 } from '@/data/eips/eip-2700'
import { eip6963 } from '@/data/eips/eip-6963'
import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import {
	featureSupported,
	isSupported,
	notSupported,
	type Support,
} from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { WalletType } from '@/schema/wallet-types'
import { markdown, paragraph, sentence } from '@/types/content'
import { commaListFormat } from '@/types/utils/text'

import { eipMarkdownLink, eipMarkdownLinkAndTitle } from '../../eips'
import type { BrowserIntegrationEip } from '../../features/ecosystem/integration'
import { Variant } from '../../variants'
import { exempt, pickWorstRating, unrated } from '../common'

type ResolvedSupport = Record<BrowserIntegrationEip, Support>

export type BrowserIntegrationMetadata = {
	support?: ResolvedSupport
}

function browserIntegrationSupport(
	ctx: EvaluationContext<BrowserIntegrationMetadata>,
	support: WithRef<ResolvedSupport>,
): Evaluation<BrowserIntegrationMetadata> {
	const withoutRefs = ctx.popRefs<ResolvedSupport>(support)

	const supported: BrowserIntegrationEip[] = Object.entries(withoutRefs)
		.filter(([_, v]) => isSupported(v))
		.map(([k]) => k)

	const unsupported: BrowserIntegrationEip[] = Object.entries(withoutRefs)
		.filter(([_, v]) => !isSupported(v))
		.map(([k]) => k)

	if (supported.length === 0) {
		return ctx.build({
			outcome: {
				id: 'no_support',
				rating: Rating.FAIL,
				displayName: 'No browser integration',
				metadata: { support },
				shortExplanation: sentence(
					'{{WALLET_NAME}} does not integrate with the browser in a standard way.',
				),
			},
			details: paragraph(
				'{{WALLET_NAME}} does not adhere to any of the Ethereum standards for integration in web browsers.',
			),
			howToImprove: markdown(
				`{{WALLET_NAME}} should integrate with the browser using an Ethereum standard, such as ${eipMarkdownLink(eip1193)} or the newer ${eipMarkdownLink(eip6963)}.`,
			),
		})
	}

	const rating = unsupported.length === 0 ? Rating.PASS : Rating.PARTIAL

	return ctx.build({
		outcome: {
			id: `support_${supported.join('_')}`,
			rating,
			displayName:
				unsupported.length === 0
					? 'Fully-compliant browser integration'
					: 'Partially-compliant browser integration',
			metadata: { support },
			shortExplanation: sentence(
				`{{WALLET_NAME}} supports ${unsupported.length === 0 ? 'all' : 'a subset of'} the prominent standards for web browser integration.`,
			),
		},
		details: markdown(`
			{{WALLET_NAME}} supports ${unsupported.length === 0 ? 'all' : 'a subset of'} the prominent standards for web browser integration:

			${isSupported(support['1193']) ? `* ${eipMarkdownLinkAndTitle(eip1193)}` : ''}
			${isSupported(support['2700']) ? `* ${eipMarkdownLinkAndTitle(eip2700)}` : ''}
			${isSupported(support['6963']) ? `* ${eipMarkdownLinkAndTitle(eip6963)}` : ''}
		`),
		howToImprove:
			unsupported.length === 0
				? undefined
				: markdown(
						`{{WALLET_NAME}} should implement ${commaListFormat(unsupported.map(eipNum => eipMarkdownLink(getEip(eipNum))))}.`,
					),
	})
}

export const browserIntegration: Attribute<BrowserIntegrationMetadata> = {
	id: 'browserIntegration',
	icon: 'browser_integration',
	displayName: 'Browser integration',
	wording: {
		midSentenceName: 'browser integration',
	},
	question: sentence('Does the wallet comply with web browser integration standards?'),
	why: markdown(`
		Web applications that want to integrate with Ethereum should not have to
		write code specific to the wallet that the user has installed. For this
		reason, the Ethereum community has defined web browser integration
		standards, which dictate how wallets and web pages can interact with each
		other.

		By ensuring that wallets implement this standard interface, applications
		automatically support all wallets that implement the interface. This
		ensures compatibility across wallets, and ensures that the Ethereum wallet
		ecosystem remains competitive thanks to wallet interoperability.
	`),
	methodology: markdown(`
		Wallets are rated based on whether they implement the following Ethereum
		standards for web browser integration:

		* ${eipMarkdownLinkAndTitle(eip1193)}
		* ${eipMarkdownLinkAndTitle(eip2700)}
		* ${eipMarkdownLinkAndTitle(eip6963)}

		For multi-platform wallets, only the web browser version is assessed.

		Web-based wallets, which run as a website rather than as a browser
		extension, are exempt. Such wallets cannot inject a provider into other
		web pages, so these standards do not apply to them.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence('The wallet implements all listed web browser integration standards.'),
			browserIntegrationSupport(
				EvaluationContext.forTest(() => browserIntegration),
				{
					ref: refNotNecessary,
					'1193': featureSupported,
					'2700': featureSupported,
					'6963': featureSupported,
				},
			),
		),
		partial: exampleRating(
			sentence('The wallet implements some but not all listed web browser integration standards.'),
			browserIntegrationSupport(
				EvaluationContext.forTest(() => browserIntegration),
				{
					ref: refNotNecessary,
					'1193': featureSupported,
					'2700': featureSupported,
					'6963': notSupported,
				},
			),
		),
		fail: exampleRating(
			sentence('The wallet implements none of the listed web browser integration standards.'),
			browserIntegrationSupport(
				EvaluationContext.forTest(() => browserIntegration),
				{
					ref: refNotNecessary,
					'1193': notSupported,
					'2700': notSupported,
					'6963': notSupported,
				},
			),
		),
	},
	evaluate: (
		ctx: EvaluationContext<BrowserIntegrationMetadata>,
	): Evaluation<BrowserIntegrationMetadata> => {
		ctx.setVerifiability(Verifiability.VERIFIABLE) // Can self-test using tool.

		if (ctx.features.type !== WalletType.SOFTWARE || ctx.features.variant !== Variant.BROWSER) {
			return exempt(
				ctx,
				sentence('Only browser extension wallets are rated on their browser integration support.'),
				{},
			)
		}

		if (ctx.features.integration.browser === 'WEB_BASED_WALLET') {
			return exempt(
				ctx,
				sentence(
					'{{WALLET_NAME}} is a web-based wallet, not a browser extension, so it cannot inject a provider into other web pages.',
				),
				{},
			)
		}

		if (ctx.features.integration.browser === 'NOT_A_BROWSER_WALLET') {
			throw new Error(
				'Attempted to rate a browser-wallet with features.integration.browser set to NOT_A_BROWSER_WALLET',
			)
		}

		if (Object.values(ctx.features.integration.browser).includes(null)) {
			return unrated(ctx, {})
		}

		// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- We just verified that none of the values are null.
		const browserIntegrationEips = ctx.features.integration.browser as WithRef<ResolvedSupport>

		return browserIntegrationSupport(ctx, browserIntegrationEips)
	},
	aggregate: pickWorstRating<BrowserIntegrationMetadata>,
}
