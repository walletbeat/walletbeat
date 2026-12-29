import {
	type DefaultL1RpcEndpoint,
	TlsCertificateKeyType,
	TlsKeyExchange,
} from '@/schema/features/privacy/default-l1-rpc'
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

/** Parse a `data/rpcs/<host>.json` file, as written by `pnpm collect:rpc`. */
export function parseRpc(raw: RawRpc): DefaultL1RpcEndpoint {
	return {
		host: raw.host,
		tls: {
			certificateKeyType: tlsCertificateKeyTypes.assert(raw.tls.certificateKeyType),
			keyExchange: tlsKeyExchanges.assert(raw.tls.keyExchange),
		},
	}
}
