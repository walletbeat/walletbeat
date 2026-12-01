import { spawn } from 'node:child_process'
import { access, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createConfig, http } from '@wagmi/core'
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
	resolveEnsNames,
	rpcChainId,
	scanDonations,
	serializeDonationsSnapshot,
	treasuryDeployBlock,
} from '@/lib/donations'
import { getErrorMessage } from '@/types/errors'
import { getRepositoryRoot } from '@/utils/codebase'

/** Path of the snapshot, relative to the repository root. */
const snapshotPath = 'governance/treasury/donations.json'

/** Known block hashes and timestamps, relative to the repository root. */
const blockDataPath = 'governance/treasury/block-data.tsv'

/** Environment variable that names the RPC endpoint when `--rpc-url` is not given. */
const rpcUrlEnv = 'RPC_URL'

/** Environment variable through which `helios-wrap.sh` gives its verified RPC endpoint. */
const heliosRpcEndpointEnv = 'HELIOS_RPC_ENDPOINT'

/** Script that runs a command behind a Helios light client, relative to the repository root. */
const heliosWrapPath = 'deploy/helios/helios-wrap.sh'

function log(message: string): void {
	process.stderr.write(`${message}\n`)
}

async function updateSnapshot(options: { rpcUrl: string; full: boolean }): Promise<void> {
	const config = createConfig({
		chains: [mainnet],
		transports: { [mainnet.id]: http(options.rpcUrl, { timeout: 120_000 }) },
	})

	if ((await rpcChainId(config)) !== mainnet.id) {
		throw new Error(`${options.rpcUrl} is not an Ethereum mainnet RPC endpoint`)
	}

	const fullPath = path.join(getRepositoryRoot(), snapshotPath)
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

	const blockDataFullPath = path.join(getRepositoryRoot(), blockDataPath)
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
	log('Resolving ENS names...')

	const snapshot: DonationsSnapshot = {
		toBlock,
		transfers,
		ensNames: await resolveEnsNames(config, new Set(transfers.map(transfer => transfer.sender))),
	}

	await writeFile(fullPath, serializeDonationsSnapshot(snapshot))
	log(`Wrote ${snapshotPath}. Run \`pnpm fix\` to record the price of new donation days.`)
}

/**
 * Run this same command again behind a Helios light client that verifies all
 * responses from `rpcUrl`, and exit with its exit code.
 */
function runBehindHelios(rpcUrl: string): void {
	const child = spawn(
		path.join(getRepositoryRoot(), heliosWrapPath),
		[process.execPath, '--import', 'tsx', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
		{
			stdio: 'inherit',
			env: { ...process.env, ETHEREUM_MAINNET_EXECUTION_RPC_ENDPOINT: rpcUrl },
		},
	)

	child.on('error', error => {
		process.stderr.write(`Error: could not start ${heliosWrapPath}: ${getErrorMessage(error)}\n`)
		process.exit(1)
	})
	child.on('exit', (code, signal) => {
		if (signal !== null) {
			process.kill(process.pid, signal)

			return
		}

		process.exit(code ?? 1)
	})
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
		`Ethereum mainnet execution RPC endpoint (or set ${rpcUrlEnv}). It must serve eth_getLogs over old blocks. A Helios light client verifies its responses.`,
	)
	.option('--full', 'Scan again from the treasury deployment block instead of the last snapshot')
	.action(async (options: { rpcUrl?: string; full?: boolean }) => {
		try {
			const heliosRpcUrl = process.env[heliosRpcEndpointEnv]

			if (heliosRpcUrl !== undefined && heliosRpcUrl !== '') {
				await updateSnapshot({
					rpcUrl: heliosRpcUrl,
					full: options.full ?? false,
				})

				return
			}

			const rpcUrl = options.rpcUrl ?? process.env[rpcUrlEnv]

			if (rpcUrl === undefined || rpcUrl === '') {
				throw new Error(`Give an Ethereum mainnet RPC endpoint with --rpc-url or ${rpcUrlEnv}`)
			}

			runBehindHelios(rpcUrl)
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
