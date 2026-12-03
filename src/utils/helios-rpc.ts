import { spawn } from 'node:child_process'
import path from 'node:path'

import { createConfig, getPublicClient, http } from '@wagmi/core'
import { mainnet } from '@wagmi/core/chains'

import { getErrorMessage } from '@/types/errors'
import { getRepositoryRoot } from '@/utils/codebase'

/** Environment variable that names the RPC endpoint when `--rpc-url` is not given. */
export const rpcUrlEnv = 'RPC_URL'

/** Description of the `--rpc-url` option of CLIs that use `withVerifiedMainnetRpc`. */
export const rpcUrlOptionDescription = `Ethereum mainnet execution RPC endpoint (or set ${rpcUrlEnv}). A Helios light client verifies its responses.`

/** Environment variable through which `helios-wrap.sh` gives its verified RPC endpoint. */
const heliosRpcEndpointEnv = 'HELIOS_RPC_ENDPOINT'

/** Script that runs a command behind a Helios light client, relative to the repository root. */
const heliosWrapPath = 'deploy/helios/helios-wrap.sh'

function createMainnetConfig(rpcUrl: string) {
	return createConfig({
		chains: [mainnet],
		transports: { [mainnet.id]: http(rpcUrl, { timeout: 120_000 }) },
	})
}

/** Wagmi config with Ethereum mainnet as its only chain. */
export type MainnetConfig = ReturnType<typeof createMainnetConfig>

/** Wagmi config for Ethereum mainnet through `rpcUrl`, after checking that it serves mainnet. */
async function mainnetConfig(rpcUrl: string): Promise<MainnetConfig> {
	const config = createMainnetConfig(rpcUrl)

	if ((await getPublicClient(config).getChainId()) !== mainnet.id) {
		throw new Error(`${rpcUrl} is not an Ethereum mainnet RPC endpoint`)
	}

	return config
}

/**
 * Run the CLI script at `scriptPath` again behind a Helios light client that
 * verifies all responses from `rpcUrl`, and exit with its exit code.
 */
function runBehindHelios(scriptPath: string, rpcUrl: string): void {
	const child = spawn(
		path.join(getRepositoryRoot(), heliosWrapPath),
		[process.execPath, '--import', 'tsx', scriptPath, ...process.argv.slice(2)],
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
 * Run `run` with a wagmi config whose mainnet RPC responses a Helios light
 * client verifies.
 *
 * Outside Helios, this runs the CLI script at `scriptPath` again behind
 * `helios-wrap.sh`, with `rpcUrl` (or the `RPC_URL` environment variable) as
 * the untrusted upstream endpoint. Inside it, this calls `run` with a config
 * that points at the Helios endpoint.
 */
export async function withVerifiedMainnetRpc(
	scriptPath: string,
	rpcUrl: string | undefined,
	run: (config: MainnetConfig) => Promise<void>,
): Promise<void> {
	const heliosRpcUrl = process.env[heliosRpcEndpointEnv]

	if (heliosRpcUrl !== undefined && heliosRpcUrl !== '') {
		await run(await mainnetConfig(heliosRpcUrl))

		return
	}

	const upstreamRpcUrl = rpcUrl ?? process.env[rpcUrlEnv]

	if (upstreamRpcUrl === undefined || upstreamRpcUrl === '') {
		throw new Error(`Give an Ethereum mainnet RPC endpoint with --rpc-url or ${rpcUrlEnv}`)
	}

	runBehindHelios(scriptPath, upstreamRpcUrl)
}
