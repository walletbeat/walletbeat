import { getPublicClient } from '@wagmi/core'

import { assertCalendarDate, type CalendarDate } from '@/types/date'
import { compareBigInts, isDecimalString } from '@/types/utils/bigint'
import { isChainId, isHash32 } from '@/types/utils/ethereum-types'
import { Enum } from '@/utils/enum'
import type { MainnetConfig } from '@/utils/helios-rpc'
import { parseTSV, serializeTSV } from '@/utils/tsv'

/** Facts about one block that do not change once the block is final. */
export interface BlockMetadata {
	/** EIP-155 chain ID of the chain the block is on. */
	chainId: number
	blockNumber: bigint
	blockHash: `0x${string}`
	/** Block timestamp, in seconds since the Unix epoch. */
	timestamp: bigint
}

/** Known block metadata, keyed by `blockKey`. */
export type BlockMetadataMap = Map<string, BlockMetadata>

/** Columns of the block metadata TSV file, in order. */
const blockMetadataColumns = new Enum<'ChainId' | 'BlockNumber' | 'BlockHash' | 'Timestamp'>({
	ChainId: true,
	BlockNumber: true,
	BlockHash: true,
	Timestamp: true,
})

/** Key of a block in a `BlockMetadataMap`. */
export function blockKey(chainId: number, blockNumber: bigint): string {
	return `${chainId}:${blockNumber}`
}

/** Parse the contents of a block metadata TSV file. */
export function parseBlockMetadataTsv(content: string): BlockMetadataMap {
	const metadata: BlockMetadataMap = new Map()

	parseTSV(content, blockMetadataColumns).forEach((row, index) => {
		const chainId = Number(row.ChainId)

		if (
			!isDecimalString(row.ChainId) ||
			!isChainId(chainId) ||
			!isDecimalString(row.BlockNumber) ||
			!isHash32(row.BlockHash) ||
			!isDecimalString(row.Timestamp)
		) {
			throw new Error(`Invalid block metadata on line ${index + 2}: ${JSON.stringify(row)}`)
		}

		const blockNumber = BigInt(row.BlockNumber)
		const key = blockKey(chainId, blockNumber)

		if (metadata.has(key)) {
			throw new Error(`Duplicate block metadata for ${key} on line ${index + 2}`)
		}

		metadata.set(key, {
			chainId,
			blockNumber,
			blockHash: row.BlockHash,
			timestamp: BigInt(row.Timestamp),
		})
	})

	return metadata
}

/** Serialize block metadata to the TSV form that `parseBlockMetadataTsv` reads. */
export function serializeBlockMetadataTsv(metadata: BlockMetadataMap): string {
	const rows = [...metadata.values()]
		.toSorted((a, b) => a.chainId - b.chainId || compareBigInts(a.blockNumber, b.blockNumber))
		.map(block => ({
			ChainId: block.chainId.toString(),
			BlockNumber: block.blockNumber.toString(),
			BlockHash: block.blockHash,
			Timestamp: block.timestamp.toString(),
		}))

	return serializeTSV(blockMetadataColumns, rows)
}

/**
 * Add the metadata of each given block on `chainId` to `metadata`, querying
 * the RPC endpoint behind `config` only for blocks not already known.
 */
export async function fetchBlockMetadata(
	config: MainnetConfig,
	chainId: MainnetConfig['chains'][number]['id'],
	blockNumbers: Iterable<bigint>,
	metadata: BlockMetadataMap,
): Promise<void> {
	const client = getPublicClient(config, { chainId })

	for (const blockNumber of new Set(blockNumbers)) {
		const key = blockKey(chainId, blockNumber)

		if (metadata.has(key)) {
			continue
		}

		const { hash, timestamp } = await client.getBlock({ blockNumber })

		metadata.set(key, { chainId, blockNumber, blockHash: hash, timestamp })
	}
}

/** Look up a block's metadata, failing if it is not known. */
export function getBlockMetadata(
	metadata: BlockMetadataMap,
	chainId: number,
	blockNumber: bigint,
): BlockMetadata {
	const block = metadata.get(blockKey(chainId, blockNumber))

	if (block === undefined) {
		throw new Error(`No metadata for block ${blockNumber} on chain ${chainId}`)
	}

	return block
}

/** UTC calendar date of a block. */
export function blockDate(block: BlockMetadata): CalendarDate {
	return assertCalendarDate(new Date(Number(block.timestamp) * 1000).toISOString().slice(0, 10))
}
