import { describe, expect, it } from 'vitest'

import { allRatedWallets, isValidWalletName, type WalletName } from '@/data/wallets'
import { type Attribute, evaluatedAttributes, Rating } from '@/schema/attributes'
import { frameTransactions } from '@/schema/attributes/ecosystem/frame-transactions'
import { postQuantumMigration } from '@/schema/attributes/ecosystem/post-quantum-migration'
import { postQuantumAccount } from '@/schema/attributes/security/post-quantum-account'
import { postQuantumRiskWarnings } from '@/schema/attributes/security/post-quantum-risk-warnings'

const expectedFullyRatedWallets: WalletName[] = [
	'ambire',
	'metamask',
	'rabby',
	'rainbow',
	'uniswapWallet',
]

/**
 * Attributes that no wallet has data for yet.
 * These are ignored when deciding whether a wallet is fully rated.
 * Remove an attribute from this list once wallets have data for it.
 */
const attributesPendingData: Array<Pick<Attribute, 'id'>> = [
	frameTransactions,
	postQuantumAccount,
	postQuantumMigration,
	postQuantumRiskWarnings,
]

const pendingAttributeIds = new Set(attributesPendingData.map(({ id }) => id))

function unratedAttributeIds(walletName: WalletName): string[] {
	return Object.values(allRatedWallets[walletName].overall)
		.flatMap(evaluatedAttributes)
		.filter(({ evaluation }) => evaluation.outcome.rating === Rating.UNRATED)
		.map(({ attribute }) => attribute.id)
}

function unratedAttributeIdsNotPendingData(walletName: WalletName): string[] {
	return unratedAttributeIds(walletName).filter(id => !pendingAttributeIds.has(id))
}

describe('fully rated wallets', () => {
	for (const walletName of expectedFullyRatedWallets) {
		it(`${walletName} has no unrated attributes`, () => {
			expect(
				unratedAttributeIdsNotPendingData(walletName),
				`${walletName} is expected to be fully rated, but these attributes are unrated`,
			).toEqual([])
		})
	}

	it('has no fully rated wallets missing from the expected list', () => {
		const unexpected = Object.keys(allRatedWallets)
			.filter(isValidWalletName)
			.filter(walletName => !expectedFullyRatedWallets.includes(walletName))
			.filter(walletName => unratedAttributeIdsNotPendingData(walletName).length === 0)

		expect(
			unexpected,
			'These wallets are fully rated; add them to expectedFullyRatedWallets',
		).toEqual([])
	})

	it('has no attributes pending data that every expected wallet already rates', () => {
		const stale = [...pendingAttributeIds].filter(id =>
			expectedFullyRatedWallets.every(walletName => !unratedAttributeIds(walletName).includes(id)),
		)

		expect(
			stale,
			'Every fully rated wallet rates these attributes; remove them from attributesPendingData',
		).toEqual([])
	})
})
