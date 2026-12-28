import { allHardwareModels } from '@/data/hardware-wallets'
import { allRatedWalletsBySlug } from '@/data/wallets'
import { Rating } from '@/schema/attributes'
import { hasSingleVariant, type Variant } from '@/schema/variants'
import type { RatedWallet } from '@/schema/wallet'
import { slugifyCamelCase } from '@/types/utils/text'

function walletVariantContent(wallet: RatedWallet<string>, variant: Variant | null) {
	const tree =
		variant && !hasSingleVariant(wallet.variants)
			? wallet.variants[variant]?.attributes
			: wallet.overall

	if (!tree) {
		throw new Error(`Unsupported variant: ${variant}`)
	}

	const entries = Object.values(tree).flatMap(group => Object.values(group))
	const attributes = entries
		.filter(entry => entry.evaluation.outcome.rating !== Rating.EXEMPT)
		.map(({ attribute, evaluation }) => ({
			id: slugifyCamelCase(attribute.id),
			name: attribute.displayName,
			rating: evaluation.outcome.rating,
		}))

	return { variant, attributes }
}

export function walletContentPlans() {
	return Object.values(allRatedWalletsBySlug).map(wallet => {
		const variants: (Variant | null)[] = [
			null,
			...(!hasSingleVariant(wallet.variants) ? Object.keys(wallet.variants) : []),
		]

		return {
			id: wallet.metadata.id,
			cases: variants.map(variant => walletVariantContent(wallet, variant)),
			models: allHardwareModels
				.filter(model => model.brandId === wallet.metadata.id)
				.map(model => model.modelId),
		}
	})
}

export type WalletContentCase = ReturnType<typeof walletContentPlans>[number]['cases'][number]
