import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import type { Config } from '@wagmi/core'
import { cac } from 'cac'

import {
	type AddressRecords,
	lookUpAddressRecord,
	parseAddressRecordsTsv,
	serializeAddressRecordsTsv,
} from '@/lib/address-records'
import { assertDonationsSnapshotJson, parseDonationsSnapshot } from '@/lib/donations'
import { daysSince } from '@/types/date'
import { getErrorMessage } from '@/types/errors'
import type { Erc55Address } from '@/types/utils/ethereum-address'
import { rpcUrlOptionDescription, withVerifiedMainnetRpc } from '@/utils/helios-rpc'
import { treasuryFilePath, treasuryFiles } from '@/utils/treasury-files'

/** Days after which a record is looked up again when `--max-age` is not given. */
const defaultMaxAgeDays = 30

function log(message: string): void {
	process.stderr.write(`${message}\n`)
}

/** Addresses that the site shows, and so needs records for. */
async function shownAddresses(): Promise<Set<Erc55Address>> {
	const json: unknown = JSON.parse(await readFile(treasuryFilePath('donations'), 'utf-8'))

	assertDonationsSnapshotJson(json)

	return new Set(parseDonationsSnapshot(json).transfers.map(transfer => transfer.sender))
}

async function updateAddressRecords(config: Config, maxAgeDays: number): Promise<void> {
	const fullPath = treasuryFilePath('addressRecords')
	const previous = parseAddressRecordsTsv(await readFile(fullPath, 'utf-8'))
	const addresses = [...(await shownAddresses())].toSorted()
	const records: AddressRecords = new Map()
	let lookedUp = 0

	for (const address of addresses) {
		const record = previous.get(address)

		if (record !== undefined && daysSince(record.lastChecked) < maxAgeDays) {
			records.set(address, record)
			continue
		}

		records.set(address, await lookUpAddressRecord(config, address))
		lookedUp += 1
		log(`  looked up ${lookedUp} addresses`)
	}

	const dropped = [...previous.keys()].filter(address => !records.has(address)).length

	await writeFile(fullPath, serializeAddressRecordsTsv(records))
	log(
		`Wrote ${treasuryFiles.addressRecords}: ${records.size} addresses, ${lookedUp} looked up, ${dropped} dropped.`,
	)
}

/**
 * CLI that looks up the names of the addresses that the site shows, and
 * records them with the date of the lookup.
 */
const cli = cac('address-records')

cli
	.command('', 'Look up the names of new addresses and of records older than --max-age')
	.option('--rpc-url <url>', rpcUrlOptionDescription)
	.option('--max-age <days>', 'Look up again the records checked at least this many days ago', {
		default: defaultMaxAgeDays,
	})
	.action(async (options: { rpcUrl?: string; maxAge: unknown }) => {
		try {
			const maxAgeDays = Number(options.maxAge)

			if (!Number.isInteger(maxAgeDays) || maxAgeDays < 0) {
				throw new Error(`--max-age must be a whole number of days, not ${String(options.maxAge)}`)
			}

			await withVerifiedMainnetRpc(fileURLToPath(import.meta.url), options.rpcUrl, config =>
				updateAddressRecords(config, maxAgeDays),
			)
		} catch (error) {
			process.stderr.write(`Error: ${getErrorMessage(error)}\n`)
			process.exit(1)
		}
	})

cli.help()

try {
	cli.parse()
} catch (error) {
	process.stderr.write(`Error: ${getErrorMessage(error)}\n`)
	process.exit(1)
}
