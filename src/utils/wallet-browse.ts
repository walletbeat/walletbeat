import {
	getWalletStageAndLadder,
	type RatedWalletStageSlice,
	walletQualifiesForStageZero,
} from '@/utils/stage'

export const walletOrders = [
	{ id: 'by-name', columnId: 'displayName', direction: 'asc' },
	{ id: 'by-name-reversed', columnId: 'displayName', direction: 'desc' },
	{ id: 'by-rating', columnId: 'overall', direction: 'desc' },
	{ id: 'by-rating-reversed', columnId: 'overall', direction: 'asc' },
	{ id: 'by-stage', columnId: 'stage', direction: 'desc' },
	{ id: 'by-stage-reversed', columnId: 'stage', direction: 'asc' },
] as const

export type WalletScope = 'all' | 'stage-0' | 'below-stage-0'

export function walletScope(wallet: RatedWalletStageSlice): WalletScope {
	if (walletQualifiesForStageZero(wallet)) {
		return 'stage-0'
	}

	return getWalletStageAndLadder(wallet).stage === 'QUALIFIED_FOR_NO_STAGES'
		? 'below-stage-0'
		: 'all'
}

export function walletOrderId(order: (typeof walletOrders)[number], scope: WalletScope) {
	return scope === 'all' ? order.id : `${scope}-${order.id}`
}

export function walletTableOrder(
	sort: { columnId: unknown; direction: 'asc' | 'desc' } | undefined,
	scope: WalletScope,
) {
	const order = walletOrders.find(
		item => item.columnId === sort?.columnId && item.direction === sort?.direction,
	)

	return walletOrderId(order ?? walletOrders[0], scope)
}
