import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { parseAddressRecordsTsv } from '@/lib/address-records'
import { blockDate, blockKey, getBlockMetadata, parseBlockMetadataTsv } from '@/lib/block-metadata'
import {
	assertDonationsSnapshotJson,
	donationUsdPrice,
	parseDonationsSnapshot,
	serializeDonationsSnapshot,
	transferKey,
	treasuryDeployBlock,
} from '@/lib/donations'
import { getErrorMessage } from '@/types/errors'
import { parsePriceData } from '@/utils/price-data'
import { treasuryFilePath } from '@/utils/treasury-files'

const snapshotContent = readFileSync(treasuryFilePath('donations'), 'utf-8')
const snapshotJson: unknown = JSON.parse(snapshotContent)

assertDonationsSnapshotJson(snapshotJson)

const snapshot = parseDonationsSnapshot(snapshotJson)
const blocks = parseBlockMetadataTsv(readFileSync(treasuryFilePath('blockData'), 'utf-8'))
const prices = parsePriceData(readFileSync(treasuryFilePath('priceData'), 'utf-8'))
const addressRecords = parseAddressRecordsTsv(
	readFileSync(treasuryFilePath('addressRecords'), 'utf-8'),
)

const regenerateSnapshot = 'Run `pnpm collect:donations` to regenerate the donations snapshot.'

describe('donations snapshot', () => {
	it('is in the exact form that the snapshot tool writes', () => {
		expect(serializeDonationsSnapshot(snapshot), regenerateSnapshot).toBe(snapshotContent)
	})

	it('lists each transfer once', () => {
		const keys = snapshot.transfers.map(transferKey)

		expect(
			keys.filter((key, index) => keys.indexOf(key) !== index),
			regenerateSnapshot,
		).toEqual([])
	})

	it('only has transfers between the treasury deployment and the snapshot block', () => {
		expect(
			snapshot.transfers
				.filter(
					transfer =>
						transfer.blockNumber < treasuryDeployBlock || transfer.blockNumber > snapshot.toBlock,
				)
				.map(transferKey),
			regenerateSnapshot,
		).toEqual([])
	})
})

describe('donations snapshot against the treasury data files', () => {
	it('has the metadata of every transfer block in block-data.tsv', () => {
		expect(
			snapshot.transfers
				.filter(transfer => !blocks.has(blockKey(transfer.chainId, transfer.blockNumber)))
				.map(transferKey),
			regenerateSnapshot,
		).toEqual([])
	})

	it('dates each transfer at the UTC day of its block', () => {
		expect(
			snapshot.transfers
				.filter(
					transfer =>
						blocks.has(blockKey(transfer.chainId, transfer.blockNumber)) &&
						blockDate(getBlockMetadata(blocks, transfer.chainId, transfer.blockNumber)) !==
							transfer.date,
				)
				.map(transferKey),
			regenerateSnapshot,
		).toEqual([])
	})

	it('has a positive USD price in price-data.tsv for every donation', () => {
		const problems = snapshot.transfers.flatMap(transfer => {
			try {
				return donationUsdPrice(transfer, prices) > 0n
					? []
					: [`Non-positive USD price for ${transferKey(transfer)}`]
			} catch (error) {
				return [getErrorMessage(error)]
			}
		})

		expect(problems, 'Run `pnpm fix` to record missing prices.').toEqual([])
	})

	it('has a record in address-records.tsv for exactly the senders', () => {
		const senders = [...new Set(snapshot.transfers.map(transfer => transfer.sender))].toSorted()

		expect(
			[...addressRecords.keys()].toSorted(),
			'Run `pnpm collect:address-records` to look up the names of new donors.',
		).toEqual(senders)
	})
})
