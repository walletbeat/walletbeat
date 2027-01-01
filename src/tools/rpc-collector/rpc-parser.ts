import {
	type DefaultL1RpcEndpoint,
	tlsCertificateKeyType,
	tlsKeyExchange,
} from '@/schema/features/privacy/default-l1-rpc'
import { type NonEmptyArray, nonEmptyMap } from '@/types/utils/non-empty'

/** Contents of a `data/rpcs/<host>.json` file. JSON imports type enum values as `string`. */
export interface RawRpc {
	host: string
	tls: {
		certificateKeyType: string
		keyExchange: string
	}
}

function parseRpc(raw: RawRpc): DefaultL1RpcEndpoint {
	return {
		host: raw.host,
		tls: {
			certificateKeyType: tlsCertificateKeyType.assert(raw.tls.certificateKeyType),
			keyExchange: tlsKeyExchange.assert(raw.tls.keyExchange),
		},
	}
}

/** Parse one or more `data/rpcs/<host>.json` files, as written by `pnpm collect:rpc`. */
export function parseRpcs(...rpcs: NonEmptyArray<RawRpc>): NonEmptyArray<DefaultL1RpcEndpoint> {
	return nonEmptyMap(rpcs, parseRpc)
}
