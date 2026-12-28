import { type NonEmptySet, nonEmptyValues } from '@/types/utils/non-empty'

import type { AttributeTree } from './attribute-groups'
import { AttributeGroupId, attributeTree } from './attribute-tree'
import { evaluatedAttributes } from './attributes'
import { hardwareWalletSupport } from './attributes/security/hardware-wallet-support'
import { supportedHardwareWalletBrandIds } from './attributes/security/supported-hardware-wallets'
import { embeddedLadders, hardwareLadders, type Ladders, softwareLadders } from './ladders'
import { toFullyQualified } from './reference'
import type { Variant } from './variants'
import type { RatedWallet, ResolvedWallet } from './wallet'
import { WalletType } from './wallet-types'

export const { [AttributeGroupId.Maintenance]: _maintenance, ...softwareWalletAttributeTree } =
	attributeTree

export const hardwareWalletAttributeTree = attributeTree
export const embeddedWalletAttributeTree = attributeTree

export type SoftwareAttributeGroupId = keyof typeof softwareWalletAttributeTree
export type HardwareAttributeGroupId = keyof typeof hardwareWalletAttributeTree
export type EmbeddedAttributeGroupId = keyof typeof embeddedWalletAttributeTree

/** A multi-type wallet uses its software report first, then its hardware report. */
export function walletRatingInputs(types: NonEmptySet<WalletType>): {
	attributeTree: AttributeTree<string>
	ladders: Ladders<string>
} {
	if (types[WalletType.SOFTWARE]) {
		return { attributeTree: softwareWalletAttributeTree, ladders: softwareLadders }
	}

	return {
		attributeTree,
		ladders: types[WalletType.HARDWARE] ? hardwareLadders : embeddedLadders,
	}
}

/** The same report lets readers switch between the overall rating and each version. */
export function walletReportResources(wallet: RatedWallet<string>) {
	const evaluations = [
		wallet.overall,
		...nonEmptyValues<Variant, ResolvedWallet<string>>(wallet.variants).map(
			variant => variant.attributes,
		),
	].flatMap(tree => Object.values(tree).flatMap(evaluatedAttributes))
	const hardwareBrands = new Set([wallet.metadata.id])

	for (const {
		attribute,
		evaluation: { outcome },
	} of evaluations) {
		if (attribute.id === hardwareWalletSupport.id && 'metadata' in outcome) {
			for (const brand of supportedHardwareWalletBrandIds(outcome.metadata)) {
				hardwareBrands.add(brand)
			}
		}
	}

	return {
		hardwareBrands,
		references: evaluations.flatMap(({ evaluation }) => toFullyQualified(evaluation.references)),
	}
}
