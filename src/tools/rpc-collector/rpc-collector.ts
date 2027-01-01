import { readdir, writeFile } from 'node:fs/promises'
import * as path from 'node:path'
import * as tls from 'node:tls'

import { cac } from 'cac'

import {
	type DefaultL1RpcEndpoint,
	TlsCertificateKeyType,
	TlsKeyExchange,
} from '@/schema/features/privacy/default-l1-rpc'
import { formatJson } from '@/tools/manifest-collector/manifest-collector-lib'
import { getErrorMessage, prefixError } from '@/types/errors'
import { getRepositoryRoot } from '@/utils/codebase'

const rpcsDir = path.join(getRepositoryRoot(), 'data', 'rpcs')

/** Used by the wallet template. There is no such server. */
const exampleHost = 'example.rpc.com'

const timeoutMs = 10_000

/** Post-quantum key exchanges by their TLS group name, which spells ML-KEM as MLKEM. */
const postQuantumGroups = new Map([
	['X25519MLKEM768', TlsKeyExchange.X25519_ML_KEM_768],
	['SecP256r1MLKEM768', TlsKeyExchange.P256_ML_KEM_768],
	['SecP384r1MLKEM1024', TlsKeyExchange.P384_ML_KEM_1024],
])

const certificateKeyTypes = new Map([
	['ec', TlsCertificateKeyType.ECDSA],
	['rsa', TlsCertificateKeyType.RSA],
	['ml-dsa-44', TlsCertificateKeyType.ML_DSA],
	['ml-dsa-65', TlsCertificateKeyType.ML_DSA],
	['ml-dsa-87', TlsCertificateKeyType.ML_DSA],
])

/** Connect to an RPC server, and look at the key exchange and certificate that it picks. */
async function inspectRpc(host: string): Promise<DefaultL1RpcEndpoint> {
	return await new Promise((resolve, reject) => {
		const socket = tls.connect(
			{
				// Classical groups come last, so that they are only a fallback.
				ecdhCurve: [...postQuantumGroups.keys(), 'X25519', 'P-256'].join(':'),
				host,
				port: 443,
				servername: host,
			},
			() => {
				const keyInfo = socket.getEphemeralKeyInfo()
				const group = keyInfo !== null && 'name' in keyInfo ? String(keyInfo.name) : ''
				const keyType = socket.getPeerX509Certificate()?.publicKey.asymmetricKeyType ?? 'none'
				const certificateKeyType = certificateKeyTypes.get(keyType)

				socket.destroy()

				if (certificateKeyType === undefined) {
					reject(new Error(`unknown certificate key type: ${keyType}`))

					return
				}

				resolve({
					host,
					tls: {
						certificateKeyType,
						keyExchange: postQuantumGroups.get(group) ?? TlsKeyExchange.CLASSICAL,
					},
				})
			},
		)

		socket.setTimeout(timeoutMs, () => {
			socket.destroy(new Error(`no answer after ${timeoutMs / 1000} seconds`))
		})
		socket.on('error', reject)
	})
}

async function collect(host: string): Promise<void> {
	if (!URL.canParse(`https://${host}`) || new URL(`https://${host}`).host !== host) {
		throw new Error(`"${host}" must be a host name, such as mainnet.infura.io`)
	}

	try {
		const file = path.join(rpcsDir, `${host}.json`)

		await writeFile(file, await formatJson(await inspectRpc(host), file))
		process.stderr.write(`Saved: data/rpcs/${host}.json\n`)
	} catch (error) {
		throw prefixError(host, error)
	}
}

/** CLI that saves the TLS setup of RPC servers to `data/rpcs/<host>.json`. */
const cli = cac('pnpm collect:rpc')

cli.command('<host>', 'Collect one RPC, such as mainnet.infura.io').action(collect)

cli.command('all', 'Collect every RPC in data/rpcs again').action(async () => {
	const files = await readdir(rpcsDir)
	const hosts = files.map(file => path.basename(file, '.json')).filter(host => host !== exampleHost)

	await Promise.all(hosts.map(collect))
})

cli.help()

try {
	cli.parse(process.argv, { run: false })
	await cli.runMatchedCommand()
} catch (error) {
	process.stderr.write(`Error: ${getErrorMessage(error)}\n`)
	process.exit(1)
}
