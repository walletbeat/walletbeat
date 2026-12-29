import {
	type DefaultL1RpcEndpoint,
	TlsCertificateKeyType,
	TlsKeyExchange,
} from '@/schema/features/privacy/default-l1-rpc'
import { type NonEmptyArray, nonEmptyMap } from '@/types/utils/non-empty'
import { Enum } from '@/utils/enum'

const tlsKeyExchanges = new Enum<TlsKeyExchange>({
	[TlsKeyExchange.X25519_ML_KEM_768]: true,
	[TlsKeyExchange.P256_ML_KEM_768]: true,
	[TlsKeyExchange.P384_ML_KEM_1024]: true,
	[TlsKeyExchange.CLASSICAL]: true,
})

const tlsCertificateKeyTypes = new Enum<TlsCertificateKeyType>({
	[TlsCertificateKeyType.ECDSA]: true,
	[TlsCertificateKeyType.RSA]: true,
	[TlsCertificateKeyType.ML_DSA]: true,
})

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
			certificateKeyType: tlsCertificateKeyTypes.assert(raw.tls.certificateKeyType),
			keyExchange: tlsKeyExchanges.assert(raw.tls.keyExchange),
		},
	}
}

/** Parse one or more `data/rpcs/<host>.json` files, as written by `pnpm collect:rpc`. */
export function parseRpcs(...rpcs: NonEmptyArray<RawRpc>): NonEmptyArray<DefaultL1RpcEndpoint> {
	return nonEmptyMap(rpcs, parseRpc)
}
