import { AbiError, AbiFunction, Address, Bytes, Ens, Hex } from 'ox'

import { getErrorMessage, prefixError } from '@/types/errors'

/**
 * The ENS Universal Resolver on Ethereum mainnet. It finds the resolver for a
 * name the same way ENS clients do (including wildcard, composite and ENSv2
 * resolvers) and forwards the record query to it.
 */
const UNIVERSAL_RESOLVER_ADDRESS = Address.from('0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe')

const resolveAbi = AbiFunction.from(
	'function resolve(bytes name, bytes data) view returns (bytes result, address resolver)',
)

const contenthashAbi = AbiFunction.from(
	'function contenthash(bytes32 node) view returns (bytes contenthash)',
)

/** Universal Resolver errors that mean the name has no content-hash record. */
const noContentHashErrors = [
	AbiError.from('error ResolverNotFound(bytes name)'),
	AbiError.from('error ResolverNotContract(bytes name, address resolver)'),
	AbiError.from('error UnsupportedResolverProfile(bytes4 selector)'),
]

/** Wraps a revert from the resolver itself. */
const resolverError = AbiError.from('error ResolverError(bytes errorData)')

/** Encode a name in DNS wire format, as the Universal Resolver expects. */
function dnsEncode(name: string): Hex.Hex {
	const labels = name.split('.').map(label => {
		const bytes = Bytes.fromString(label)

		if (bytes.length === 0 || bytes.length > 255) {
			throw new Error(`Invalid ENS label \`${label}\` in \`${name}\`.`)
		}

		return Bytes.concat(Uint8Array.of(bytes.length), bytes)
	})

	return Hex.fromBytes(Bytes.concat(...labels, Uint8Array.of(0)))
}

/** Base32 (RFC 4648, lowercase, no padding) alphabet used by CIDv1 multibase `b`. */
const BASE32_ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'

const BASE32_CHAR_TO_VALUE = new Map<string, number>(
	[...BASE32_ALPHABET].map((char, index) => [char, index]),
)

/** Decode a base32 string (multibase `b`, no padding) into raw bytes. */
export function base32Decode(input: string): Uint8Array {
	const clean = input.replace(/=+$/u, '')
	const bytes: number[] = []
	let buffer = 0
	let bits = 0

	for (const char of clean) {
		const value = BASE32_CHAR_TO_VALUE.get(char)

		if (value === undefined) {
			throw new Error(`Invalid base32 character \`${char}\`.`)
		}

		buffer = (buffer << 5) | value
		bits += 5

		if (bits >= 8) {
			bytes.push((buffer >>> (bits - 8)) & 0xff)
			bits -= 8
		}
	}

	return Uint8Array.from(bytes)
}

/** Encode raw bytes as a base32 string (multibase `b`, no padding). */
export function base32Encode(bytes: Uint8Array): string {
	let out = ''
	let buffer = 0
	let bits = 0

	for (const byte of bytes) {
		buffer = (buffer << 8) | byte
		bits += 8

		while (bits >= 5) {
			out += BASE32_ALPHABET[(buffer >>> (bits - 5)) & 0x1f]
			bits -= 5
		}
	}

	if (bits > 0) {
		out += BASE32_ALPHABET[(buffer << (5 - bits)) & 0x1f]
	}

	return out
}

/**
 * The `multicodec` prefix for an IPFS content-hash, as defined by EIP-1577.
 * A content-hash is `<codec><value>`; for IPFS the codec is `0xe3`, which is
 * an unsigned variable-length integer encoded as the two bytes `0xe3 0x01`.
 * The value is the raw (base32-decoded) CIDv1 bytes.
 */
const IPFS_CONTENT_HASH_PREFIX = Uint8Array.of(0xe3, 0x01)

/**
 * Compute the exact ENS content-hash bytes that `omnipin ens` would write for a
 * given base32 (CIDv1) IPFS CID. The content-hash is `0xe301` followed by the
 * raw CID bytes, so comparing these bytes directly with what the resolver returns
 * is the most faithful way to tell whether the domain already points at the CID.
 */
export function cidToContentHash(cid: string): `0x${string}` {
	const rawCidBytes = cid.startsWith('b') ? base32Decode(cid.slice(1)) : base32Decode(cid)

	return Hex.fromBytes(Bytes.concat(IPFS_CONTENT_HASH_PREFIX, rawCidBytes))
}

/**
 * Decode the raw bytes of an ENS content-hash back into a base32 (CIDv1) IPFS
 * CID. Returns `null` when the content-hash does not use the IPFS codec
 * (`0xe301`).
 */
export function contentHashToCid(contentHash: Hex.Hex): string | null {
	const bytes = Hex.toBytes(contentHash)
	const prefixLength = IPFS_CONTENT_HASH_PREFIX.length

	if (
		bytes.length <= prefixLength ||
		!Bytes.isEqual(bytes.subarray(0, prefixLength), IPFS_CONTENT_HASH_PREFIX)
	) {
		return null
	}

	return `b${base32Encode(bytes.subarray(prefixLength))}`
}

/** Matches Omnipin's simulation gas limit; Universal Resolver lookups make nested calls. */
const ETH_CALL_GAS = '0x1000000'

/** A JSON-RPC error from `eth_call`, with its revert data when the RPC returns any. */
class EthCallRpcError extends Error {
	constructor(
		message: string,
		readonly revertData: Hex.Hex | null,
	) {
		super(message)
	}
}

/**
 * Extract revert data from a JSON-RPC error. Most RPCs put it in `data`;
 * Helios only appends it (without `0x`) to the message.
 */
function extractRevertData(error: unknown): Hex.Hex | null {
	if (typeof error !== 'object' || error === null) {
		return null
	}

	if ('data' in error && Hex.validate(error.data)) {
		return error.data
	}

	const data = /^execution reverted: (?:0x)?(?<data>[0-9a-f]+)$/iu.exec(getErrorMessage(error))
		?.groups?.data

	return data === undefined ? null : `0x${data}`
}

async function ethCall(
	rpcUrl: string,
	to: Address.Address,
	data: Hex.Hex,
	timeoutMs: number,
): Promise<Hex.Hex> {
	const response = await fetch(rpcUrl, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			jsonrpc: '2.0',
			method: 'eth_call',
			params: [{ to, data, gas: ETH_CALL_GAS }, 'latest'],
			id: 1,
		}),
		signal: AbortSignal.timeout(timeoutMs),
	})

	if (!response.ok) {
		throw new Error(`RPC request failed with HTTP status ${response.status}.`)
	}

	const payload: unknown = await response.json()

	if (typeof payload !== 'object' || payload === null) {
		throw new Error('RPC returned an unexpected response.')
	}

	const { error, result } = payload as { error?: unknown; result?: unknown }

	if (error !== undefined) {
		throw new EthCallRpcError(
			`RPC returned an error: ${getErrorMessage(error)}`,
			extractRevertData(error),
		)
	}

	if (!Hex.validate(result)) {
		throw new Error('RPC returned an unexpected response for eth_call.')
	}

	return result
}

function hasSelector(data: Hex.Hex, abiError: AbiError.AbiError): boolean {
	return Hex.size(data) >= 4 && Hex.slice(data, 0, 4) === AbiError.getSelector(abiError)
}

/** Whether a Universal Resolver revert means that the name has no content-hash. */
function isNoContentHashRevert(revertData: Hex.Hex): boolean {
	if (noContentHashErrors.some(abiError => hasSelector(revertData, abiError))) {
		return true
	}

	// Resolvers without a `contenthash` function revert with no data.
	if (hasSelector(revertData, resolverError)) {
		const [errorData] = AbiError.decode(resolverError, revertData)

		return errorData === '0x'
	}

	return false
}

/**
 * Read the ENS content-hash currently set for `domain` through `rpcUrl`.
 * Returns `null` when the name has no IPFS content-hash.
 */
export async function readEnsContentHashCid(
	rpcUrl: string,
	domain: string,
	timeoutMs: number,
): Promise<string | null> {
	const calldata = AbiFunction.encodeData(resolveAbi, [
		dnsEncode(domain),
		AbiFunction.encodeData(contenthashAbi, [Ens.namehash(domain)]),
	])

	let resolveData: Hex.Hex

	try {
		resolveData = await ethCall(rpcUrl, UNIVERSAL_RESOLVER_ADDRESS, calldata, timeoutMs)
	} catch (error) {
		if (
			error instanceof EthCallRpcError &&
			error.revertData !== null &&
			isNoContentHashRevert(error.revertData)
		) {
			return null
		}

		throw prefixError(`Failed to resolve the ENS content-hash of ${domain}`, error)
	}

	const [contenthashData] = AbiFunction.decodeResult(resolveAbi, resolveData)

	if (Hex.size(contenthashData) === 0) {
		return null
	}

	const contentHash = AbiFunction.decodeResult(contenthashAbi, contenthashData)

	return contentHashToCid(contentHash)
}
