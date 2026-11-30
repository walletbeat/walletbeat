import { type Config, getPublicClient } from '@wagmi/core'

import { assertCalendarDate, type CalendarDate } from '@/types/date'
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
const blockMetadataColumns = ['ChainId', 'BlockNumber', 'BlockHash', 'Timestamp'] as const

/** Key of a block in a `BlockMetadataMap`. */
export function blockKey(chainId: number, blockNumber: bigint): string {
	return `${chainId}:${blockNumber}`
}

function isBlockHash(value: string): value is `0x${string}` {
	return /^0x[0-9a-f]{64}$/.test(value)
}

function parseDecimal(value: string | undefined, column: string, line: number): bigint {
	if (value === undefined || !/^[0-9]+$/.test(value)) {
		throw new Error(`Line ${line}: ${column} must be a non-negative integer, got "${value}"`)
	}

	return BigInt(value)
}

/** Parse the contents of a block metadata TSV file. */
export function parseBlockMetadataTsv(content: string): BlockMetadataMap {
	const metadata: BlockMetadataMap = new Map()

	parseTSV<Partial<Record<string, string>>>(content).forEach((row, index) => {
		const line = index + 2
		const chainId = Number(parseDecimal(row.ChainId, 'ChainId', line))
		const blockNumber = parseDecimal(row.BlockNumber, 'BlockNumber', line)
		const blockHash = row.BlockHash ?? ''

		if (!Number.isSafeInteger(chainId) || chainId <= 0) {
			throw new Error(`Line ${line}: invalid ChainId ${row.ChainId}`)
		}

		if (!isBlockHash(blockHash)) {
			throw new Error(`Line ${line}: BlockHash must be a lowercase 32-byte hex string`)
		}

		const key = blockKey(chainId, blockNumber)

		if (metadata.has(key)) {
			throw new Error(`Line ${line}: duplicate entry for block ${key}`)
		}

		metadata.set(key, {
			chainId,
			blockNumber,
			blockHash,
			timestamp: parseDecimal(row.Timestamp, 'Timestamp', line),
		})
	})

	return metadata
}

/** Serialize block metadata to the TSV form that `parseBlockMetadataTsv` reads. */
export function serializeBlockMetadataTsv(metadata: BlockMetadataMap): string {
	const rows = [...metadata.values()]
		.toSorted(
			(a, b) =>
				a.chainId - b.chainId ||
				(a.blockNumber < b.blockNumber ? -1 : a.blockNumber > b.blockNumber ? 1 : 0),
		)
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
	config: Config,
	chainId: number,
	blockNumbers: Iterable<bigint>,
	metadata: BlockMetadataMap,
): Promise<void> {
	const client = getPublicClient(config, { chainId })

	if (client === undefined) {
		throw new Error(`The wagmi config does not include chain ${chainId}`)
	}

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
