import {
	getWalletStageAndLadder,
	type RatedWalletStageSlice,
	walletQualifiesForStageZero,
} from '@/utils/stage'

export const walletOrders = [
	{
		id: 'by-name',
		label: 'A–Z',
		description: 'A–Z',
		columnId: 'wallet',
		direction: 'asc',
	},
	{
		id: 'by-name-reversed',
		label: 'Z–A',
		description: 'Z–A',
		columnId: 'wallet',
		direction: 'desc',
	},
	{
		id: 'by-rating',
		label: 'Rank ↓',
		description: 'Highest ranked first',
		columnId: 'overall',
		direction: 'desc',
	},
	{
		id: 'by-rating-reversed',
		label: 'Rank ↑',
		description: 'Lowest ranked first',
		columnId: 'overall',
		direction: 'asc',
	},
	{
		id: 'by-stage',
		label: 'Stage ↓',
		description: 'Highest stage first',
		columnId: 'stage',
		direction: 'desc',
	},
	{
		id: 'by-stage-reversed',
		label: 'Stage ↑',
		description: 'Lowest stage first',
		columnId: 'stage',
		direction: 'asc',
	},
] as const

export const walletScopes = {
	all: 'All',
	'stage-0': 'Stage 0+',
	'below-stage-0': 'Below Stage 0',
} as const

export type WalletScope = keyof typeof walletScopes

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
	const column = sort?.columnId === 'displayName' ? 'wallet' : sort?.columnId
	const order = walletOrders.find(
		item => item.columnId === column && item.direction === sort?.direction,
	)

	return walletOrderId(order ?? walletOrders[0], scope)
}
