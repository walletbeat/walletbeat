import { access, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import type { Config } from '@wagmi/core'
import { mainnet } from '@wagmi/core/chains'
import { cac } from 'cac'

import {
	fetchBlockMetadata,
	parseBlockMetadataTsv,
	serializeBlockMetadataTsv,
} from '@/lib/block-metadata'
import {
	assertDonationsSnapshotJson,
	confirmedBlockNumber,
	dateTransfers,
	type DonationsSnapshot,
	mergeTransfers,
	parseDonationsSnapshot,
	scanDonations,
	serializeDonationsSnapshot,
	treasuryDeployBlock,
} from '@/lib/donations'
import { getErrorMessage } from '@/types/errors'
import { rpcUrlOptionDescription, withVerifiedMainnetRpc } from '@/utils/helios-rpc'
import { treasuryFilePath, treasuryFiles } from '@/utils/treasury-files'

function log(message: string): void {
	process.stderr.write(`${message}\n`)
}

async function updateSnapshot(config: Config, options: { full: boolean }): Promise<void> {
	const fullPath = treasuryFilePath('donations')
	const previousJson: unknown =
		options.full ||
		!(await access(fullPath).then(
			() => true,
			() => false,
		))
			? null
			: JSON.parse(await readFile(fullPath, 'utf-8'))

	let previous: DonationsSnapshot | null = null

	if (previousJson !== null) {
		assertDonationsSnapshotJson(previousJson)
		previous = parseDonationsSnapshot(previousJson)
	}

	const fromBlock = previous === null ? treasuryDeployBlock : previous.toBlock + 1n
	const toBlock = await confirmedBlockNumber(config)

	log(`Scanning blocks ${fromBlock} to ${toBlock}...`)

	const scanned = await scanDonations(config, fromBlock, toBlock, toBlock - fromBlock + 1n, block =>
		log(`  scanned up to block ${block}`),
	)

	log('Looking up block metadata...')

	const blockDataFullPath = treasuryFilePath('blockData')
	const blocks = parseBlockMetadataTsv(await readFile(blockDataFullPath, 'utf-8'))

	await fetchBlockMetadata(
		config,
		mainnet.id,
		scanned.map(transfer => transfer.blockNumber),
		blocks,
	)
	await writeFile(blockDataFullPath, serializeBlockMetadataTsv(blocks))

	const added = dateTransfers(scanned, blocks)

	const transfers = mergeTransfers(previous?.transfers ?? [], added)

	log(`Found ${added.length} new donation transfers (${transfers.length} in total).`)

	await writeFile(fullPath, serializeDonationsSnapshot({ toBlock, transfers }))
	log(
		`Wrote ${treasuryFiles.donations}. Run \`pnpm fix\` to record the price of new donation days, and \`pnpm collect:address-records\` to look up the names of new donors.`,
	)
}

/**
 * CLI that records the donations to the Walletbeat treasury, as found in
 * on-chain logs, into a snapshot that the donation page reads.
 */
const cli = cac('donations-snapshot')

cli
	.command('', 'Update the donations snapshot with blocks added since the last update')
	.option(
		'--rpc-url <url>',
		`${rpcUrlOptionDescription} It must serve eth_getLogs over old blocks.`,
	)
	.option('--full', 'Scan again from the treasury deployment block instead of the last snapshot')
	.action(async (options: { rpcUrl?: string; full?: boolean }) => {
		try {
			await withVerifiedMainnetRpc(fileURLToPath(import.meta.url), options.rpcUrl, config =>
				updateSnapshot(config, { full: options.full ?? false }),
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
