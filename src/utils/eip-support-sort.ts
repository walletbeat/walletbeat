import type { AttributeTree } from '@/schema/attribute-groups'
import { type EipStatusSupportCard, EipSupportStatus } from '@/schema/eip-support'
import type { RatedWallet } from '@/schema/wallet'
import type { CalendarDate } from '@/types/date'
import { compareWalletSortKeys, type WalletSortKey, walletSortKey } from '@/utils/wallet-sort'

/** The values EIP support cards are ordered by. */
export interface EipSupportCardSortKey extends WalletSortKey {
	/**
	 * The earliest date on which a reference backing the card's support was
	 * retrieved, or null if the card is not a "supported" card or none of its
	 * references carry a retrieval date.
	 */
	earliestSupportEvidence: CalendarDate | null
}

/**
 * The earliest evidence of a card's EIP support: the oldest `lastRetrieved`
 * date among its references. Only "supported" cards have support evidence.
 */
export function earliestSupportEvidence(
	card: Pick<EipStatusSupportCard, 'status' | 'references'>,
): CalendarDate | null {
	if (card.status !== EipSupportStatus.SUPPORTED) {
		return null
	}

	const dates = card.references
		.map(({ lastRetrieved }) => lastRetrieved)
		.filter((date): date is CalendarDate => date !== undefined)

	return dates.toSorted().at(0) ?? null
}

/**
 * Compare two EIP support card sort keys: cards with earlier evidence of
 * support come first, then cards without any dated evidence. Ties are broken
 * like the homepage table: higher stage first, then higher overall score.
 */
export function compareEipSupportCardSortKeys(
	keyA: EipSupportCardSortKey,
	keyB: EipSupportCardSortKey,
): number {
	const { earliestSupportEvidence: dateA } = keyA
	const { earliestSupportEvidence: dateB } = keyB

	if (dateA !== dateB) {
		if (dateA === null) {
			return 1
		}

		if (dateB === null) {
			return -1
		}

		return dateA < dateB ? -1 : 1
	}

	return compareWalletSortKeys(keyA, keyB)
}

/**
 * Sort EIP support cards by earliest evidence of support, falling back to the
 * homepage order (stage, then overall score) for cards without dated evidence
 * and for cards that are not "supported" cards. The sort is stable, so cards
 * with identical keys keep their input order.
 */
export function sortEipSupportCards<_AttributeGroupId extends string>(
	attributeTree: AttributeTree<_AttributeGroupId>,
	entries: Array<{ wallet: RatedWallet<_AttributeGroupId>; card: EipStatusSupportCard }>,
): EipStatusSupportCard[] {
	return entries
		.map(({ wallet, card }) => ({
			card,
			key: {
				earliestSupportEvidence: earliestSupportEvidence(card),
				...walletSortKey(attributeTree, wallet),
			},
		}))
		.toSorted((entryA, entryB) => compareEipSupportCardSortKeys(entryA.key, entryB.key))
		.map(({ card }) => card)
}
