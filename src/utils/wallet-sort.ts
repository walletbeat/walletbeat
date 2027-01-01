import { type AttributeTree, calculateOverallScore } from '@/schema/attribute-groups'
import type { RatedWallet } from '@/schema/wallet'
import { getWalletStageAndLadder, type RatedWalletStageSlice } from '@/utils/stage'

export interface WalletSortKey {
	/** Index of the stage the wallet cleared; -1 if it cleared none. */
	stageIndex: number

	/** The wallet's overall score, or null if it has none. */
	score: number | null
}

/**
 * Index of the stage a wallet cleared on its primary ladder, matching the
 * homepage table's ordering: -1 for wallets that cleared no stage (or have no
 * applicable ladder), then 0, 1, 2... for Stage 0, 1, 2...
 */
export function walletStageIndex(wallet: RatedWalletStageSlice): number {
	const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)

	if (stage === null || typeof stage === 'string' || ladderEvaluation === null) {
		return -1
	}

	return ladderEvaluation.ladder.stages.findIndex(({ id }) => id === stage.id)
}

export function walletSortKey<Group extends string>(
	attributeTree: AttributeTree<Group>,
	wallet: RatedWallet<Group>,
): WalletSortKey {
	return {
		stageIndex: walletStageIndex(wallet),
		score: calculateOverallScore(attributeTree, wallet.overall, () => true)?.score ?? null,
	}
}

export function compareWalletSortKeys(keyA: WalletSortKey, keyB: WalletSortKey): number {
	if (keyA.stageIndex !== keyB.stageIndex) {
		return keyB.stageIndex - keyA.stageIndex
	}

	return (keyB.score ?? 0) - (keyA.score ?? 0)
}
